import { LegalPage } from "@/components/legal-page";
import { TERMS } from "@/content/legal";
import { getDict } from "@/lib/server";

export const metadata = { title: "Terms of use" };

export default async function Page() {
  const { lang, t } = await getDict();
  return <LegalPage doc={TERMS[lang]} t={t} />;
}
