"use client";

import { useCallback, useMemo } from "react";
import Particles from "react-tsparticles";
import { loadSlim } from "tsparticles-slim";
import { Snowflake } from "lucide-react";

import { cn } from "@/lib/utils";

// Fixed positions (not Math.random) so server and client render the same markup.
const SNOWFLAKES = [
  { className: "left-[6%] top-[14%] h-24 w-24 text-white/15" },
  { className: "left-[2%] top-[52%] h-36 w-36 text-white/10" },
  { className: "left-[12%] bottom-[6%] h-20 w-20 text-white/10" },
  { className: "right-[8%] top-[8%] h-28 w-28 text-white/15" },
  { className: "right-[3%] top-[40%] h-40 w-40 text-white/10" },
  { className: "right-[14%] bottom-[10%] h-24 w-24 text-white/15" },
  { className: "left-[46%] top-[6%] h-10 w-10 text-white/10" },
  { className: "right-[30%] bottom-[4%] h-14 w-14 text-white/10" },
];

const BOKEH = [
  "left-[20%] top-[8%] h-24 w-24 bg-amber-400/30",
  "right-[18%] top-[16%] h-16 w-16 bg-rose-500/30",
  "right-[6%] top-[22%] h-20 w-20 bg-amber-300/25",
  "left-[4%] bottom-[18%] h-28 w-28 bg-rose-600/25",
  "left-[16%] bottom-[30%] h-12 w-12 bg-amber-400/25",
  "right-[24%] bottom-[22%] h-16 w-16 bg-rose-400/20",
];

const LIGHT_COLOURS = ["bg-rose-400", "bg-amber-300", "bg-emerald-400", "bg-sky-300"];
const LIGHT_COUNT = 28;

export default function SecretSantaBackground() {
  // Always the dark constellation — this page is dark regardless of the site theme.
  const options = useMemo(
    () => ({
      background: { color: "transparent" },
      fullScreen: { enable: false },
      detectRetina: true,
      fpsLimit: 60,
      particles: {
        number: { value: 45, density: { enable: true, value_area: 900 } },
        shape: { type: "triangle" },
        color: { value: "#94a3b8" },
        links: { enable: true, distance: 180, color: "#94a3b8", opacity: 0.25, width: 1 },
        move: { enable: true, speed: { min: 0.3, max: 1.2 } },
        opacity: { value: { min: 0.2, max: 0.5 } },
        size: { value: { min: 0.5, max: 2 } },
      },
    }),
    []
  );

  const init = useCallback((engine) => loadSlim(engine), []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <Particles id="secret-santa-particles" init={init} options={options} className="absolute inset-0" />

      {BOKEH.map((className, i) => (
        <span key={i} className={cn("absolute rounded-full blur-2xl", className)} />
      ))}

      {SNOWFLAKES.map(({ className }, i) => (
        <Snowflake key={i} strokeWidth={1} className={cn("absolute hidden sm:block", className)} />
      ))}

      {/* String of fairy lights along the top edge */}
      <div className="absolute inset-x-0 top-0 flex justify-between px-4">
        {Array.from({ length: LIGHT_COUNT }, (_, i) => (
          <span
            key={i}
            style={{ animationDelay: `${(i % 4) * 0.4}s`, marginTop: i % 2 ? 6 : 2 }}
            className={cn(
              "h-1.5 w-1.5 rounded-full shadow-[0_0_8px_2px_currentColor] motion-safe:animate-pulse",
              LIGHT_COLOURS[i % LIGHT_COLOURS.length],
              i % 2 ? "text-amber-300/60" : "text-rose-400/60"
            )}
          />
        ))}
      </div>
    </div>
  );
}
