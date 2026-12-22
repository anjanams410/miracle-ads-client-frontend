// Shared page building blocks, so every page and form has the same header, card and message style.
import { Alert, Check } from "./icons";
import { EmptyArt } from "./illustrations";
import { BackButton } from "./ui";

type IconEl = React.ReactNode;

/** Back link + icon tile + title + one-line help text, with optional actions on the right. */
export function PageHeader({ icon, title, subtitle, back = "/", actions }: {
  icon?: IconEl; title: string; subtitle?: string; back?: string | false; actions?: React.ReactNode;
}) {
  return (
    <header className="space-y-3">
      {back !== false && <BackButton fallback={back} />}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        {icon && (
          <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-2xl text-brand dark:text-link">
            {icon}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-0.5 text-sm text-faint">{subtitle}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}

/** A titled card. Pass `as="form"` props through `formProps` to make the card the form itself. */
export function SectionCard({ icon, title, description, tone = "default", children, footer, formProps }: {
  icon?: IconEl; title?: string; description?: string; tone?: "default" | "danger";
  children: React.ReactNode; footer?: React.ReactNode;
  formProps?: React.FormHTMLAttributes<HTMLFormElement>;
}) {
  const danger = tone === "danger";
  const body = (
    <>
      {(title || description) && (
        <div className="flex items-start gap-3 border-b border-line px-5 py-4">
          {icon && (
            <span aria-hidden className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg ${
              danger ? "bg-danger/10 text-danger" : "bg-brand-soft text-brand dark:text-link"}`}>{icon}</span>
          )}
          <div className="min-w-0">
            {title && <h2 className={`font-semibold ${danger ? "text-danger" : ""}`}>{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-faint">{description}</p>}
          </div>
        </div>
      )}
      <div className="space-y-4 px-5 py-5">{children}</div>
      {footer && <div className="flex flex-wrap items-center gap-3 border-t border-line bg-muted/40 px-5 py-3">{footer}</div>}
    </>
  );
  const cls = `card overflow-hidden ${danger ? "border-danger/40" : ""}`;
  return formProps ? <form className={cls} {...formProps}>{body}</form> : <section className={cls}>{body}</section>;
}

/** Success / error line for a form, announced to screen readers. */
export function FormMessage({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <p role={ok ? "status" : "alert"}
       className={`flex items-center gap-1.5 text-sm font-medium ${ok ? "text-ok" : "text-danger"}`}>
      {ok ? <Check /> : <Alert />}{children}
    </p>
  );
}

/** Centered empty / not-found state. */
export function EmptyState({ icon, title, text, action }: {
  icon: IconEl; title: string; text?: string; action?: React.ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center px-6 py-12 text-center">
      <EmptyArt icon={icon} />
      <h2 className="mt-2 text-lg font-semibold">{title}</h2>
      {text && <p className="mt-1 max-w-sm text-sm text-faint">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
