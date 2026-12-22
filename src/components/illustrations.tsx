// Small animated illustrations, drawn inline (no image files, no third-party assets, CSP-safe).
// The mini cards are always white, so they use fixed illustration colours, not theme tokens.
// All decorative: aria-hidden. Motion is switched off by the prefers-reduced-motion rule in globals.css.
import { Bookmark, Briefcase, Car, Chat, Check, HomeIcon, Key, Lock, Mail, SearchIcon, Shield, Smartphone, User } from "./icons";

type IconT = (p: React.SVGProps<SVGSVGElement>) => React.ReactElement;

/** A mini "ad card" that floats: icon tile, two text lines and a price bar. */
function FloatCard({ Icon, tint, price, className = "" }: { Icon: IconT; tint: string; price: string; className?: string }) {
  return (
    <div className={`w-40 rounded-2xl bg-white/95 p-2.5 text-left shadow-xl shadow-black/20 ring-1 ring-black/5 ${className}`}>
      <div className={`flex h-16 items-center justify-center rounded-xl text-3xl ${tint}`}><Icon /></div>
      <div className="mt-2 h-2 w-24 rounded-full bg-[#d9d4c9]" />
      <div className="mt-1.5 h-2 w-16 rounded-full bg-[#e8e3d9]" />
      <div className="mt-2 flex items-center justify-between">
        <span className="text-[11px] font-bold text-[#15703f]">{price}</span>
        <Bookmark className="text-xs text-[#8a867d]" />
      </div>
    </div>
  );
}

/**
 * Home hero showcase: three ad cards fanned out in their own column (large screens only).
 * One tidy composition instead of scattered decorations; a slow float keeps it alive.
 */
export function HeroShowcase() {
  return (
    <div aria-hidden className="pointer-events-none relative hidden h-56 w-72 shrink-0 lg:block">
      <div className="absolute left-0 top-8 -rotate-6 anim-float-slow">
        <FloatCard Icon={HomeIcon} tint="bg-[#ebf4e2] text-[#37711b]" price="Rs 32M" />
      </div>
      <div className="absolute right-0 top-10 rotate-6 anim-float-slow delay-2">
        <FloatCard Icon={Car} tint="bg-[#fcebe1] text-[#b23c0a]" price="Rs 8.5M" />
      </div>
      <div className="absolute left-1/2 top-0 -ml-20 anim-float delay-1">
        <FloatCard Icon={Briefcase} tint="bg-[#e3f3f1] text-[#0f766e]" price="Rs 120,000" className="shadow-2xl" />
      </div>
    </div>
  );
}

/** Empty-state art: a floating icon in a soft disc with a pulsing ring and little cards behind it. */
export function EmptyArt({ icon }: { icon: React.ReactNode }) {
  return (
    <div aria-hidden className="relative mx-auto h-32 w-40">
      <div className="absolute left-2 top-6 h-16 w-14 -rotate-12 rounded-xl border border-line bg-surface shadow-sm anim-float-slow" />
      <div className="absolute right-2 top-4 h-16 w-14 rotate-12 rounded-xl border border-line bg-surface shadow-sm anim-float-slow delay-2" />
      <span className="absolute left-1/2 top-1/2 -ml-10 -mt-10 h-20 w-20 rounded-full bg-brand-2/30 anim-pulse-ring" />
      <span className="absolute left-1/2 top-1/2 -ml-10 -mt-10 flex h-20 w-20 items-center justify-center rounded-full bg-brand-soft text-4xl text-brand shadow-md ring-4 ring-surface anim-float dark:text-link">
        {icon}
      </span>
      <span className="absolute left-6 top-1 h-2 w-2 rounded-full bg-cta anim-twinkle" />
      <span className="absolute bottom-2 right-8 h-1.5 w-1.5 rounded-full bg-cat-jobs anim-twinkle delay-1" />
    </div>
  );
}

/** "Searching" art for no-results: a magnifier gliding over cards. */
export function NoResultsArt() {
  return <EmptyArt icon={<SearchIcon />} />;
}

