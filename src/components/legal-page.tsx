import type { LegalDoc } from "@/content/legal";
import type { Dict } from "@/lib/i18n";
import { Alert, Clock, FileText } from "./icons";
import { PageHeader } from "./page-ui";

const LIST_THRESHOLD = 3; // sections with more points read better as a list

export function LegalPage({ doc, t }: { doc: LegalDoc; t: Dict }) {
  const reviewed = process.env.NEXT_PUBLIC_LEGAL_REVIEWED === "true";
  const id = (i: number) => `s${i + 1}`;
  return (
    <article className="mx-auto max-w-5xl space-y-6">
      <PageHeader icon={<FileText />} title={doc.title} />
      <p className="-mt-3 flex items-center gap-1.5 text-sm text-faint"><Clock />{t.lastUpdated}: {doc.updated}</p>
      {!reviewed && (
        <p className="flex items-start gap-2 rounded-xl border border-accent/60 bg-accent/10 p-4 text-sm">
          <Alert className="mt-0.5 shrink-0 text-lg" />{t.legalDraft}
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav aria-label={t.onThisPage} className="hidden lg:block">
          <div className="sticky top-24">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-faint">{t.onThisPage}</p>
            <ol className="space-y-1 border-l border-line text-sm">
              {doc.sections.map((s, i) => (
                <li key={s.h}><a href={`#${id(i)}`} className="-ml-px block border-l-2 border-transparent py-1 pl-3 text-faint hover:border-brand-2 hover:text-link">{s.h}</a></li>
              ))}
            </ol>
          </div>
        </nav>
        <div className="card divide-y divide-line">
          {doc.sections.map((s, i) => (
            <section key={s.h} id={id(i)} className="scroll-mt-24 space-y-2 p-5 sm:p-6">
              <h2 className="text-lg font-semibold">{s.h}</h2>
              {s.p.length > LIST_THRESHOLD
                ? <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed marker:text-brand-2">{s.p.map((x) => <li key={x}>{x}</li>)}</ul>
                : s.p.map((x) => <p key={x} className="text-sm leading-relaxed">{x}</p>)}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
