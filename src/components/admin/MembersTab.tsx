"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  History,
  Loader2,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { setMemberRole } from "@/app/actions/admin";
import { requiresAdminConfirmation } from "@/lib/admin/roles";
import { cn } from "@/lib/utils";
import type {
  AdminMemberAccount,
  ManageableRole,
  UserRole,
} from "@/types/database";
import {
  FOCUS_RING,
  INPUT_CLASS,
  SELECT_CLASS,
  useTabAction,
  type EnrichedRoleAuditLog,
  type FeedbackState,
} from "./shared";

interface MembersTabProps {
  members: AdminMemberAccount[];
  roleAuditLogs: EnrichedRoleAuditLog[];
  currentAdminProfileId: string;
  onFeedback: (state: FeedbackState | null) => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  discipler: "Discipler",
  disciple: "Disciple",
  seeker: "Seeker",
};

function getRoleBadgeClass(role: UserRole): string {
  switch (role) {
    case "admin":
      return "bg-cru-gold-soft text-cru-gold-text dark:bg-cru-gold/15 dark:text-cru-gold";
    case "discipler":
      return "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300";
    default:
      return "bg-neutral-900/[0.05] text-cru-muted dark:bg-white/10 dark:text-cru-ink-muted";
  }
}

function toInitialManageableRole(role: UserRole): ManageableRole {
  if (role === "admin" || role === "discipler") return role;
  return "disciple";
}

