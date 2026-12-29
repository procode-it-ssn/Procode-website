import { GeistMono } from "geist/font/mono";
import { Gift, Laptop, Snowflake, Sparkles } from "lucide-react";

import SecretSantaBackground from "@/components/SecretSanta/Background";
import RegistrationForm from "@/components/SecretSanta/RegistrationForm";
import { SecretSanta } from "@/data/secretSanta";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Secret Santa · ProCoDe",
  description: SecretSanta.subtitle,
};

// Decorative tiles either side of the card. They stand in for the 3D snowman and
// laptop renders in the Stitch design — swap in static imports from assets/ when available.
function SideArt({ side }) {
  const left = side === "left";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute top-1/2 hidden -translate-y-1/2 xl:block",
        left ? "-left-56 -rotate-6" : "-right-56 rotate-6"
      )}
    >
      <div
        className={cn(
          "relative flex h-40 w-40 items-center justify-center rounded-3xl border border-white/10 bg-gradient-to-br shadow-2xl backdrop-blur-sm",
          left
            ? "from-rose-500/30 to-slate-900/60 shadow-rose-900/40"
            : "from-sky-400/30 to-slate-900/60 shadow-sky-900/40"
        )}
      >
        {left ? (
          <Gift className="h-20 w-20 text-rose-200" strokeWidth={1.25} />
        ) : (
          <Laptop className="h-20 w-20 text-sky-200" strokeWidth={1.25} />
        )}
        <Snowflake
          className={cn("absolute h-7 w-7 text-white/70", left ? "-right-3 -top-3" : "-left-3 -top-3")}
          strokeWidth={1.5}
        />
      </div>
    </div>
  );
}

export default function SecretSantaPage() {
  const { year, badge, title, subtitle, matchDate, footer } = SecretSanta;

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#0b1120] pt-16 text-slate-100">
      <SecretSantaBackground />

      <section className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center px-4 pb-16 pt-14 text-center sm:pt-20">
        <span
          className={cn(
            GeistMono.className,
            "inline-flex items-center gap-1.5 rounded-full border border-rose-400/40 bg-rose-500/10 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-rose-200"
          )}
        >
          <Sparkles className="h-3 w-3" />
          {badge}
        </span>

        <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-xl text-base text-slate-300">{subtitle}</p>

        <div className="relative mt-10 w-full max-w-md">
          <SideArt side="left" />
          <SideArt side="right" />

          <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-6 text-left shadow-2xl backdrop-blur-md sm:p-8">
            <RegistrationForm year={year} matchDate={matchDate} />
          </div>
        </div>
      </section>

      <div className="relative z-10 border-t border-white/10 bg-slate-950/70 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-1 px-6 py-4 text-xs text-slate-400 sm:flex-row">
          <span>{footer}</span>
          <span className={cn(GeistMono.className, "tracking-wide")}>Matches emailed {matchDate}</span>
        </div>
      </div>
    </main>
  );
}
