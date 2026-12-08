"use client";
import { createContext, useContext } from "react";
import { AuthProvider } from "@/lib/auth";
import { dict, type Dict, type Lang } from "@/lib/i18n";

const LangCtx = createContext<{ lang: Lang; t: Dict }>({ lang: "si", t: dict.si });

export function Providers({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <LangCtx.Provider value={{ lang, t: dict[lang] }}>
      <AuthProvider>{children}</AuthProvider>
    </LangCtx.Provider>
  );
}

export const useLang = () => useContext(LangCtx);
