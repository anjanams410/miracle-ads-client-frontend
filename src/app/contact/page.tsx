import Link from "next/link";
import { Clock, Flag, Mail, MapPin, Phone } from "@/components/icons";
import { PageHeader } from "@/components/page-ui";
import { getDict } from "@/lib/server";

export const metadata = { title: "Contact us" };

const PHONE = process.env.NEXT_PUBLIC_CONTACT_PHONE;
const EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
const ADDRESS = process.env.NEXT_PUBLIC_CONTACT_ADDRESS;

export default async function Contact() {
  const { t } = await getDict();
  // only show channels that are configured: a public "(to be added)" placeholder looks broken
  const channels = [
    PHONE && { icon: <Phone />, title: t.contactCall, value: PHONE, href: `tel:${PHONE.replace(/\s/g, "")}` },
    EMAIL && { icon: <Mail />, title: t.contactEmailUs, value: EMAIL, href: `mailto:${EMAIL}` },
    ADDRESS && { icon: <MapPin />, title: t.contactVisit, value: ADDRESS, href: undefined },
  ].filter((c) => !!c);

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <PageHeader icon={<Mail />} title={t.contactUs} subtitle={t.contactIntro} />

      {channels.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {channels.map((c) => (
            <li key={c.title} className="card flex items-start gap-3 p-5">
              <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-lg text-brand dark:text-link">{c.icon}</span>
              <div className="min-w-0">
                <p className="text-sm text-faint">{c.title}</p>
                {c.href ? <a href={c.href} className="break-words font-semibold text-link hover:underline">{c.value}</a>
                        : <p className="font-semibold">{c.value}</p>}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="card p-5 text-sm text-faint">{t.contactNoDetails}</p>
      )}

      <div className="flex items-start gap-3 rounded-xl border border-brand-2/20 bg-brand-soft p-4 text-sm">
        <Clock className="mt-0.5 shrink-0 text-lg text-brand-2" />
        <p><span className="font-semibold">{t.responseTime}:</span> {t.responseTimeValue}</p>
      </div>
      <div className="flex items-start gap-3 rounded-xl border border-line bg-surface p-4 text-sm text-faint">
        <Flag className="mt-0.5 shrink-0 text-lg text-danger" />
        <p>{t.reportHint} <Link href="/prohibited" className="font-medium text-link hover:underline">{t.prohibitedItems}</Link></p>
      </div>
    </article>
  );
}