/** Animated success tick: the circle pops in, then the check draws itself. */
export function SuccessTick({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`relative inline-flex h-16 w-16 items-center justify-center ${className}`}>
      <span className="absolute inset-0 rounded-full bg-ok/30 anim-pulse-ring" />
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ok text-white shadow-lg anim-pop">
        <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <path className="anim-draw" d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </span>
    </span>
  );
}

/**
 * Auth panel art: a phone showing a sign-in screen.
 * login: password dots type in, a lock floats. register: an SMS code bubble arrives, a new avatar pops.
 * forgot: a key floats and the SMS bubble arrives.
 */
export function AuthArt({ mode, channel = "phone" }: { mode: "login" | "register" | "forgot"; channel?: "phone" | "email" }) {
  const register = mode === "register";
  const usesSms = mode !== "login" && channel === "phone";
  const usesMail = mode !== "login" && channel === "email";
  return (
    <div aria-hidden className="pointer-events-none relative mx-auto h-56 w-64">
      {/* phone */}
      <div className="absolute left-1/2 top-2 -ml-[4.5rem] h-52 w-36 rounded-[1.6rem] bg-[#0a2f52] p-1.5 shadow-2xl ring-1 ring-white/20 anim-float-slow">
        <div className="flex h-full flex-col items-center rounded-[1.25rem] bg-white px-3 pt-4">
          <span className={`flex h-10 w-10 items-center justify-center rounded-full text-lg ${register ? "bg-[#e3f3f1] text-[#0f766e] anim-pop delay-1" : "bg-[#eef0f5] text-[#203064]"}`}>
            <User />
          </span>
          <span className="mt-3 h-6 w-full rounded-md border border-[#dcd7cc] bg-[#f7f5f0]" />
          <span className="mt-2 flex h-6 w-full items-center gap-1 rounded-md border border-[#dcd7cc] bg-[#f7f5f0] px-2">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span key={i} className="h-1.5 w-1.5 rounded-full bg-[#23262f] anim-twinkle" style={{ animationDelay: `${i * 0.25}s` }} />
            ))}
          </span>
          <span className="mt-3 h-6 w-full rounded-md bg-[#203064]" />
          <span className="mt-2 h-1.5 w-14 rounded-full bg-[#e6e1d7]" />
        </div>
      </div>

      {/* left: lock (login) or key (forgot) or shield (register) */}
      <span className="absolute left-0 top-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl text-[#203064] shadow-xl anim-tilt">
        {mode === "login" ? <Lock /> : mode === "forgot" ? <Key /> : <Shield />}
      </span>

      {/* right: SMS code bubble, or email bubble for login */}
      {usesSms ? (
        <div className="absolute -right-1 top-16 rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-left shadow-xl anim-float delay-1">
          <span className="flex items-center gap-1 text-[10px] font-semibold text-[#66635c]"><Chat />SMS</span>
          <span className="block text-sm font-bold tracking-[0.2em] text-[#23262f]">482 913</span>
        </div>
      ) : usesMail ? (
        <div className="absolute -right-1 top-16 flex items-center gap-2 rounded-2xl rounded-bl-sm bg-white px-3 py-2 shadow-xl anim-float delay-1">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#fcebe1] text-[#b23c0a]"><Mail /></span>
          <span className="space-y-1"><span className="block h-1.5 w-12 rounded-full bg-[#d9d4c9]" /><span className="block h-1.5 w-8 rounded-full bg-[#e8e3d9]" /></span>
        </div>
      ) : (
        <span className="absolute right-0 top-14 flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg text-[#b23c0a] shadow-xl anim-float delay-1">
          <Smartphone />
        </span>
      )}

      {/* bottom: success tick */}
      <span className="absolute bottom-1 right-8 flex h-10 w-10 items-center justify-center rounded-full bg-[#1e8449] text-lg text-white shadow-lg anim-float delay-2">
        <Check />
      </span>
      <span className="absolute left-10 bottom-6 h-2 w-2 rounded-full bg-white anim-twinkle" />
      <span className="absolute right-2 top-4 h-1.5 w-1.5 rounded-full bg-white anim-twinkle delay-2" />
    </div>
  );
}
