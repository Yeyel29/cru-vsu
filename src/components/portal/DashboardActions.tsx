"use client";

import { useState, useTransition } from "react";
import {
  AlertCircle,
  HeartHandshake,
  Sparkles,
  CheckCircle2,
  Clock,
  Loader2,
  Edit3,
} from "lucide-react";
import {
  applyAsDiscipler,
  requestDiscipler,
  updateMyProfile,
} from "@/app/actions/portal";
import type {
  DisciplerApplication,
  MentorshipRequest,
  Profile,
} from "@/types/database";

interface DashboardActionsProps {
  profile: Profile;
  pendingMentorship: MentorshipRequest | null;
  pendingApplication: DisciplerApplication | null;
}

/**
 * Interactive member portal cards: profile editor, Request a Discipler,
 * and Apply to Become a Discipler.
 */
export function DashboardActions({
  profile,
  pendingMentorship,
  pendingApplication,
}: DashboardActionsProps) {
  const [isPending, startTransition] = useTransition();
  const [editingProfile, setEditingProfile] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const runAction = (
    event: React.FormEvent<HTMLFormElement>,
    action: (formData: FormData) => Promise<{ success: boolean; message: string }>,
    onSuccess?: () => void
  ) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setFeedback(null);
    startTransition(async () => {
      try {
        const res = await action(formData);
        setFeedback({
          type: res.success ? "success" : "error",
          message: res.message,
        });
        if (res.success) {
          onSuccess?.();
        }
      } catch {
        setFeedback({
          type: "error",
          message: "Network error. Please try again.",
        });
      }
    });
  };

  const handleProfileSave = (event: React.FormEvent<HTMLFormElement>) =>
    runAction(event, updateMyProfile, () => setEditingProfile(false));

  const handleMentorshipRequest = (event: React.FormEvent<HTMLFormElement>) =>
    runAction(event, requestDiscipler);

  const handleDisciplerApply = (event: React.FormEvent<HTMLFormElement>) =>
    runAction(event, applyAsDiscipler);

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          aria-live="polite"
          className={
            feedback.type === "error"
              ? "flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-300"
              : "flex items-center gap-2.5 rounded-2xl border border-cru-gold/50 bg-cru-gold-soft/70 px-4 py-3 text-xs font-medium text-cru-charcoal dark:bg-cru-gold/15 dark:text-cru-ink"
          }
        >
          {feedback.type === "error" ? (
            <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
          ) : (
            <CheckCircle2
              aria-hidden="true"
              className="size-4 shrink-0 text-cru-gold-hover dark:text-cru-gold"
            />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Profile Editor Card */}
      <div className="rounded-[24px] border border-neutral-900/[0.07] bg-cru-surface p-7 dark:border-white/10 dark:bg-cru-night-surface">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-cru-charcoal dark:text-cru-ink">
              My Faith &amp; Campus Profile
            </h2>
            <p className="mt-1 text-xs text-cru-muted dark:text-cru-ink-muted">
              Displayed when anyone clicks your node on the Cru-VSU Family Tree.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditingProfile((prev) => !prev)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-neutral-900/[0.08] bg-white px-4 text-xs font-medium text-cru-charcoal transition-colors hover:border-cru-gold dark:border-white/10 dark:bg-cru-night dark:text-cru-ink"
          >
            <Edit3 className="size-3.5" />
            <span>{editingProfile ? "Cancel" : "Edit Profile"}</span>
          </button>
        </div>

        {editingProfile ? (
          <form onSubmit={handleProfileSave} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-cru-charcoal dark:text-cru-ink">
                  Full Name
                </label>
                <input
                  name="fullName"
                  defaultValue={profile.full_name}
                  required
                  className="h-10 w-full rounded-xl border border-neutral-900/10 bg-white px-3.5 text-sm text-cru-charcoal focus:border-cru-gold focus:outline-none dark:border-white/10 dark:bg-cru-night dark:text-cru-ink"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-cru-charcoal dark:text-cru-ink">
                  College / Program &amp; Year
                </label>
                <input
                  name="collegeProgram"
                  defaultValue={profile.college_program ?? ""}
                  placeholder="e.g., BS Agriculture, 2nd Year"
                  className="h-10 w-full rounded-xl border border-neutral-900/10 bg-white px-3.5 text-sm text-cru-charcoal focus:border-cru-gold focus:outline-none dark:border-white/10 dark:bg-cru-night dark:text-cru-ink"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-cru-charcoal dark:text-cru-ink">
                Favorite Bible Verse
              </label>
              <input
                name="favoriteVerse"
                defaultValue={profile.favorite_verse ?? ""}
                placeholder="e.g., 2 Timothy 2:2"
                className="h-10 w-full rounded-xl border border-neutral-900/10 bg-white px-3.5 text-sm text-cru-charcoal focus:border-cru-gold focus:outline-none dark:border-white/10 dark:bg-cru-night dark:text-cru-ink"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-cru-charcoal dark:text-cru-ink">
                Testimony / Faith Story
              </label>
              <textarea
                name="testimony"
                rows={3}
                defaultValue={profile.testimony ?? ""}
                placeholder="Share a brief testimony or what God is teaching you..."
                className="w-full rounded-xl border border-neutral-900/10 bg-white p-3.5 text-sm text-cru-charcoal focus:border-cru-gold focus:outline-none dark:border-white/10 dark:bg-cru-night dark:text-cru-ink"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-cru-gold px-5 text-xs font-semibold text-cru-charcoal hover:bg-cru-gold-hover disabled:opacity-60"
            >
              {isPending && <Loader2 className="size-3.5 animate-spin" />}
              <span>Save Changes</span>
            </button>
          </form>
        ) : (
          <div className="mt-5 grid gap-4 border-t border-neutral-900/[0.06] pt-5 dark:border-white/[0.08] sm:grid-cols-2">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-cru-muted dark:text-cru-ink-muted">
                College Program
              </div>
              <div className="mt-1 text-sm font-medium text-cru-charcoal dark:text-cru-ink">
                {profile.college_program || "Not set yet"}
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-cru-muted dark:text-cru-ink-muted">
                Life Verse
              </div>
              <div className="mt-1 text-sm font-medium text-cru-charcoal dark:text-cru-ink">
                {profile.favorite_verse || "Not set yet"}
              </div>
            </div>
            <div className="sm:col-span-2">
              <div className="font-mono text-[10px] uppercase tracking-wider text-cru-muted dark:text-cru-ink-muted">
                Testimony
              </div>
              <div className="mt-1 text-sm text-cru-charcoal/85 dark:text-cru-ink/85">
                {profile.testimony ||
                  "Click Edit Profile to share your story with the Cru VSU family."}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Row: Request a Discipler & Apply as Discipler */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Card 1: Ask for a Discipler (when not yet paired) */}
        {!profile.discipler_id && (
          <div className="rounded-[24px] border border-neutral-900/[0.07] bg-cru-surface p-7 dark:border-white/10 dark:bg-cru-night-surface">
            <div className="mb-3 grid size-10 place-items-center rounded-full bg-cru-gold-soft text-cru-gold-hover dark:bg-cru-gold/15 dark:text-cru-gold">
              <HeartHandshake className="size-5" />
            </div>
            <h3 className="text-lg font-semibold text-cru-charcoal dark:text-cru-ink">
              Request a Discipler
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-cru-muted dark:text-cru-ink-muted">
              New to Cru or don&apos;t have a spiritual mom/dad yet? Request to
              be paired with an active discipler on campus.
            </p>

            {pendingMentorship ? (
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-cru-gold/40 bg-white px-4 py-2 text-xs font-medium text-amber-800 dark:bg-cru-night dark:text-cru-gold">
                <Clock className="size-3.5 text-cru-gold-hover dark:text-cru-gold" />
                <span>Mentorship Request Pending Review</span>
              </div>
            ) : (
              <form onSubmit={handleMentorshipRequest} className="mt-4 space-y-3">
                <textarea
                  name="preferredNotes"
                  rows={2}
                  placeholder="Optional: preferred schedule, dorm, or college..."
                  className="w-full rounded-xl border border-neutral-900/10 bg-white p-3 text-xs text-cru-charcoal focus:border-cru-gold focus:outline-none dark:border-white/10 dark:bg-cru-night dark:text-cru-ink"
                />
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-cru-gold px-5 text-xs font-semibold text-cru-charcoal hover:bg-cru-gold-hover disabled:opacity-60"
                >
                  {isPending && <Loader2 className="size-3.5 animate-spin" />}
                  <span>Ask for a Discipler</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* Card 2: Become a Discipler (for disciples ready to multiply) */}
        {(profile.role === "disciple" || profile.role === "seeker") && (
          <div className="rounded-[24px] border border-neutral-900/[0.07] bg-cru-surface p-7 dark:border-white/10 dark:bg-cru-night-surface">
            <div className="mb-3 grid size-10 place-items-center rounded-full bg-cru-gold-soft text-cru-gold-hover dark:bg-cru-gold/15 dark:text-cru-gold">
              <Sparkles className="size-5" />
            </div>
            <h3 className="text-lg font-semibold text-cru-charcoal dark:text-cru-ink">
              Become a Discipler
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-cru-muted dark:text-cru-ink-muted">
              Ready to step up as a spiritual mom or dad and build your own
              discipleship family tree? Submit a request for leadership
              confirmation.
            </p>

            {pendingApplication ? (
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-cru-gold/40 bg-white px-4 py-2 text-xs font-medium text-amber-800 dark:bg-cru-night dark:text-cru-gold">
                <Clock className="size-3.5 text-cru-gold-hover dark:text-cru-gold" />
                <span>Discipler Confirmation Pending</span>
              </div>
            ) : (
              <form onSubmit={handleDisciplerApply} className="mt-4 space-y-3">
                <textarea
                  name="notes"
                  rows={2}
                  placeholder="Share why you feel ready to disciple others..."
                  className="w-full rounded-xl border border-neutral-900/10 bg-white p-3 text-xs text-cru-charcoal focus:border-cru-gold focus:outline-none dark:border-white/10 dark:bg-cru-night dark:text-cru-ink"
                />
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-neutral-900/10 bg-white px-5 text-xs font-semibold text-cru-charcoal transition-colors hover:border-cru-gold hover:bg-cru-gold-soft disabled:opacity-60 dark:border-white/10 dark:bg-cru-night dark:text-cru-ink dark:hover:bg-cru-gold/15"
                >
                  {isPending && <Loader2 className="size-3.5 animate-spin" />}
                  <span>Apply to Become a Discipler</span>
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
