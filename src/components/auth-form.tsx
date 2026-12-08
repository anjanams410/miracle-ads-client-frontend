"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api, type User } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useLang } from "./providers";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { t } = useLang();
  const { setSession } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get("next") || "/";
  const [form, setForm] = useState({ name: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = mode === "login" ? { phone: form.phone, password: form.password } : form;
      const res = await api<{ access_token: string; user: User }>(`/auth/${mode}`, {
        method: "POST", body: JSON.stringify(body),
      });
      setSession(res.access_token, res.user);
      router.push(next.startsWith("/") ? next : "/");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const input = "w-full rounded-md border border-line bg-surface px-3 py-2.5";
  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-3 rounded-lg border border-line bg-surface p-5">
      <h1 className="text-xl font-bold">{mode === "login" ? t.login : t.register}</h1>
      {mode === "register" && (
        <label className="block text-sm">{t.name}
          <input className={input} required minLength={2} value={form.name}
                 onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
      )}
      <label className="block text-sm">{t.phone}
        <input className={input} required inputMode="tel" placeholder="07XXXXXXXX" value={form.phone}
               onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </label>
      <label className="block text-sm">{t.password}
        <input className={input} required type="password" minLength={6} value={form.password}
               onChange={(e) => setForm({ ...form, password: e.target.value })} />
      </label>
      {error && <p className="text-sm text-danger">{error}</p>}
      <button disabled={busy} className="w-full rounded-md bg-brand py-2.5 font-semibold text-white disabled:opacity-60">
        {mode === "login" ? t.login : t.register}
      </button>
      <p className="text-center text-sm text-faint">
        {mode === "login" ? t.noAccount : t.haveAccount}{" "}
        <Link className="text-brand hover:underline"
              href={`/${mode === "login" ? "register" : "login"}?next=${encodeURIComponent(next)}`}>
          {mode === "login" ? t.register : t.login}
        </Link>
      </p>
    </form>
  );
}
