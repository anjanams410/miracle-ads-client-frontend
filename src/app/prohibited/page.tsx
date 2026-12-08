import { LegalPage } from "@/components/legal-page";
import { PROHIBITED } from "@/content/legal";
import { getDict } from "@/lib/server";

export const metadata = { title: "Prohibited items" };

export default async function Page() {
  const { lang, t } = await getDict();
  return <LegalPage doc={PROHIBITED[lang]} t={t} />;
}
