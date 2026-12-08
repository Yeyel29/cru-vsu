"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import {
  getDonationReceiptUrl,
  updateDonationStatus,
} from "@/app/actions/admin";
import { cn } from "@/lib/utils";
import type { DonationDesignationType, DonationStatus } from "@/types/database";
import {
  FOCUS_RING,
  SELECT_CLASS,
  STATUS_LABELS,
  getStatusBadgeClass,
  useTabAction,
  type EnrichedDonation,
  type FeedbackState,
} from "./shared";

interface DonationsTabProps {
  donations: EnrichedDonation[];
  pendingCount: number;
  totalCount?: number;
  onFeedback: (state: FeedbackState | null) => void;
}

export function DonationsTab({
  donations,
  pendingCount,
  totalCount,
  onFeedback,
}: DonationsTabProps) {
  const { isPending, startTransition, runAction } = useTabAction(onFeedback);
  const [statusFilter, setStatusFilter] = useState<"all" | DonationStatus>(
    "all"
  );
  const [designationFilter, setDesignationFilter] = useState<
    "all" | DonationDesignationType
  >("all");

  const filteredDonations = donations.filter((d) => {
    if (statusFilter !== "all" && d.status !== statusFilter) {
      return false;
    }
    if (
      designationFilter !== "all" &&
      d.designation_type !== designationFilter
    ) {
      return false;
    }
    return true;
  });

  const handleViewReceipt = (storagePath: string) => {
    onFeedback(null);
    startTransition(async () => {
      try {
        const res = await getDonationReceiptUrl(storagePath);
        if (res.success && res.url) {
          window.open(res.url, "_blank", "noopener,noreferrer");
        } else {
          onFeedback({
            type: "error",
            message: res.message ?? "Could not open receipt.",
          });
        }
      } catch {
        onFeedback({
          type: "error",
          message: "Network error while loading receipt. Please try again.",
        });
      }
    });
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-cru-charcoal dark:text-cru-ink">
          Donations Ledger
          {totalCount !== undefined && totalCount > donations.length && (
            <span className="ml-2 font-mono text-xs font-normal text-cru-muted dark:text-cru-ink-muted">
              (latest {donations.length} of {totalCount})
            </span>
          )}
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="filter-donation-status"
            className="text-xs font-medium text-cru-muted dark:text-cru-ink-muted"
          >
            Status
          </label>
          <select
            id="filter-donation-status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | DonationStatus)
            }
            className={SELECT_CLASS}
          >
            <option value="all">All ({donations.length})</option>
            <option value="pending">Pending ({pendingCount})</option>
            <option value="verified">Verified</option>
            <option value="distributed">Distributed</option>
          </select>

          <label
            htmlFor="filter-donation-designation"
            className="ml-1 text-xs font-medium text-cru-muted dark:text-cru-ink-muted"
          >
            For
          </label>
          <select
            id="filter-donation-designation"
            value={designationFilter}
            onChange={(e) =>
              setDesignationFilter(
                e.target.value as "all" | DonationDesignationType
              )
            }
            className={SELECT_CLASS}
          >
            <option value="all">All Designations</option>
            <option value="general_fund">General Ministry Fund</option>
            <option value="specific_person">Specific Person</option>
          </select>
        </div>
      </div>

      {filteredDonations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-900/15 bg-cru-surface p-8 text-center text-sm text-cru-muted dark:border-white/15 dark:bg-cru-night-surface dark:text-cru-ink-muted">
          {donations.length === 0
            ? "No gifts logged yet. Gifts submitted on /give will appear here for Cru EV verification."
            : "No donation records match the selected filters."}
        </div>
      ) : (
        <div className="divide-y divide-neutral-900/[0.06] rounded-2xl border border-neutral-900/[0.08] bg-white dark:divide-white/[0.08] dark:border-white/10 dark:bg-cru-night-surface">
          {filteredDonations.map((donation) => (
            <div
              key={donation.id}
              className="flex flex-col justify-between gap-4 p-5 md:flex-row md:items-start"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-semibold tabular-nums text-cru-charcoal dark:text-cru-ink">
                    PHP{" "}
                    {Number(donation.amount_php).toLocaleString("en-PH", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                  <span
                    className={cn(
                      "rounded-md px-2 py-0.5 text-[11px] font-medium",
                      getStatusBadgeClass(donation.status)
                    )}
                  >
                    {STATUS_LABELS[donation.status] ?? donation.status}
                  </span>
                  <span className="rounded-md bg-neutral-900/[0.05] px-2 py-0.5 text-[11px] font-medium text-cru-charcoal dark:bg-white/10 dark:text-cru-ink">
                    {donation.channel_name_snapshot}
                  </span>
                </div>

                <div className="text-sm font-medium text-cru-charcoal dark:text-cru-ink">
                  For: {donation.recipientName}
                  {donation.designation_type === "specific_person" &&
                    !donation.recipient_profile_id &&
                    donation.recipient_custom_name && (
                      <span className="ml-1.5 text-xs font-normal text-cru-muted dark:text-cru-ink-muted">
                        (manual name)
                      </span>
                    )}
                </div>

                <div className="text-xs text-cru-muted dark:text-cru-ink-muted">
                  From:{" "}
                  <span className="font-medium text-cru-charcoal dark:text-cru-ink">
                    {donation.is_anonymous
                      ? "Anonymous"
                      : donation.donor_name || "Unnamed"}
                  </span>
                  {donation.donor_email ? ` · ${donation.donor_email}` : ""}
                  {donation.donor_phone ? ` · ${donation.donor_phone}` : ""}
                  {donation.reference_number
                    ? ` · Ref: ${donation.reference_number}`
                    : ""}
                </div>

                {donation.message && (
                  <p className="mt-1 rounded-lg border border-neutral-900/[0.06] bg-cru-surface px-3 py-2 text-xs leading-relaxed text-cru-charcoal/85 dark:border-white/10 dark:bg-cru-night dark:text-cru-ink/85">
                    &ldquo;{donation.message}&rdquo;
                  </p>
                )}

                <div className="font-mono text-[11px] text-cru-muted dark:text-cru-ink-muted">
                  CRU-{donation.id.slice(0, 8).toUpperCase()} ·{" "}
                  {new Date(donation.created_at).toLocaleString("en-PH")}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 md:justify-end">
                {donation.receipt_storage_path && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      handleViewReceipt(donation.receipt_storage_path!)
                    }
                    className={cn(
                      "inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-neutral-900/15 bg-white px-3.5 text-xs font-medium text-cru-charcoal transition-colors hover:border-cru-gold disabled:opacity-60 dark:border-white/15 dark:bg-cru-night dark:text-cru-ink",
                      FOCUS_RING
                    )}
                  >
                    <FileText aria-hidden="true" className="size-3.5" />
                    <span>View Receipt</span>
                  </button>
                )}

                <select
                  aria-label={`Update status for donation CRU-${donation.id.slice(0, 8).toUpperCase()}`}
                  value={donation.status}
                  disabled={isPending}
                  onChange={(e) =>
                    runAction(() =>
                      updateDonationStatus(
                        donation.id,
                        e.target.value as DonationStatus
                      )
                    )
                  }
                  className={SELECT_CLASS}
                >
                  <option value="pending">Pending</option>
                  <option value="verified">Verified</option>
                  <option value="distributed">Distributed</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
