"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  Check,
  Copy,
  Download,
  Maximize2,
  Smartphone,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { GivingChannel } from "@/types/database";

interface GivingChannelsPanelProps {
  channels: GivingChannel[];
  activeChannel: GivingChannel | null;
  onSelectChannel: (channel: GivingChannel) => void;
  onError: (message: string) => void;
}

/**
 * Displays active Cru Eastern Visayas bank & e-wallet accounts, copy-to-clipboard,
 * and an enlargeable QR modal.
 */
export function GivingChannelsPanel({
  channels,
  activeChannel,
  onSelectChannel,
  onError,
}: GivingChannelsPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [qrModalChannel, setQrModalChannel] = useState<GivingChannel | null>(
    null
  );

  useEffect(() => {
    if (!qrModalChannel) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setQrModalChannel(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [qrModalChannel]);

  const handleCopyAccount = async (channel: GivingChannel) => {
    try {
      await navigator.clipboard.writeText(channel.account_number);
      setCopiedId(channel.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === channel.id ? null : prev));
      }, 2200);
    } catch {
      onError(
        "Could not copy to clipboard automatically. Please select and copy the account number."
      );
    }
  };

  return (
    <>
      <section
        aria-labelledby="cru-ev-channels-heading"
        className="rounded-[24px] border border-neutral-900/[0.08] bg-cru-surface p-6 dark:border-white/10 dark:bg-cru-night-surface lg:sticky lg:top-28"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-widest text-cru-gold-text dark:text-cru-gold">
            01 · Send to Cru Eastern Visayas
          </span>
        </div>
        <h2
          id="cru-ev-channels-heading"
          className="mt-1.5 text-lg font-semibold text-cru-charcoal dark:text-cru-ink"
        >
          Centralized Bank &amp; QR Details
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-cru-muted dark:text-cru-ink-muted">
          Transfer directly using any active Cru EV channel below, then log your
          transfer in the form.
        </p>

        {channels.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-neutral-900/15 bg-white p-6 text-center dark:border-white/15 dark:bg-cru-night">
            <Building2
              aria-hidden="true"
              className="mx-auto size-6 text-cru-muted dark:text-cru-ink-muted"
            />
            <p className="mt-3 text-sm font-medium text-cru-charcoal dark:text-cru-ink">
              Cru EV payment channels have not been published yet.
            </p>
            <p className="mt-1 text-xs leading-relaxed text-cru-muted dark:text-cru-ink-muted">
              An administrator can add Cru Eastern Visayas bank accounts and QR
              codes in the Admin Console. You can still record an offline
              transfer on the right.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {/* Channel Selector Tabs */}
            <div
              role="tablist"
              aria-label="Cru EV payment channels"
              className="flex flex-wrap gap-1.5 rounded-2xl bg-neutral-900/[0.04] p-1.5 dark:bg-white/[0.06]"
            >
              {channels.map((channel) => {
                const isSelected = activeChannel?.id === channel.id;
                const Icon =
                  channel.channel_type === "ewallet" ? Smartphone : Building2;
                return (
                  <button
                    key={channel.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => onSelectChannel(channel)}
                    className={cn(
                      "inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cru-gold",
                      isSelected
                        ? "bg-white text-cru-charcoal shadow-xs dark:bg-cru-night dark:text-cru-ink"
                        : "text-cru-muted hover:text-cru-charcoal dark:text-cru-ink-muted dark:hover:text-cru-ink"
                    )}
                  >
                    <Icon
                      aria-hidden="true"
                      className={cn(
                        "size-3.5 shrink-0",
                        isSelected
                          ? "text-cru-gold-text dark:text-cru-gold"
                          : "text-current"
                      )}
                    />
                    <span>{channel.provider_name}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Channel Details Card */}
            {activeChannel && (
              <div className="space-y-4 rounded-2xl border border-neutral-900/[0.08] bg-white p-5 dark:border-white/10 dark:bg-cru-night">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-cru-muted dark:text-cru-ink-muted">
                      {activeChannel.channel_type === "ewallet"
                        ? "E-Wallet"
                        : "Bank Transfer"}
                    </span>
                    <h3 className="text-base font-semibold text-cru-charcoal dark:text-cru-ink">
                      {activeChannel.provider_name}
                    </h3>
                  </div>
                </div>

                <dl className="space-y-3 text-sm">
                  <div>
                    <dt className="text-xs text-cru-muted dark:text-cru-ink-muted">
                      Account Name
                    </dt>
                    <dd className="mt-0.5 font-medium text-cru-charcoal dark:text-cru-ink">
                      {activeChannel.account_name}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs text-cru-muted dark:text-cru-ink-muted">
                      Account / Mobile Number
                    </dt>
                    <dd className="mt-1 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-900/[0.08] bg-cru-surface px-3.5 py-2.5 dark:border-white/10 dark:bg-cru-night-surface">
                      <span className="font-mono text-sm font-medium tracking-wide text-cru-charcoal dark:text-cru-ink">
                        {activeChannel.account_number}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyAccount(activeChannel)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-neutral-900/10 bg-white px-2.5 py-1 text-xs font-medium text-cru-charcoal transition-colors hover:border-cru-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cru-gold dark:border-white/15 dark:bg-cru-night dark:text-cru-ink"
                      >
                        {copiedId === activeChannel.id ? (
                          <>
                            <Check
                              aria-hidden="true"
                              className="size-3.5 text-emerald-600 dark:text-emerald-400"
                            />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy aria-hidden="true" className="size-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </dd>
                  </div>
                </dl>

                {activeChannel.qr_image_url && (
                  <div className="border-t border-neutral-900/[0.06] pt-4 dark:border-white/10">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-medium text-cru-charcoal dark:text-cru-ink">
                        Scan QR Code
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setQrModalChannel(activeChannel)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-cru-muted transition-colors hover:text-cru-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cru-gold dark:text-cru-ink-muted dark:hover:text-cru-ink"
                        >
                          <Maximize2 aria-hidden="true" className="size-3.5" />
                          <span>Enlarge</span>
                        </button>
                        <a
                          href={activeChannel.qr_image_url}
                          download={`${activeChannel.provider_name.toLowerCase()}-qr.png`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-cru-muted transition-colors hover:text-cru-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cru-gold dark:text-cru-ink-muted dark:hover:text-cru-ink"
                        >
                          <Download aria-hidden="true" className="size-3.5" />
                          <span>Save</span>
                        </a>
                      </div>
                    </div>

                    {/* Always keep a pure white frame around QR codes so scanners work in dark mode */}
                    <div className="mx-auto w-fit rounded-2xl border border-neutral-900/[0.08] bg-white p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={activeChannel.qr_image_url}
                        alt={`${activeChannel.provider_name} QR code for ${activeChannel.account_name}`}
                        width={220}
                        height={220}
                        className="size-[220px] object-contain"
                      />
                    </div>
                  </div>
                )}

                {activeChannel.instructions && (
                  <p className="rounded-xl bg-cru-gold-soft/60 px-3.5 py-2.5 text-xs leading-relaxed text-cru-charcoal dark:bg-cru-gold/10 dark:text-cru-ink">
                    {activeChannel.instructions}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* QR Enlarge Modal */}
      {qrModalChannel && qrModalChannel.qr_image_url && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${qrModalChannel.provider_name} QR code`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setQrModalChannel(null)}
        >
          <div
            className="w-full max-w-sm rounded-[24px] border border-neutral-900/10 bg-white p-6 shadow-xl dark:border-white/10 dark:bg-cru-night-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-cru-muted dark:text-cru-ink-muted">
                  Cru Eastern Visayas
                </div>
                <h3 className="text-base font-semibold text-cru-charcoal dark:text-cru-ink">
                  {qrModalChannel.provider_name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close QR modal"
                onClick={() => setQrModalChannel(null)}
                className="grid size-10 place-items-center rounded-full text-cru-muted transition-colors hover:bg-neutral-900/5 hover:text-cru-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cru-gold dark:text-cru-ink-muted dark:hover:bg-white/10 dark:hover:text-cru-ink"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-neutral-900/[0.08] bg-white p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrModalChannel.qr_image_url}
                alt={`${qrModalChannel.provider_name} QR code`}
                width={320}
                height={320}
                className="mx-auto size-[280px] object-contain"
              />
            </div>

            <div className="mt-4 text-center text-xs text-cru-muted dark:text-cru-ink-muted">
              <div className="font-medium text-cru-charcoal dark:text-cru-ink">
                {qrModalChannel.account_name}
              </div>
              <div className="mt-0.5 font-mono">
                {qrModalChannel.account_number}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