export function MembersTab({
  members,
  roleAuditLogs,
  currentAdminProfileId,
  onFeedback,
}: MembersTabProps) {
  const { isPending, runAction } = useTabAction(onFeedback);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | ManageableRole>("all");
  const [draftRoles, setDraftRoles] = useState<Record<string, ManageableRole>>(
    {}
  );
  const [confirmTarget, setConfirmTarget] = useState<{
    member: AdminMemberAccount;
    nextRole: ManageableRole;
  } | null>(null);

  useEffect(() => {
    if (!confirmTarget) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isPending) {
        setConfirmTarget(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmTarget, isPending]);

  const adminCount = useMemo(
    () => members.filter((m) => m.role === "admin").length,
    [members]
  );

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((member) => {
      if (roleFilter !== "all" && member.role !== roleFilter) {
        return false;
      }
      if (!q) return true;
      return (
        member.full_name.toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q) ||
        (member.college_program ?? "").toLowerCase().includes(q)
      );
    });
  }, [members, roleFilter, searchQuery]);

  const commitRoleChange = (
    member: AdminMemberAccount,
    nextRole: ManageableRole
  ) => {
    runAction(
      () => setMemberRole(member.id, nextRole),
      () => {
        setConfirmTarget(null);
        setDraftRoles((prev) => {
          const copy = { ...prev };
          delete copy[member.id];
          return copy;
        });
      }
    );
  };

  const handleRequestRoleUpdate = (member: AdminMemberAccount) => {
    const nextRole = draftRoles[member.id] ?? toInitialManageableRole(member.role);
    if (nextRole === member.role) return;

    if (requiresAdminConfirmation(member.role, nextRole)) {
      setConfirmTarget({ member, nextRole });
      return;
    }

    commitRoleChange(member, nextRole);
  };

  return (
    <section className="space-y-6">
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-cru-charcoal dark:text-cru-ink">
              Members &amp; Roles
            </h2>
            <p className="mt-0.5 text-xs text-cru-muted dark:text-cru-ink-muted">
              Manage roles for signed-in member accounts. Verify each
              member&apos;s email before granting admin access.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-cru-muted dark:text-cru-ink-muted">
            {adminCount} {adminCount === 1 ? "admin" : "admins"} ·{" "}
            {members.length} accounts
          </span>
        </div>

        {/* Search & Role Filter */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-cru-muted dark:text-cru-ink-muted"
            />
            <input
              type="text"
              aria-label="Search member by name, email, or program"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, or degree program..."
              className={cn(INPUT_CLASS, "pl-10")}
            />
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="filter-member-role"
              className="text-xs font-medium text-cru-muted dark:text-cru-ink-muted"
            >
              Role
            </label>
            <select
              id="filter-member-role"
              value={roleFilter}
              onChange={(e) =>
                setRoleFilter(e.target.value as "all" | ManageableRole)
              }
              className={SELECT_CLASS}
            >
              <option value="all">All Roles ({members.length})</option>
              <option value="admin">Admins ({adminCount})</option>
              <option value="discipler">Disciplers</option>
              <option value="disciple">Disciples</option>
            </select>
          </div>
        </div>

        {filteredMembers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-900/15 bg-cru-surface p-8 text-center text-sm text-cru-muted dark:border-white/15 dark:bg-cru-night-surface dark:text-cru-ink-muted">
            {members.length === 0
              ? "No signed-in member accounts found. Apply migration 0007 in Supabase if accounts have not loaded yet."
              : "No member accounts match your search or filter."}
          </div>
        ) : (
          <div className="divide-y divide-neutral-900/[0.06] rounded-2xl border border-neutral-900/[0.08] bg-white dark:divide-white/[0.08] dark:border-white/10 dark:bg-cru-night-surface">
            {filteredMembers.map((member) => {
              const isSelf = member.id === currentAdminProfileId;
              const selectedRole =
                draftRoles[member.id] ?? toInitialManageableRole(member.role);
              const hasChanged = selectedRole !== member.role;

              return (
                <div
                  key={member.id}
                  className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
                >
                  <div className="min-w-0 max-w-xl space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-cru-charcoal dark:text-cru-ink">
                        {member.full_name}
                      </h3>
                      <span
                        className={cn(
                          "rounded-md px-2 py-0.5 text-[11px] font-medium",
                          getRoleBadgeClass(member.role)
                        )}
                      >
                        {ROLE_LABELS[member.role] ?? member.role}
                      </span>
                      {isSelf && (
                        <span className="rounded-md bg-neutral-900/[0.06] px-2 py-0.5 font-mono text-[10px] font-medium text-cru-muted dark:bg-white/10 dark:text-cru-ink-muted">
                          You
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-xs text-cru-muted dark:text-cru-ink-muted">
                      {member.email}
                    </p>
                    {member.college_program && (
                      <p className="text-xs text-cru-muted dark:text-cru-ink-muted">
                        {member.college_program}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Select role for ${member.full_name}`}
                      value={selectedRole}
                      disabled={isPending || isSelf}
                      onChange={(e) =>
                        setDraftRoles((prev) => ({
                          ...prev,
                          [member.id]: e.target.value as ManageableRole,
                        }))
                      }
                      className={SELECT_CLASS}
                    >
                      <option value="disciple">Disciple</option>
                      <option value="discipler">Discipler</option>
                      <option value="admin">Admin</option>
                    </select>

                    <button
                      type="button"
                      disabled={isPending || isSelf || !hasChanged}
                      onClick={() => handleRequestRoleUpdate(member)}
                      className={cn(
                        "inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-cru-gold px-4 text-xs font-semibold text-cru-charcoal transition-colors hover:bg-cru-gold-hover disabled:opacity-50",
                        FOCUS_RING
                      )}
                    >
                      <span>Update Role</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Role Changes Audit Trail */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <History
            aria-hidden="true"
            className="size-4 text-cru-muted dark:text-cru-ink-muted"
          />
          <h3 className="text-sm font-semibold text-cru-charcoal dark:text-cru-ink">
            Recent Role Changes
          </h3>
        </div>

        {roleAuditLogs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-900/15 bg-cru-surface p-5 text-xs text-cru-muted dark:border-white/15 dark:bg-cru-night-surface dark:text-cru-ink-muted">
            No role changes recorded yet. Promotions and demotions made here
            will appear in this log.
          </div>
        ) : (
          <div className="divide-y divide-neutral-900/[0.06] rounded-2xl border border-neutral-900/[0.08] bg-white dark:divide-white/[0.08] dark:border-white/10 dark:bg-cru-night-surface">
            {roleAuditLogs.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs"
              >
                <p className="text-cru-charcoal dark:text-cru-ink">
                  <span className="font-semibold">{entry.actorName}</span>{" "}
                  changed{" "}
                  <span className="font-semibold">{entry.targetName}</span> from{" "}
                  <span className="font-mono">{entry.old_role}</span> to{" "}
                  <span className="font-mono font-semibold">
                    {entry.new_role}
                  </span>
                </p>
                <span className="font-mono text-[11px] text-cru-muted dark:text-cru-ink-muted">
                  {new Date(entry.created_at).toLocaleString("en-PH")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirmation Modal for Admin Promotions & Demotions */}
      {confirmTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-role-change-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => {
            if (!isPending) setConfirmTarget(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-[24px] border border-neutral-900/10 bg-white p-6 shadow-xl dark:border-white/10 dark:bg-cru-night-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cru-gold-soft text-cru-gold-text dark:bg-cru-gold/15 dark:text-cru-gold">
                  {confirmTarget.nextRole === "admin" ? (
                    <ShieldCheck aria-hidden="true" className="size-5" />
                  ) : (
                    <AlertTriangle aria-hidden="true" className="size-5" />
                  )}
                </span>
                <div>
                  <h3
                    id="confirm-role-change-title"
                    className="text-base font-semibold text-cru-charcoal dark:text-cru-ink"
                  >
                    {confirmTarget.nextRole === "admin"
                      ? "Grant Admin Access?"
                      : "Revoke Admin Access?"}
                  </h3>
                  <p className="text-xs text-cru-muted dark:text-cru-ink-muted">
                    This action will be recorded in the role audit log.
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close confirmation dialog"
                disabled={isPending}
                onClick={() => setConfirmTarget(null)}
                className={cn(
                  "grid size-9 place-items-center rounded-full text-cru-muted transition-colors hover:bg-neutral-900/5 hover:text-cru-charcoal dark:text-cru-ink-muted dark:hover:bg-white/10 dark:hover:text-cru-ink",
                  FOCUS_RING
                )}
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2 rounded-xl border border-neutral-900/[0.08] bg-cru-surface p-4 text-xs dark:border-white/10 dark:bg-cru-night">
              <div className="font-semibold text-cru-charcoal dark:text-cru-ink">
                {confirmTarget.member.full_name}
              </div>
              <div className="font-mono text-cru-muted dark:text-cru-ink-muted">
                {confirmTarget.member.email}
              </div>
              <div className="pt-1 font-mono text-cru-charcoal dark:text-cru-ink">
                {ROLE_LABELS[confirmTarget.member.role]} &rarr;{" "}
                <strong>{ROLE_LABELS[confirmTarget.nextRole]}</strong>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-cru-muted dark:text-cru-ink-muted">
              {confirmTarget.nextRole === "admin"
                ? "Admins can view donor receipts, student inquiries, manage Cru EV giving channels, pair disciples, and update member roles."
                : "This member will lose access to the Admin Console immediately on their next request."}
            </p>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setConfirmTarget(null)}
                className={cn(
                  "min-h-[44px] rounded-lg border border-neutral-900/15 bg-white px-4 text-xs font-medium text-cru-charcoal transition-colors hover:border-cru-gold disabled:opacity-60 dark:border-white/15 dark:bg-cru-night dark:text-cru-ink",
                  FOCUS_RING
                )}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  commitRoleChange(confirmTarget.member, confirmTarget.nextRole)
                }
                className={cn(
                  "inline-flex min-h-[44px] items-center gap-2 rounded-full bg-cru-gold px-5 text-xs font-semibold text-cru-charcoal transition-colors hover:bg-cru-gold-hover disabled:opacity-60",
                  FOCUS_RING
                )}
              >
                {isPending && (
                  <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
                )}
                <span>
                  {confirmTarget.nextRole === "admin"
                    ? "Confirm Admin Promotion"
                    : "Confirm Role Change"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
