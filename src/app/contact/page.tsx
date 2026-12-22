import Link from "next/link";
import { BackButton } from "@/components/ui";
import { getDict } from "@/lib/server";

export const metadata = { title: "Contact us" };

const PHONE = process.env.NEXT_PUBLIC_CONTACT_PHONE;
const EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
const ADDRESS = process.env.NEXT_PUBLIC_CONTACT_ADDRESS;

export default async function Contact() {
  const { t } = await getDict();
  const row = "flex gap-3 border-b border-line py-3 text-sm";
  return (
    <article className="mx-auto max-w-2xl space-y-4">
      <BackButton fallback="/" />
      <h1 className="text-2xl font-bold">{t.contactUs}</h1>
      <p className="text-sm">{t.contactIntro}</p>
      <div className="card px-5">
        <p className={row}><span className="w-28 text-faint">{t.phone}</span>{PHONE ? <a href={`tel:${PHONE}`} className="text-link">{PHONE}</a> : t.toBeAdded}</p>
        <p className={row}><span className="w-28 text-faint">Email</span>{EMAIL ? <a href={`mailto:${EMAIL}`} className="text-link">{EMAIL}</a> : t.toBeAdded}</p>
        <p className={row}><span className="w-28 text-faint">{t.address}</span>{ADDRESS || t.toBeAdded}</p>
        <p className="flex gap-3 py-3 text-sm"><span className="w-28 text-faint">{t.responseTime}</span>{t.responseTimeValue}</p>
      </div>
      <p className="text-sm text-faint">{t.reportHint} <Link href="/prohibited" className="text-link hover:underline">{t.prohibitedItems}</Link></p>
    </article>
  );
}
