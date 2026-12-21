import type { SupabaseClient } from "@supabase/supabase-js";
import { resolveMetaCreds, metaGraphBase } from "./credentials";
import { CHANNEL_PROVIDER_META } from "../capabilities";
import { ARCHIVED_AT } from "../archived";

type Ponto = { volume: number; cost?: number; pricing_type: string; phone_number: string };
type Relatorio = {
  currency?: string;
  pricing_analytics?: { paging?: { next?: string }; data: { data_points: Ponto[] }[] };
};
export function somarConsumo(rel: Relatorio, numero: string) {
  const serie = rel.pricing_analytics;
  if (!Array.isArray(serie?.data) || serie.paging?.next) throw new Error("Relatório incompleto");
  let total = 0,
    pagas = 0,
    custo = 0,
    completo = true;
  for (const bloco of serie.data)
    for (const ponto of bloco.data_points) {
      if (
        ponto.phone_number?.replace(/\D/g, "") !== numero ||
        !Number.isSafeInteger(ponto.volume) ||
        ponto.volume < 0
      )
        throw new Error("Dados inválidos");
      total += ponto.volume;
      if (ponto.pricing_type === "REGULAR") pagas += ponto.volume;
      else if (!ponto.pricing_type?.startsWith("FREE_")) throw new Error("Tipo desconhecido");
      if (typeof ponto.cost === "number" && Number.isFinite(ponto.cost) && ponto.cost >= 0)
        custo += ponto.cost;
      else if (ponto.pricing_type === "REGULAR") completo = false;
    }
  const moeda = rel.currency;
  return {
    total,
    pagas,
    custo: completo && moeda && /^[A-Z]{3}$/.test(moeda) ? custo : null,
    moeda,
  };
}

export async function consumoDaEmpresa(
  admin: SupabaseClient,
  organizationId: string,
  inicio: number,
  fim: number,
) {
  const { data, error, count } = await admin
    .from("channel_sessions")
    .select("meta_phone_number_id,meta_waba_id", { count: "exact" })
    .eq("organization_id", organizationId)
    .eq("provider", CHANNEL_PROVIDER_META)
    .is(ARCHIVED_AT, null);
  if (error || !data || count !== data.length) throw new Error("Sessões indisponíveis");
  return Promise.all(
    data.map(async (sessao) => {
      const phoneNumberId = String(sessao.meta_phone_number_id),
        waba = String(sessao.meta_waba_id);
      if (!/^\d+$/.test(phoneNumberId) || !/^\d+$/.test(waba))
        throw new Error("Configuração incompleta");
      const cred = await resolveMetaCreds(admin, { organizationId, phoneNumberId });
      if (!cred || cred.phoneNumberId !== phoneNumberId) throw new Error("Credencial indisponível");
      async function consultar(id: string, fields: string) {
        const url = new URL(metaGraphBase() + "/" + id);
        url.searchParams.set("fields", fields);
        const response = await fetch(url, {
          headers: { Authorization: "Bearer " + cred?.token },
          cache: "no-store",
          redirect: "error",
          signal: AbortSignal.timeout(10000),
        });
        if (!response.ok) throw new Error("Consulta indisponível");
        return response.json();
      }
      const telefone = await consultar(phoneNumberId, "display_phone_number");
      const numero = String(telefone.display_phone_number).replace(/\D/g, "");
      if (!/^\d{6,15}$/.test(numero)) throw new Error("Número inválido");
      const fields =
        "currency,pricing_analytics.start(" +
        inicio +
        ").end(" +
        fim +
        ').granularity(DAILY).phone_numbers(["' +
        numero +
        '"]).metric_types(COST,VOLUME).dimensions(PHONE,PRICING_TYPE)';
      return { final: numero.slice(-4), ...somarConsumo(await consultar(waba, fields), numero) };
    }),
  );
}
