"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GitBranch } from "lucide-react";
import { WeatherBackdrop } from "./WeatherBackdrop";
import { SeasideHeroScene } from "./SeasideHeroScene";

/**
 * Full-bleed responsive landing hero.
 * - Mobile (< md): unified 100svh portrait seaside backdrop with headline/CTAs framed in the open sky.
 * - Desktop (lg+): shifted-left, high-emphasis editorial typography paired with full-height right seaside scene.
 * Uses IntersectionObserver to pause descendant CSS animations while scrolled off-screen.
 */
export function HeroLanding() {
  const sectionRef = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setPaused(!entry.isIntersecting);
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="overview"
      data-paused={paused ? "true" : "false"}
      className="relative flex min-h-[100svh] w-full flex-col justify-start overflow-hidden border-b border-neutral-900/[0.06] bg-white md:justify-between lg:justify-center dark:border-white/[0.08] dark:bg-cru-night"
    >
      {/* Ambient sketchbook rain <-> sun sky backdrop */}
      <WeatherBackdrop />

      {/* Left editorial typography column (pointer-events-none on full-width wrapper so right-side Sun/Moon stays clickable) */}
      <div className="pointer-events-none relative z-20 mx-auto w-full max-w-[1480px] px-5 pt-[92px] pb-[34svh] min-[380px]:pt-[104px] min-[380px]:pb-[40svh] sm:px-8 md:px-12 md:pt-28 md:pb-6 lg:py-24 lg:pl-20 lg:pr-12 xl:max-w-[1600px] xl:pl-24">
        <div className="pointer-events-auto max-w-lg rounded-3xl max-md:bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.82)_0%,rgba(255,255,255,0.45)_62%,transparent_100%)] max-md:py-2 lg:max-w-[540px] xl:max-w-[590px] dark:max-md:bg-[radial-gradient(ellipse_at_center,rgba(12,12,14,0.68)_0%,rgba(12,12,14,0.36)_65%,transparent_100%)]">
          <p className="mb-3 pr-16 text-xs font-semibold tracking-wide text-cru-gold-text md:mb-4 md:pr-0 lg:text-sm dark:text-cru-gold">
            Cru · Visayas State University
          </p>

          <h1 className="max-w-[310px] text-[34px] leading-[1.08] font-semibold tracking-tight text-cru-charcoal sm:max-w-none sm:text-5xl lg:text-[60px] lg:leading-[1.04] xl:text-[68px] dark:text-cru-ink">
            <span className="sr-only">
              Isolation hurts, Community heals. Journey Together.
            </span>
            <span
              aria-hidden="true"
              className="grid items-center motion-reduce:flex motion-reduce:flex-col motion-reduce:items-start motion-reduce:gap-2"
            >
              <span className="hero-anim hero-phrase-a col-start-1 row-start-1">
                Isolation hurts, Community heals
              </span>
              <span className="hero-anim hero-phrase-b col-start-1 row-start-1 motion-reduce:text-2xl motion-reduce:font-medium motion-reduce:text-cru-muted dark:motion-reduce:text-cru-ink-muted">
                Journey Together
              </span>
            </span>
          </h1>

          <p className="mt-4 max-w-md text-[14px] leading-relaxed text-cru-charcoal/80 sm:mt-6 sm:text-[15px] sm:text-cru-muted lg:max-w-[500px] lg:text-base xl:text-[17px] dark:text-cru-ink/90 sm:dark:text-cru-ink-muted">
            Here in Cru VSU Student LinC, we are privileged to walk alongside
            students as they grow in their relationship with Christ and step
            into their calling as leaders in His kingdom.
          </p>

          <p className="mt-3 font-mono text-[10px] font-medium tracking-[0.18em] text-cru-gold-text sm:mt-4 sm:text-[11px] lg:mt-5 lg:text-xs dark:text-cru-gold">
            WIN · BUILD · SEND
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-3 lg:mt-9 lg:gap-3.5">
            <Link
              href="/tree"
              className="inline-flex h-11 items-center gap-2.5 rounded-full bg-cru-gold p-1.5 pr-5 text-sm font-semibold text-cru-charcoal shadow-sm transition-colors hover:bg-cru-gold-hover lg:h-12 lg:pr-6 lg:text-[15px]"
            >
              <span className="grid size-8 place-items-center rounded-full bg-white text-cru-charcoal lg:size-9">
                <GitBranch className="size-3.5 lg:size-4" aria-hidden="true" />
              </span>
              View Discipleship Tree
            </Link>

            <Link
              href="#projects"
              className="inline-flex h-11 items-center rounded-full border border-neutral-900/[0.12] bg-white/90 px-5 text-sm font-medium text-cru-charcoal backdrop-blur-xs transition-colors hover:border-cru-gold/60 lg:h-12 lg:px-6 lg:text-[15px] dark:border-white/20 dark:bg-cru-night-surface/90 dark:text-cru-ink dark:hover:border-cru-gold/60"
            >
              Explore Ministries
            </Link>
          </div>
        </div>
      </div>

      {/* Responsive seaside scene: full-bleed 1:2 portrait on mobile, 4:3 stage on tablet/desktop */}
      <SeasideHeroScene />
    </section>
  );
}
