"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useLang } from "@/components/providers";
import { BackButton, PasswordInput } from "@/components/ui";
import { api, type User } from "@/lib/api";
import { useAuth } from "@/lib/auth";

type Session = { access_token: string; user: User };

function ResetForm() {
  const { t } = useLang();
  const { setSession } = useAuth();
  const router = useRouter();
  const token = useSearchParams().get("token") || "";
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== again) return setError(t.passwordsDontMatch);
    setBusy(true); setError("");
    try {
      const res = await api<Session>("/auth/password-reset/email", { method: "POST", body: JSON.stringify({ token, password }) });
      setSession(res.access_token, res.user);
      router.replace("/");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!token) {
    return (
      <div className="card mx-auto max-w-md space-y-3 p-6">
        <p className="text-sm">{t.resetLinkBad}</p>
        <Link href="/forgot" replace className="text-sm font-semibold text-link hover:underline">{t.askNewLink}</Link>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-md">
    <BackButton fallback="/login" className="mb-3" />
    <form onSubmit={submit} className="card space-y-4 p-6 sm:p-8">
      <h1 className="text-2xl font-bold">{t.setNewPassword}</h1>
      <label className="block">
        <span className="label">{t.newPassword}</span>
        <PasswordInput required minLength={6} maxLength={128} autoComplete="new-password" value={password}
                       onChange={setPassword} autoFocus />
      </label>
      <label className="block">
        <span className="label">{t.typeAgain}</span>
        <PasswordInput required minLength={6} maxLength={128} autoComplete="new-password" value={again} onChange={setAgain} />
      </label>
      {error && (
        <p role="alert" className="rounded-lg bg-danger/10 p-3 text-sm text-danger">{error}{" "}
          {/expired|already used/i.test(error) && <Link href="/forgot" replace className="font-semibold text-link hover:underline">{t.askNewLink}</Link>}
        </p>
      )}
      <button disabled={busy} className="btn-primary w-full py-3 text-base">{t.setNewPassword}</button>
    </form>
    </div>
  );
}

export default function ResetPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
