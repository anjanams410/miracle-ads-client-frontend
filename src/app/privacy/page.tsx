import { LegalPage } from "@/components/legal-page";
import { PRIVACY } from "@/content/legal";
import { getDict } from "@/lib/server";

export const metadata = { title: "Privacy policy" };

export default async function Page() {
  const { lang, t } = await getDict();
  return <LegalPage doc={PRIVACY[lang]} t={t} />;
}
