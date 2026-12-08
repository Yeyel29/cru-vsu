"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { reviewDisciplerApplication } from "@/app/actions/admin";
import { cn } from "@/lib/utils";
import {
  FOCUS_RING,
  STATUS_LABELS,
  getStatusBadgeClass,
  useTabAction,
  type EnrichedApplication,
  type FeedbackState,
} from "./shared";

interface ApplicationsTabProps {
  applications: EnrichedApplication[];
  pendingCount: number;
  totalCount?: number;
  onFeedback: (state: FeedbackState | null) => void;
}

export function ApplicationsTab({
  applications,
  pendingCount,
  totalCount,
  onFeedback,
}: ApplicationsTabProps) {
  const { isPending, runAction } = useTabAction(onFeedback);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-cru-charcoal dark:text-cru-ink">
          Discipler Approvals
        </h2>
        <span className="font-mono text-xs tabular-nums text-cru-muted dark:text-cru-ink-muted">
          {pendingCount} pending · {applications.length}
          {totalCount !== undefined && totalCount > applications.length
            ? ` of ${totalCount}`
            : ""}{" "}
          total
        </span>
      </div>

      {applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-900/15 bg-cru-surface p-8 text-center text-sm text-cru-muted dark:border-white/15 dark:bg-cru-night-surface dark:text-cru-ink-muted">
          No discipler applications yet. Members can apply from their Member
          Dashboard once they are ready to lead.
        </div>
      ) : (
        <div className="divide-y divide-neutral-900/[0.06] rounded-2xl border border-neutral-900/[0.08] bg-white dark:divide-white/[0.08] dark:border-white/10 dark:bg-cru-night-surface">
          {applications.map((app) => (
            <div
              key={app.id}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 max-w-xl space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-cru-charcoal dark:text-cru-ink">
                    {app.applicantName}
                  </h3>
                  <span
                    className={cn(
                      "rounded-md px-2 py-0.5 text-[11px] font-medium",
                      getStatusBadgeClass(app.status)
                    )}
                  >
                    {STATUS_LABELS[app.status] ?? app.status}
                  </span>
                </div>
                {app.applicantProgram && (
                  <p className="text-xs text-cru-muted dark:text-cru-ink-muted">
                    {app.applicantProgram}
                  </p>
                )}
                {app.notes && (
                  <p className="pt-1 text-xs leading-relaxed text-cru-charcoal/85 dark:text-cru-ink/85">
                    &ldquo;{app.notes}&rdquo;
                  </p>
                )}
              </div>

              {app.status === "pending" && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      runAction(() =>
                        reviewDisciplerApplication(app.id, "approved")
                      )
                    }
                    className={cn(
                      "inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-cru-gold px-4 text-xs font-semibold text-cru-charcoal transition-colors hover:bg-cru-gold-hover disabled:opacity-50",
                      FOCUS_RING
                    )}
                  >
                    <CheckCircle2 aria-hidden="true" className="size-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      runAction(() =>
                        reviewDisciplerApplication(app.id, "rejected")
                      )
                    }
                    className={cn(
                      "inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-neutral-900/15 bg-white px-3.5 text-xs font-medium text-cru-charcoal transition-colors hover:border-red-400 hover:text-red-700 disabled:opacity-50 dark:border-white/15 dark:bg-cru-night dark:text-cru-ink dark:hover:text-red-400",
                      FOCUS_RING
                    )}
                  >
                    <XCircle aria-hidden="true" className="size-3.5" />
                    <span>Decline</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
