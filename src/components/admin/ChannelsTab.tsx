"use client";

import { useRef } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import {
  createGivingChannel,
  deleteGivingChannel,
  toggleGivingChannelActive,
} from "@/app/actions/admin";
import { cn } from "@/lib/utils";
import type { GivingChannel } from "@/types/database";
import {
  FOCUS_RING,
  INPUT_CLASS,
  SELECT_CLASS,
  useTabAction,
  type FeedbackState,
} from "./shared";

interface ChannelsTabProps {
  givingChannels: GivingChannel[];
  activeCount: number;
  onFeedback: (state: FeedbackState | null) => void;
}

export function ChannelsTab({
  givingChannels,
  activeCount,
  onFeedback,
}: ChannelsTabProps) {
  const { isPending, runAction } = useTabAction(onFeedback);
  const channelFormRef = useRef<HTMLFormElement | null>(null);

  return (
    <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1.2fr_1fr]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-cru-charcoal dark:text-cru-ink">
            Cru EV Channels
          </h2>
          <span className="font-mono text-xs tabular-nums text-cru-muted dark:text-cru-ink-muted">
            {activeCount} active · {givingChannels.length} total
          </span>
        </div>

        {givingChannels.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-900/15 bg-cru-surface p-8 text-center text-sm text-cru-muted dark:border-white/15 dark:bg-cru-night-surface dark:text-cru-ink-muted">
            No Cru Eastern Visayas channels added yet. Add a bank or e-wallet
            account using the form to publish it on /give.
          </div>
        ) : (
          <div className="divide-y divide-neutral-900/[0.06] rounded-2xl border border-neutral-900/[0.08] bg-white dark:divide-white/[0.08] dark:border-white/10 dark:bg-cru-night-surface">
            {givingChannels.map((ch) => (
              <div
                key={ch.id}
                className="flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div className="flex items-center gap-4">
                  {ch.qr_image_url ? (
                    <div className="shrink-0 rounded-lg border border-neutral-900/10 bg-white p-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ch.qr_image_url}
                        alt={`${ch.provider_name} QR`}
                        width={56}
                        height={56}
                        className="size-14 object-contain"
                      />
                    </div>
                  ) : (
                    <div className="grid size-14 shrink-0 place-items-center rounded-lg border border-dashed border-neutral-900/15 bg-cru-surface font-mono text-[10px] text-cru-muted dark:border-white/15 dark:bg-cru-night dark:text-cru-ink-muted">
                      No QR
                    </div>
                  )}

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-cru-charcoal dark:text-cru-ink">
                        {ch.provider_name}
                      </span>
                      <span className="rounded-md bg-neutral-900/[0.05] px-2 py-0.5 text-[11px] font-medium text-cru-muted dark:bg-white/10 dark:text-cru-ink-muted">
                        {ch.channel_type === "ewallet" ? "E-Wallet" : "Bank"}
                      </span>
                      <span
                        className={cn(
                          "rounded-md px-2 py-0.5 text-[11px] font-medium",
                          ch.is_active
                            ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                            : "bg-neutral-200 text-neutral-700 dark:bg-white/10 dark:text-cru-ink-muted"
                        )}
                      >
                        {ch.is_active ? "Active" : "Hidden"}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-cru-charcoal dark:text-cru-ink">
                      {ch.account_name}
                    </div>
                    <div className="font-mono text-xs text-cru-muted dark:text-cru-ink-muted">
                      {ch.account_number}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      runAction(() =>
                        toggleGivingChannelActive(ch.id, !ch.is_active)
                      )
                    }
                    className={cn(
                      "min-h-[44px] rounded-lg border border-neutral-900/15 bg-white px-4 text-xs font-medium text-cru-charcoal transition-colors hover:border-cru-gold disabled:opacity-60 dark:border-white/15 dark:bg-cru-night dark:text-cru-ink",
                      FOCUS_RING
                    )}
                  >
                    {ch.is_active ? "Hide" : "Activate"}
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    aria-label={`Remove ${ch.provider_name}`}
                    onClick={() => runAction(() => deleteGivingChannel(ch.id))}
                    className={cn(
                      "grid size-11 place-items-center rounded-lg border border-neutral-900/15 bg-white text-cru-muted transition-colors hover:border-red-300 hover:text-red-700 disabled:opacity-60 dark:border-white/15 dark:bg-cru-night dark:text-cru-ink-muted dark:hover:text-red-400",
                      FOCUS_RING
                    )}
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add New Cru EV Channel Form */}
      <div className="rounded-2xl border border-neutral-900/[0.08] bg-cru-surface p-6 dark:border-white/10 dark:bg-cru-night-surface">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-cru-charcoal dark:text-cru-ink">
          <Plus
            aria-hidden="true"
            className="size-4 text-cru-gold-text dark:text-cru-gold"
          />
          <span>Add Cru EV Channel</span>
        </h3>
        <form
          ref={channelFormRef}
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            runAction(
              () => createGivingChannel(fd),
              () => channelFormRef.current?.reset()
            );
          }}
          className="mt-4 space-y-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="channel-provider"
                className="mb-1 block text-xs font-medium text-cru-charcoal dark:text-cru-ink"
              >
                Provider Name
              </label>
              <input
                id="channel-provider"
                name="providerName"
                required
                placeholder="e.g., GCash, BPI, Maya"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="channel-type"
                className="mb-1 block text-xs font-medium text-cru-charcoal dark:text-cru-ink"
              >
                Type
              </label>
              <select
                id="channel-type"
                name="channelType"
                required
                className={cn(SELECT_CLASS, "w-full text-sm")}
              >
                <option value="ewallet">E-Wallet</option>
                <option value="bank">Bank Account</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="channel-account-name"
              className="mb-1 block text-xs font-medium text-cru-charcoal dark:text-cru-ink"
            >
              Account Name
            </label>
            <input
              id="channel-account-name"
              name="accountName"
              required
              placeholder="e.g., Cru Eastern Visayas"
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[2fr_1fr]">
            <div>
              <label
                htmlFor="channel-account-number"
                className="mb-1 block text-xs font-medium text-cru-charcoal dark:text-cru-ink"
              >
                Account / Mobile Number
              </label>
              <input
                id="channel-account-number"
                name="accountNumber"
                required
                placeholder="Account or mobile number"
                className={cn(INPUT_CLASS, "font-mono")}
              />
            </div>

            <div>
              <label
                htmlFor="channel-order"
                className="mb-1 block text-xs font-medium text-cru-charcoal dark:text-cru-ink"
              >
                Order
              </label>
              <input
                id="channel-order"
                name="displayOrder"
                type="number"
                defaultValue={0}
                className={cn(INPUT_CLASS, "font-mono")}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="channel-qr"
              className="mb-1 block text-xs font-medium text-cru-charcoal dark:text-cru-ink"
            >
              QR Code Image (optional, PNG/JPG/WebP)
            </label>
            <input
              id="channel-qr"
              name="qrFile"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className={cn(
                "block w-full rounded-lg text-xs text-cru-muted file:mr-3 file:min-h-[44px] file:cursor-pointer file:rounded-lg file:border file:border-neutral-900/15 file:bg-white file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-cru-charcoal hover:file:border-cru-gold dark:text-cru-ink-muted dark:file:border-white/15 dark:file:bg-cru-night dark:file:text-cru-ink",
                FOCUS_RING
              )}
            />
          </div>

          <div>
            <label
              htmlFor="channel-instructions"
              className="mb-1 block text-xs font-medium text-cru-charcoal dark:text-cru-ink"
            >
              Transfer Note (optional)
            </label>
            <textarea
              id="channel-instructions"
              name="instructions"
              rows={2}
              placeholder="e.g., Include Cru VSU in the transfer note if your bank app allows it."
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
            <span>
              {isPending ? "Saving channel..." : "Save Cru EV Channel"}
            </span>
          </button>
        </form>
      </div>
    </section>
  );
}
