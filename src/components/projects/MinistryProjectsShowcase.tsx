"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Calendar, Layers, ArrowUpRight, X, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MinistryProject } from "@/types/database";

interface MinistryProjectsShowcaseProps {
  projects: MinistryProject[];
}

/**
 * Interactive campus ministry projects grid with Poulo-inspired segmented pill
 * category filters and a glassmorphism project detail modal.
 */
export function MinistryProjectsShowcase({
  projects,
}: MinistryProjectsShowcaseProps) {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [selectedProject, setSelectedProject] =
    useState<MinistryProject | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ["All", ...unique];
  }, [projects]);

  const closeModal = useCallback(() => {
    setSelectedProject(null);
    requestAnimationFrame(() => {
      lastFocusedRef.current?.focus();
    });
  }, []);

  const openModal = (project: MinistryProject, trigger?: HTMLElement | null) => {
    lastFocusedRef.current =
      trigger ?? (document.activeElement as HTMLElement | null);
    setSelectedProject(project);
  };

  useEffect(() => {
    if (!selectedProject) return;

    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject, closeModal]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All") return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  const handleGetInvolved = (projectTitle: string) => {
    setSelectedProject(null);
    window.dispatchEvent(
      new CustomEvent("cru:prefill-interest", {
        detail: `Interested in volunteering / joining: ${projectTitle}`,
      })
    );
    const joinEl = document.getElementById("join-cru");
    joinEl?.scrollIntoView({ behavior: "smooth", block: "start" });
    requestAnimationFrame(() => {
      document.getElementById("join-fullName")?.focus({ preventScroll: true });
    });
  };

  return (
    <div>
      {/* Segmented Pill Category Switcher */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filter ministry projects by category"
          className="inline-flex flex-wrap items-center gap-1.5 rounded-full bg-neutral-900/[0.04] p-1 dark:bg-white/[0.06]"
        >
          {categories.map((cat) => {
            const count =
              cat === "All"
                ? projects.length
                : projects.filter((p) => p.category === cat).length;
            const isActive = activeCategory === cat;

            return (
              <button
                key={cat}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "inline-flex h-11 items-center gap-2 rounded-full px-4 text-xs font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cru-charcoal dark:focus-visible:outline-cru-ink md:h-9 md:px-3.5",
                  isActive
                    ? "bg-white text-cru-charcoal shadow-[0_1px_3px_rgb(0_0_0/0.12)] dark:bg-white/15 dark:text-cru-ink dark:shadow-none"
                    : "text-cru-muted hover:text-cru-charcoal dark:text-cru-ink-muted dark:hover:text-cru-ink"
                )}
              >
                <span>{cat}</span>
                <span
                  className={cn(
                    "font-mono text-[10px] tabular-nums",
                    isActive
                      ? "text-cru-gold-text dark:text-cru-gold"
                      : "text-cru-muted dark:text-cru-ink-muted"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Projects Grid */}
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {filteredProjects.map((project) => (
          <article
            key={project.id}
            className="group flex min-w-0 flex-col justify-between rounded-[24px] border border-neutral-900/[0.07] bg-cru-surface p-7 transition-all hover:border-cru-gold/60 hover:bg-white hover:shadow-[0_16px_40px_-15px_rgba(0,0,0,0.08)] dark:border-white/10 dark:bg-cru-night-surface dark:hover:border-cru-gold/60 dark:hover:bg-cru-night-surface dark:hover:shadow-none"
          >
            <div>
              <div className="mb-5 flex items-center justify-between gap-2">
                <span className="grid size-10 place-items-center rounded-full bg-cru-gold-soft text-cru-gold-text transition-colors group-hover:bg-cru-gold group-hover:text-cru-charcoal dark:bg-cru-gold/15 dark:text-cru-gold dark:group-hover:bg-cru-gold dark:group-hover:text-cru-charcoal">
                  <Layers className="size-4" aria-hidden="true" />
                </span>
                <span className="rounded-full border border-neutral-900/[0.06] bg-white px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-cru-muted dark:border-white/10 dark:bg-white/10 dark:text-cru-ink-muted">
                  {project.category}
                </span>
              </div>

              <h3 className="text-lg font-semibold tracking-tight text-cru-charcoal dark:text-cru-ink">
                {project.title}
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-cru-muted dark:text-cru-ink-muted">
                {project.summary}
              </p>
            </div>

            <div className="mt-6 border-t border-neutral-900/[0.06] pt-4 dark:border-white/[0.08]">
              {project.schedule && (
                <div className="mb-4 flex min-w-0 items-center gap-2 font-mono text-[11px] text-cru-muted dark:text-cru-ink-muted">
                  <Calendar className="size-3.5 shrink-0 text-cru-gold-text dark:text-cru-gold" aria-hidden="true" />
                  <span className="truncate">{project.schedule}</span>
                </div>
              )}

              <button
                type="button"
                onClick={(e) => openModal(project, e.currentTarget)}
                className="inline-flex min-h-[44px] w-full items-center justify-between rounded-full border border-neutral-900/[0.08] bg-white px-4 py-2.5 text-xs font-semibold text-cru-charcoal transition-colors hover:border-cru-gold hover:bg-cru-gold-soft/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cru-charcoal dark:border-white/10 dark:bg-white/10 dark:text-cru-ink dark:hover:bg-white/15 dark:focus-visible:outline-cru-ink"
              >
                <span>View Details &amp; Get Involved</span>
                <ArrowUpRight className="size-3.5 text-cru-gold-text dark:text-cru-gold" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/35 p-4 backdrop-blur-xs"
          onClick={closeModal}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={selectedProject.title}
            className="glass-panel relative w-full max-w-lg rounded-[28px] p-7 md:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cru-gold-soft px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-cru-gold-text dark:bg-cru-gold/15 dark:text-cru-gold">
                  <Sparkles className="size-3" aria-hidden="true" />
                  {selectedProject.category}
                </span>
                <h3 className="mt-3 text-2xl font-semibold tracking-tight text-cru-charcoal dark:text-cru-ink">
                  {selectedProject.title}
                </h3>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="grid size-11 shrink-0 place-items-center rounded-full border border-neutral-900/[0.08] bg-white text-cru-muted transition-colors hover:text-cru-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cru-charcoal dark:border-white/10 dark:bg-white/10 dark:text-cru-ink-muted dark:hover:text-cru-ink dark:focus-visible:outline-cru-ink md:size-9"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            {selectedProject.schedule && (
              <div className="mt-4 flex items-center gap-2 rounded-2xl border border-neutral-900/[0.06] bg-white px-4 py-3 font-mono text-xs text-cru-charcoal dark:border-white/10 dark:bg-white/10 dark:text-cru-ink">
                <Calendar className="size-4 text-cru-gold-text dark:text-cru-gold" aria-hidden="true" />
                <span>{selectedProject.schedule}</span>
              </div>
            )}

            <p className="mt-5 text-sm leading-relaxed text-cru-charcoal/85 dark:text-cru-ink/85">
              {selectedProject.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="h-11 rounded-full px-5 text-xs font-medium text-cru-muted transition-colors hover:text-cru-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cru-charcoal dark:text-cru-ink-muted dark:hover:text-cru-ink dark:focus-visible:outline-cru-ink"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleGetInvolved(selectedProject.title)}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-cru-gold px-6 text-xs font-semibold text-cru-charcoal shadow-sm transition-colors hover:bg-cru-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cru-charcoal dark:focus-visible:outline-cru-ink"
              >
                <span>I&apos;m Interested in This Project</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
