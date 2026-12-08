"use client";

import { updateJoinInquiryStatus } from "@/app/actions/admin";
import { cn } from "@/lib/utils";
import type { InquiryStatus, JoinInquiry } from "@/types/database";
import {
  SELECT_CLASS,
  STATUS_LABELS,
  getStatusBadgeClass,
  useTabAction,
  type FeedbackState,
} from "./shared";

interface InquiriesTabProps {
  inquiries: JoinInquiry[];
  pendingCount: number;
  totalCount?: number;
  onFeedback: (state: FeedbackState | null) => void;
}

export function InquiriesTab({
  inquiries,
  pendingCount,
  totalCount,
  onFeedback,
}: InquiriesTabProps) {
  const { isPending, runAction } = useTabAction(onFeedback);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-cru-charcoal dark:text-cru-ink">
          Join Cru Inquiries
        </h2>
        <span className="font-mono text-xs tabular-nums text-cru-muted dark:text-cru-ink-muted">
          {pendingCount} pending · {inquiries.length}
          {totalCount !== undefined && totalCount > inquiries.length
            ? ` of ${totalCount}`
            : ""}{" "}
          total
        </span>
      </div>

      {inquiries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-900/15 bg-cru-surface p-8 text-center text-sm text-cru-muted dark:border-white/15 dark:bg-cru-night-surface dark:text-cru-ink-muted">
          No Join Cru inquiries yet. Submissions from the home page intake form
          appear here for follow-up.
        </div>
      ) : (
        <div className="divide-y divide-neutral-900/[0.06] rounded-2xl border border-neutral-900/[0.08] bg-white dark:divide-white/[0.08] dark:border-white/10 dark:bg-cru-night-surface">
          {inquiries.map((inq) => (
            <div
              key={inq.id}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 max-w-lg space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-cru-charcoal dark:text-cru-ink">
                    {inq.full_name}
                  </h3>
                  <span
                    className={cn(
                      "rounded-md px-2 py-0.5 text-[11px] font-medium",
                      getStatusBadgeClass(inq.status)
                    )}
                  >
                    {STATUS_LABELS[inq.status] ?? inq.status}
                  </span>
                </div>
                <p className="text-xs text-cru-muted dark:text-cru-ink-muted">
                  {inq.email}
                  {inq.phone ? ` · ${inq.phone}` : ""}
                  {inq.college_course_year
                    ? ` · ${inq.college_course_year}`
                    : ""}
                </p>
                {inq.spiritual_interest && (
                  <p className="pt-1 text-xs text-cru-charcoal/85 dark:text-cru-ink/85">
                    Interest: {inq.spiritual_interest}
                  </p>
                )}
              </div>

              <div className="shrink-0">
                <select
                  aria-label={`Update status for ${inq.full_name}`}
                  value={inq.status}
                  disabled={isPending}
                  onChange={(e) =>
                    runAction(() =>
                      updateJoinInquiryStatus(
                        inq.id,
                        e.target.value as InquiryStatus
                      )
                    )
                  }
                  className={SELECT_CLASS}
                >
                  <option value="pending">Pending</option>
                  <option value="contacted">Contacted</option>
                  <option value="paired">Paired</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
