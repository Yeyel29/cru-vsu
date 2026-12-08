"use client";

import { useRef } from "react";
import { Loader2, Plus } from "lucide-react";
import {
  createMinistryProject,
  toggleProjectActive,
} from "@/app/actions/admin";
import { cn } from "@/lib/utils";
import type { MinistryProject } from "@/types/database";
import {
  FOCUS_RING,
  INPUT_CLASS,
  SELECT_CLASS,
  useTabAction,
  type FeedbackState,
} from "./shared";

interface ProjectsTabProps {
  projects: MinistryProject[];
  onFeedback: (state: FeedbackState | null) => void;
}

export function ProjectsTab({ projects, onFeedback }: ProjectsTabProps) {
  const { isPending, runAction } = useTabAction(onFeedback);
  const projectFormRef = useRef<HTMLFormElement | null>(null);

  return (
    <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1.2fr_1fr]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-cru-charcoal dark:text-cru-ink">
            Ministry Projects
          </h2>
          <span className="font-mono text-xs tabular-nums text-cru-muted dark:text-cru-ink-muted">
            {projects.filter((p) => p.is_active).length} active ·{" "}
            {projects.length} total
          </span>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-900/15 bg-cru-surface p-8 text-center text-sm text-cru-muted dark:border-white/15 dark:bg-cru-night-surface dark:text-cru-ink-muted">
            No ministry projects published yet. Use the form to add fellowships,
            action groups, or outreach events.
          </div>
        ) : (
          <div className="divide-y divide-neutral-900/[0.06] rounded-2xl border border-neutral-900/[0.08] bg-white dark:divide-white/[0.08] dark:border-white/10 dark:bg-cru-night-surface">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div className="min-w-0 max-w-md space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-neutral-900/[0.05] px-2 py-0.5 text-[11px] font-medium text-cru-muted dark:bg-white/10 dark:text-cru-ink-muted">
                      {proj.category}
                    </span>
                    <span
                      className={cn(
                        "rounded-md px-2 py-0.5 text-[11px] font-medium",
                        proj.is_active
                          ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                          : "bg-neutral-200 text-neutral-700 dark:bg-white/10 dark:text-cru-ink-muted"
                      )}
                    >
                      {proj.is_active ? "Active" : "Paused"}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-cru-charcoal dark:text-cru-ink">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-cru-muted dark:text-cru-ink-muted">
                    {proj.summary}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    runAction(() =>
                      toggleProjectActive(proj.id, !proj.is_active)
                    )
                  }
                  className={cn(
                    "min-h-[44px] rounded-lg border border-neutral-900/15 bg-white px-4 text-xs font-medium text-cru-charcoal transition-colors hover:border-cru-gold disabled:opacity-50 dark:border-white/15 dark:bg-cru-night dark:text-cru-ink",
                    FOCUS_RING
                  )}
                >
                  {proj.is_active ? "Pause" : "Activate"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create New Project Form */}
      <div className="rounded-2xl border border-neutral-900/[0.08] bg-cru-surface p-6 dark:border-white/10 dark:bg-cru-night-surface">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-cru-charcoal dark:text-cru-ink">
          <Plus
            aria-hidden="true"
            className="size-4 text-cru-gold-text dark:text-cru-gold"
          />
          <span>New Ministry Project</span>
        </h3>

        <form
          ref={projectFormRef}
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            runAction(
              () => createMinistryProject(formData),
              () => projectFormRef.current?.reset()
            );
          }}
          className="mt-4 space-y-3.5"
        >
          <div>
            <label
              htmlFor="project-title"
              className="mb-1 block text-xs font-medium text-cru-charcoal dark:text-cru-ink"
            >
              Project Title
            </label>
            <input
              id="project-title"
              name="title"
              required
              placeholder="e.g., Summer Missions VSU"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="project-category"
              className="mb-1 block text-xs font-medium text-cru-charcoal dark:text-cru-ink"
            >
              Category
            </label>
            <select
              id="project-category"
              name="category"
              required
              className={cn(SELECT_CLASS, "w-full text-sm")}
            >
              <option value="Fellowship">Fellowship</option>
              <option value="Action Groups">Action Groups</option>
              <option value="Outreach">Outreach</option>
              <option value="Missions">Missions</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="project-schedule"
              className="mb-1 block text-xs font-medium text-cru-charcoal dark:text-cru-ink"
            >
              Schedule / Location
            </label>
            <input
              id="project-schedule"
              name="schedule"
              placeholder="e.g., Fridays 5:30 PM @ Upper Campus"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="project-summary"
              className="mb-1 block text-xs font-medium text-cru-charcoal dark:text-cru-ink"
            >
              Short Summary
            </label>
            <input
              id="project-summary"
              name="summary"
              required
              placeholder="1-sentence overview for the card..."
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="project-description"
              className="mb-1 block text-xs font-medium text-cru-charcoal dark:text-cru-ink"
            >
              Full Description
            </label>
            <textarea
              id="project-description"
              name="description"
              rows={3}
              required
              placeholder="Detailed description for the modal..."
              className={cn(
                "w-full rounded-lg border border-neutral-900/15 bg-white p-3 text-sm text-cru-charcoal placeholder:text-cru-muted focus:border-cru-gold dark:border-white/15 dark:bg-cru-night dark:text-cru-ink dark:placeholder:text-cru-ink-muted",
                FOCUS_RING
              )}
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className={cn(
              "inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-cru-gold text-xs font-semibold text-cru-charcoal transition-colors hover:bg-cru-gold-hover disabled:opacity-60",
              FOCUS_RING
            )}
          >
            {isPending && (
              <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
            )}
            <span>{isPending ? "Publishing..." : "Publish Project"}</span>
          </button>
        </form>
      </div>
    </section>
  );
}
