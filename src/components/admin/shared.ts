"use client";

import { useTransition } from "react";
import type {
  DisciplerApplication,
  Donation,
  MentorshipRequest,
  RoleAuditLogEntry,
} from "@/types/database";

export interface EnrichedApplication extends DisciplerApplication {
  applicantName: string;
  applicantProgram: string | null;
}

export interface EnrichedMentorship extends MentorshipRequest {
  requesterName: string;
  requesterProgram: string | null;
}

export interface EnrichedDonation extends Donation {
  recipientName: string;
}

export interface EnrichedRoleAuditLog extends RoleAuditLogEntry {
  actorName: string;
  targetName: string;
}

export interface FeedbackState {
  type: "success" | "error";
  message: string;
}

export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cru-gold";

export const INPUT_CLASS =
  "h-11 w-full rounded-lg border border-neutral-900/15 bg-white px-3.5 text-sm text-cru-charcoal placeholder:text-cru-muted focus:border-cru-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cru-gold dark:border-white/15 dark:bg-cru-night dark:text-cru-ink dark:placeholder:text-cru-ink-muted";

export const SELECT_CLASS =
  "h-11 rounded-lg border border-neutral-900/15 bg-white px-3 text-xs font-medium text-cru-charcoal focus:border-cru-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cru-gold disabled:opacity-60 dark:border-white/15 dark:bg-cru-night dark:text-cru-ink";

export const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Declined",
  contacted: "Contacted",
  paired: "Paired",
  closed: "Closed",
  verified: "Verified",
  distributed: "Distributed",
};

export function getStatusBadgeClass(status: string): string {
  switch (status) {
    case "approved":
    case "distributed":
    case "paired":
      return "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300";
    case "verified":
    case "contacted":
      return "bg-blue-500/15 text-blue-800 dark:text-blue-300";
    case "rejected":
    case "closed":
      return "bg-red-500/15 text-red-800 dark:text-red-300";
    default:
      return "bg-cru-gold-soft text-cru-gold-text dark:bg-cru-gold/15 dark:text-cru-gold";
  }
}

/**
 * Provides an isolated React transition and error-safe feedback reporter per admin tab.
 */
export function useTabAction(onFeedback: (state: FeedbackState | null) => void) {
  const [isPending, startTransition] = useTransition();

  const runAction = (
    fn: () => Promise<{ success: boolean; message: string }>,
    onSuccess?: () => void
  ) => {
    onFeedback(null);
    startTransition(async () => {
      try {
        const res = await fn();
        onFeedback({
          type: res.success ? "success" : "error",
          message: res.message,
        });
        if (res.success) {
          onSuccess?.();
        }
      } catch {
        onFeedback({
          type: "error",
          message: "Network error while running action. Please try again.",
        });
      }
    });
  };

  return { isPending, startTransition, runAction };
}
