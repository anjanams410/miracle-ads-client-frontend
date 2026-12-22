import type { LegalDoc } from "@/content/legal";
import type { Dict } from "@/lib/i18n";
import { BackButton } from "./ui";

export function LegalPage({ doc, t }: { doc: LegalDoc; t: Dict }) {
  const reviewed = process.env.NEXT_PUBLIC_LEGAL_REVIEWED === "true";
  return (
    <article className="mx-auto max-w-3xl space-y-5">
      <BackButton fallback="/" />
      {!reviewed && <p className="rounded-md border border-accent bg-muted p-3 text-sm">{t.legalDraft}</p>}
      <header>
        <h1 className="text-2xl font-bold">{doc.title}</h1>
        <p className="text-sm text-faint">{t.lastUpdated}: {doc.updated}</p>
      </header>
      {doc.sections.map((s) => (
        <section key={s.h} className="space-y-2">
          <h2 className="text-lg font-semibold">{s.h}</h2>
          {s.p.length > 3
            ? <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed">{s.p.map((x) => <li key={x}>{x}</li>)}</ul>
            : s.p.map((x) => <p key={x} className="text-sm leading-relaxed">{x}</p>)}
        </section>
      ))}
    </article>
  );
}
