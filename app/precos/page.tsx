import { notFound } from "next/navigation";
import Vitrine from "../Vitrine";
import { vitrineAtiva } from "../vitrine-ativa";

export const metadata = { title: { absolute: "Planos e preços | KTech CRM para WhatsApp" } };

export default async function Precos() {
  if (!(await vitrineAtiva())) notFound();
  return <Vitrine precos />;
}
