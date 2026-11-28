"use client";

import Image from "next/image";
import { useTheme } from "@/components/theme/useTheme";

/** Sketched sun ray coordinates [x1, y1, x2, y2] around center (50, 50). */
const SUN_RAYS: ReadonlyArray<readonly [number, number, number, number]> = [
  [50, 8, 50, 21],
  [50, 79, 50, 92],
  [8, 50, 21, 50],
  [79, 50, 92, 50],
  [21, 21, 30, 30],
  [70, 70, 79, 79],
  [79, 21, 70, 30],
  [30, 70, 21, 79],
  [34, 15, 38, 24],
  [66, 15, 62, 24],
  [15, 34, 24, 38],
  [85, 34, 76, 38],
  [15, 66, 24, 62],
  [85, 66, 76, 62],
  [34, 85, 38, 76],
  [66, 85, 62, 76],
];

/**
 * Full-height right-bleeding seaside fellowship scene.
 * - Cross-fades between dedicated daylight and moonlit night-sketchbook paintings.
 * - Uses a gentle left-edge mask on desktop so the artwork feathers cleanly into the hero canvas.
 * - Locks the inner stage to exact 4:3 geometry so the interactive Sun/Moon toggle stays
 *   anchored in the cleared upper-right sky pocket across all viewport sizes.
 */
export function SeasideHeroScene() {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

  return (
    <div className="relative z-[5] mt-4 w-full overflow-hidden select-none lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:h-full lg:w-[64%] lg:[mask-image:linear-gradient(to_right,transparent_0%,black_18%,black_100%)] lg:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_18%,black_100%)]">
      {/* Strictly 4:3 inner stage anchored right-bottom so the Sun/Moon & verse never drift */}
      <div className="relative aspect-[4/3] w-full lg:absolute lg:bottom-0 lg:right-0 lg:h-[max(100%,calc(64vw*0.75))] lg:w-auto">
        {/* Daylight ink-and-watercolor seaside painting */}
        <Image
          src="/images/hero-seaside-lightmode.jpg"
          alt="Hand-drawn ink and watercolor illustration of four Cru VSU students by the seaside, two sitting on a bench and two seated nearby on the sand with an acoustic guitar and a Bible, looking out over the calm sea toward distant hills"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 72vw"
          className="pointer-events-none object-cover mix-blend-multiply opacity-100 transition-opacity duration-500 dark:opacity-0"
        />

        {/* Dedicated moonlit night-sketchbook seaside painting */}
        <Image
          src="/images/hero-seaside-darkmode.jpg"
          alt=""
          aria-hidden="true"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 72vw"
          className="pointer-events-none object-cover opacity-0 transition-opacity duration-500 dark:opacity-100"
        />

        {/* Interactive Sun/Moon theme switch + Proverbs 27:17 anchored in the open upper-right sky */}
        <div className="pointer-events-none absolute left-[73.5%] top-[18%] z-20 flex -translate-x-1/2 flex-col items-center">
          <button
            type="button"
            role="switch"
            aria-checked={isLight}
            aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
            title={
              isLight
                ? "Click the sun for night mode"
                : "Click the moon for daylight mode"
            }
            onClick={toggleTheme}
            className="pointer-events-auto group grid size-16 -translate-y-1/2 place-items-center rounded-full transition-transform duration-300 ease-out hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cru-charcoal dark:focus-visible:outline-cru-gold sm:size-20 lg:size-28"
          >
            <svg
              viewBox="0 0 100 100"
              fill="none"
              aria-hidden="true"
              className="size-full overflow-visible"
            >
              {/* Daylight Sun */}
              <g className="dark:hidden">
                <circle
                  cx="50"
                  cy="50"
                  r="34"
                  className="fill-[#fde68a]/50 transition-opacity duration-300 group-hover:fill-[#fde68a]/75"
                />
                <circle cx="50" cy="50" r="24" className="fill-[#fcd34d]/45" />
                <g className="origin-center transition-transform duration-500 ease-out group-hover:rotate-12">
                  {SUN_RAYS.map(([x1, y1, x2, y2], idx) => (
                    <line
                      key={idx}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      strokeWidth={idx < 4 ? "1.6" : idx < 8 ? "1.35" : "1.05"}
                      strokeLinecap="round"
                      className="stroke-[#27272a]/80"
                    />
                  ))}
                </g>
                <circle
                  cx="50"
                  cy="50"
                  r="14.5"
                  strokeWidth="1.8"
                  className="fill-[#fef08a] stroke-[#27272a]"
                />
              </g>

              {/* Night Crescent Moon matching the moonlit sketchbook glow */}
              <g className="hidden dark:block">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  className="fill-[#fef3c7]/10 transition-opacity duration-300 group-hover:fill-[#fef3c7]/16"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="27"
                  className="fill-[#fde68a]/16 transition-opacity duration-300 group-hover:fill-[#fde68a]/24"
                />
                <path
                  d="M55 31 C43 31, 34 40, 34 52 C34 64, 43 73, 55 73 C59.5 73, 63.5 71.7, 66.8 69.3 C57 69, 49.5 61.3, 49.5 52 C49.5 42.7, 57 35, 66.8 34.7 C63.5 32.3, 59.5 31, 55 31 Z"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                  className="fill-[#fef9c3] stroke-[#fffbeb]"
                />
                {/* Delicate sketched night stars */}
                <path
                  d="M71 27 L72.2 31 L76 32.2 L72.2 33.4 L71 37.4 L69.8 33.4 L66 32.2 L69.8 31 Z"
                  className="fill-[#fef9c3]/90"
                />
                <path
                  d="M65 44 L65.8 46.5 L68.3 47.3 L65.8 48.1 L65 50.6 L64.2 48.1 L61.7 47.3 L64.2 46.5 Z"
                  className="fill-[#fef9c3]/80"
                />
                <circle cx="29" cy="36" r="1.4" className="fill-[#fef9c3]/75" />
              </g>
            </svg>
          </button>

          <figure className="-mt-4 w-40 text-center sm:-mt-5 sm:w-52 lg:-mt-7 lg:w-60">
            <blockquote className="text-[11px] italic leading-relaxed text-cru-charcoal/80 [text-shadow:0_1px_10px_rgba(255,255,255,0.9)] dark:text-cru-ink/90 dark:[text-shadow:0_1px_12px_rgba(12,12,14,0.9)] sm:text-xs lg:text-[13px]">
              &ldquo;As iron sharpens iron, so one person sharpens another.&rdquo;
            </blockquote>
            <figcaption className="mt-1 font-mono text-[9px] font-medium tracking-widest text-cru-gold-text dark:text-cru-gold/90 sm:text-[10px]">
              PROVERBS 27:17
            </figcaption>
          </figure>
        </div>
      </div>

      {/* Soft dark-mode top fade so the night sky blends cleanly at the viewport edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-12 bg-gradient-to-b from-cru-night/70 via-cru-night/25 to-transparent dark:block"
      />

      {/* Soft bottom feather so dark-mode shore blends into the section divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-10 bg-gradient-to-t from-white/90 via-white/30 to-transparent dark:from-cru-night dark:via-cru-night/45"
      />
    </div>
  );
}
