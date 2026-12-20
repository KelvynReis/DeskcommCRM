import { headers } from "next/headers";

export async function vitrineAtiva() {
  const host = (await headers()).get("host")?.split(":")[0].toLowerCase();
  return (
    host === "crm.ktechsolucoes.com.br" ||
    (process.env.NODE_ENV === "development" && host === "localhost")
  );
}
