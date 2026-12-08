"use client";

import { useState } from "react";
import { pairMentorshipRequest } from "@/app/actions/admin";
import { cn } from "@/lib/utils";
import type { Profile } from "@/types/database";
import {
  FOCUS_RING,
  SELECT_CLASS,
  STATUS_LABELS,
  getStatusBadgeClass,
  useTabAction,
  type EnrichedMentorship,
  type FeedbackState,
} from "./shared";

interface MentorshipTabProps {
  mentorships: EnrichedMentorship[];
  disciplers: Profile[];
  pendingCount: number;
  totalCount?: number;
  onFeedback: (state: FeedbackState | null) => void;
}

export function MentorshipTab({
  mentorships,
  disciplers,
  pendingCount,
  totalCount,
  onFeedback,
}: MentorshipTabProps) {
  const { isPending, runAction } = useTabAction(onFeedback);
  const [selectedDisciplers, setSelectedDisciplers] = useState<
    Record<string, string>
  >({});

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-cru-charcoal dark:text-cru-ink">
          Mentorship Pairing
        </h2>
        <span className="font-mono text-xs tabular-nums text-cru-muted dark:text-cru-ink-muted">
          {pendingCount} pending · {mentorships.length}
          {totalCount !== undefined && totalCount > mentorships.length
            ? ` of ${totalCount}`
            : ""}{" "}
          total
        </span>
      </div>

      {mentorships.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-900/15 bg-cru-surface p-8 text-center text-sm text-cru-muted dark:border-white/15 dark:bg-cru-night-surface dark:text-cru-ink-muted">
          No mentorship requests yet. Students can request a spiritual parent
          from their Member Dashboard.
        </div>
      ) : (
        <div className="divide-y divide-neutral-900/[0.06] rounded-2xl border border-neutral-900/[0.08] bg-white dark:divide-white/[0.08] dark:border-white/10 dark:bg-cru-night-surface">
          {mentorships.map((req) => (
            <div
              key={req.id}
              className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
            >
              <div className="min-w-0 max-w-lg space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-cru-charcoal dark:text-cru-ink">
                    {req.requesterName}
                  </h3>
                  <span
                    className={cn(
                      "rounded-md px-2 py-0.5 text-[11px] font-medium",
                      getStatusBadgeClass(req.status)
                    )}
                  >
                    {STATUS_LABELS[req.status] ?? req.status}
                  </span>
                </div>
                {req.requesterProgram && (
                  <p className="text-xs text-cru-muted dark:text-cru-ink-muted">
                    {req.requesterProgram}
                  </p>
                )}
                {req.preferred_notes && (
                  <p className="pt-1 text-xs text-cru-charcoal/85 dark:text-cru-ink/85">
                    Notes: {req.preferred_notes}
                  </p>
                )}
              </div>

              {req.status === "pending" && (
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Select discipler for ${req.requesterName}`}
                    value={selectedDisciplers[req.id] ?? ""}
                    onChange={(e) =>
                      setSelectedDisciplers((prev) => ({
                        ...prev,
                        [req.id]: e.target.value,
                      }))
                    }
                    className={SELECT_CLASS}
                  >
                    <option value="">Select a Discipler...</option>
                    {disciplers.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.full_name} (Gen {d.generation_depth})
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    disabled={isPending || !selectedDisciplers[req.id]}
                    onClick={() =>
                      runAction(() =>
                        pairMentorshipRequest(
                          req.id,
                          req.requester_id,
                          selectedDisciplers[req.id]
                        )
                      )
                    }
                    className={cn(
                      "inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-cru-gold px-4 text-xs font-semibold text-cru-charcoal transition-colors hover:bg-cru-gold-hover disabled:opacity-50",
                      FOCUS_RING
                    )}
                  >
                    <span>Pair &amp; Link</span>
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
