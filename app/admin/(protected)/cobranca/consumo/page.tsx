import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePlatformAdmin } from "@/lib/auth/requirePlatformAdmin";
import { createAdminClient } from "@/lib/supabase/admin";
import { moduloLigado } from "@/lib/instalacao/modulos";
import { consumoDaEmpresa } from "@/lib/channels/meta/consumo";

export const dynamic = "force-dynamic";

function aviso(valor: number, limite: unknown) {
  if (typeof limite !== "number" || !Number.isFinite(limite) || limite <= 0)
    return "Sem limite configurado";
  const proporcao = valor / limite;
  return (
    (proporcao >= 1 ? "Limite atingido" : proporcao >= 0.8 ? "Atenção" : "Dentro do limite") +
    " · " +
    (proporcao * 100).toFixed(1) +
    "% de " +
    limite.toLocaleString("pt-BR", { maximumFractionDigits: 6 })
  );
}

export default async function Consumo({
  searchParams,
}: {
  searchParams: Promise<{ empresa?: string; mes?: string }>;
}) {
  await requirePlatformAdmin();
  const admin = createAdminClient();
  if (!(await moduloLigado(admin, "cobranca"))) notFound();
  const { empresa, mes } = await searchParams;
  if (typeof empresa !== "string" || !/^[a-f0-9-]{36}$/i.test(empresa)) notFound();
  const { data, error } = await admin
    .from("organizations")
    .select("display_name")
    .eq("id", empresa)
    .maybeSingle();
  if (error) throw new Error("Leitura da empresa indisponível");
  if (!data) notFound();
  const agora = Date.now();
  const atual = new Date(agora - 10800000).toISOString().slice(0, 7);
  const periodo = mes ?? atual;
  if (typeof periodo !== "string" || !/^20\d\d-(0[1-9]|1[0-2])$/.test(periodo) || periodo > atual)
    notFound();
  const inicio = new Date(periodo + "-01T00:00:00-03:00");
  const fim = new Date(inicio);
  fim.setUTCMonth(fim.getUTCMonth() + 1);
  const linhas = await consumoDaEmpresa(
    admin,
    empresa,
    inicio.getTime() / 1000,
    Math.floor(Math.min(agora, fim.getTime()) / 1000),
  ).catch(() => null);
  let limite;
  try {
    limite = JSON.parse(process.env.KTECH_FRANQUIAS ?? "{}")?.[empresa];
  } catch {
    throw new Error("Revise KTECH_FRANQUIAS");
  }
  const total = linhas?.reduce((n, l) => n + l.total, 0) ?? 0;
  const pagas = linhas?.reduce((n, l) => n + l.pagas, 0) ?? 0;
  const moeda = linhas?.[0]?.moeda;
  const custo =
    moeda && linhas?.every((l) => l.moeda === moeda && l.custo !== null)
      ? linhas.reduce((n, l) => n + (l.custo ?? 0), 0)
      : null;
  return (
    <main className="space-y-6">
      <Link className="underline" href="/admin/cobranca?aba=clientes">
        ← Clientes
      </Link>
      <h1 className="text-2xl font-semibold">WhatsApp · {data.display_name}</h1>
      <form className="flex flex-wrap items-center gap-3">
        <input type="hidden" name="empresa" value={empresa} />
        <label>
          Mês (Brasília){" "}
          <input type="month" name="mes" max={atual} defaultValue={periodo} required />
        </label>
        <button className="rounded-md border px-4 py-2" type="submit">
          Consultar
        </button>
      </form>
      {!linhas ? (
        <p role="alert">
          Consulta incompleta. Confira os números, as permissões e a disponibilidade da Meta.
        </p>
      ) : !linhas.length ? (
        <p>Nenhum número oficial ativo.</p>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <article className="rounded-xl border p-5">
              Entregues<strong className="block text-2xl">{total}</strong>
              {total - pagas} gratuitas
            </article>
            <article className="rounded-xl border p-5">
              Tarifadas<strong className="block text-2xl">{pagas}</strong>
              {aviso(pagas, limite?.mensagens)}
            </article>
            <article className="rounded-xl border p-5">
              Custo estimado
              <strong className="block text-2xl">
                {custo === null
                  ? "Indisponível"
                  : moeda +
                    " " +
                    custo.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 6,
                    })}
              </strong>
              {custo !== null &&
                (moeda === limite?.moeda
                  ? aviso(custo, limite?.valor)
                  : "Sem orçamento nesta moeda")}
            </article>
          </div>
          {linhas.map((l, i) => (
            <p key={i}>
              Número final {l.final} · {l.total} entregues · {l.pagas} tarifadas ·{" "}
              {l.custo === null
                ? "Custo indisponível"
                : l.moeda + " " + l.custo.toLocaleString("pt-BR", { maximumFractionDigits: 6 })}
            </p>
          ))}
        </>
      )}
      <p className="text-sm text-muted-foreground">
        Dados da Meta para os números ativos hoje. Mudanças de titularidade podem afetar o
        histórico. Os valores podem atrasar ou ficar indisponíveis em contas de parceiros. Confira a
        fatura para fechar o mês. Os avisos usam os limites atuais e não interrompem envios.
      </p>
    </main>
  );
}
