"use client";

import { Fragment, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  HeartHandshake,
  Inbox,
  Landmark,
  Layers,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  AdminMemberAccount,
  GivingChannel,
  JoinInquiry,
  MinistryProject,
  Profile,
} from "@/types/database";
import { ApplicationsTab } from "./ApplicationsTab";
import { ChannelsTab } from "./ChannelsTab";
import { DonationsTab } from "./DonationsTab";
import { InquiriesTab } from "./InquiriesTab";
import { MembersTab } from "./MembersTab";
import { MentorshipTab } from "./MentorshipTab";
import { ProjectsTab } from "./ProjectsTab";
import {
  FOCUS_RING,
  type EnrichedApplication,
  type EnrichedDonation,
  type EnrichedMentorship,
  type EnrichedRoleAuditLog,
  type FeedbackState,
} from "./shared";

export type {
  EnrichedApplication,
  EnrichedDonation,
  EnrichedMentorship,
  EnrichedRoleAuditLog,
};

interface AdminConsoleClientProps {
  applications: EnrichedApplication[];
  mentorships: EnrichedMentorship[];
  inquiries: JoinInquiry[];
  projects: MinistryProject[];
  disciplers: Profile[];
  donations: EnrichedDonation[];
  givingChannels: GivingChannel[];
  members: AdminMemberAccount[];
  roleAuditLogs: EnrichedRoleAuditLog[];
  currentAdminProfileId: string;
  queueTotals?: {
    applications: number;
    mentorships: number;
    inquiries: number;
    donations: number;
  };
}

type TabKey =
  | "applications"
  | "mentorship"
  | "inquiries"
  | "members"
  | "donations"
  | "channels"
  | "projects";

export function AdminConsoleClient({
  applications,
  mentorships,
  inquiries,
  projects,
  disciplers,
  donations,
  givingChannels,
  members,
  roleAuditLogs,
  currentAdminProfileId,
  queueTotals,
}: AdminConsoleClientProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("applications");
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const pendingAppsCount = applications.filter(
    (a) => a.status === "pending"
  ).length;
  const pendingMentorshipCount = mentorships.filter(
    (m) => m.status === "pending"
  ).length;
  const pendingInquiriesCount = inquiries.filter(
    (i) => i.status === "pending"
  ).length;
  const pendingDonationsCount = donations.filter(
    (d) => d.status === "pending"
  ).length;
  const activeChannelsCount = givingChannels.filter((c) => c.is_active).length;
  const adminMembersCount = members.filter((m) => m.role === "admin").length;

  const navGroups: Array<{
    groupLabel: string;
    items: Array<{
      key: TabKey;
      label: string;
      count: number;
      icon: typeof UserCheck;
    }>;
  }> = [
    {
      groupLabel: "People & Triage",
      items: [
        {
          key: "applications",
          label: "Discipler Approvals",
          count: pendingAppsCount,
          icon: UserCheck,
        },
        {
          key: "mentorship",
          label: "Mentorship Pairing",
          count: pendingMentorshipCount,
          icon: Users,
        },
        {
          key: "inquiries",
          label: "Join Cru Inquiries",
          count: pendingInquiriesCount,
          icon: Inbox,
        },
        {
          key: "members",
          label: "Members & Roles",
          count: adminMembersCount,
          icon: ShieldCheck,
        },
      ],
    },
    {
      groupLabel: "Ministry & Stewardship",
      items: [
        {
          key: "donations",
          label: "Donations",
          count: pendingDonationsCount,
          icon: HeartHandshake,
        },
        {
          key: "channels",
          label: "Cru EV Channels",
          count: activeChannelsCount,
          icon: Landmark,
        },
        {
          key: "projects",
          label: "Ministry Projects",
          count: projects.length,
          icon: Layers,
        },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          aria-live="polite"
          className={cn(
            "flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium",
            feedback.type === "error"
              ? "border-red-500/30 bg-red-500/[0.06] text-red-800 dark:bg-red-500/10 dark:text-red-300"
              : "border-emerald-500/30 bg-emerald-500/[0.06] text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300"
          )}
        >
          {feedback.type === "error" ? (
            <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
          ) : (
            <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[232px_minmax(0,1fr)]">
        {/* Left Navigation Rail (Desktop sticky sidebar; horizontal scrollable strip on mobile) */}
        <aside className="lg:sticky lg:top-28">
          <div
            role="tablist"
            aria-label="Admin console sections"
            className="flex gap-1 overflow-x-auto border-b border-neutral-900/[0.08] pb-2 dark:border-white/10 lg:flex-col lg:overflow-visible lg:border-b-0 lg:pb-0"
          >
            {navGroups.map((group, groupIndex) => (
              <Fragment key={group.groupLabel}>
                <div
                  className={cn(
                    "hidden px-3 text-[11px] font-medium text-cru-muted dark:text-cru-ink-muted lg:block",
                    groupIndex === 0 ? "pb-1.5" : "pt-5 pb-1.5"
                  )}
                >
                  {group.groupLabel}
                </div>
                {group.items.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      id={`admin-tab-${tab.key}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls={`admin-panel-${tab.key}`}
                      onClick={() => setActiveTab(tab.key)}
                      className={cn(
                        "inline-flex min-h-[44px] shrink-0 items-center justify-between gap-2.5 whitespace-nowrap rounded-t-lg border-b-2 px-3 py-2 text-xs transition-colors lg:w-full lg:rounded-none lg:rounded-r-lg lg:border-b-0 lg:border-l-2",
                        FOCUS_RING,
                        active
                          ? "border-cru-gold bg-cru-surface font-semibold text-cru-charcoal dark:bg-cru-night-surface dark:text-cru-ink"
                          : "border-transparent font-medium text-cru-muted hover:bg-cru-surface/70 hover:text-cru-charcoal dark:text-cru-ink-muted dark:hover:bg-cru-night-surface/60 dark:hover:text-cru-ink"
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon
                          aria-hidden="true"
                          className={cn(
                            "size-4 shrink-0",
                            active
                              ? "text-cru-gold-text dark:text-cru-gold"
                              : "text-current"
                          )}
                        />
                        <span>{tab.label}</span>
                      </span>
                      <span
                        className={cn(
                          "font-mono text-[11px] tabular-nums",
                          active
                            ? "text-cru-gold-text dark:text-cru-gold"
                            : "text-cru-muted dark:text-cru-ink-muted"
                        )}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </Fragment>
            ))}
          </div>
        </aside>

        {/* Main Active Queue Panel */}
        <div
          id={`admin-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`admin-tab-${activeTab}`}
          className="min-w-0 space-y-5"
        >
          {activeTab === "applications" && (
            <ApplicationsTab
              applications={applications}
              pendingCount={pendingAppsCount}
              totalCount={queueTotals?.applications}
              onFeedback={setFeedback}
            />
          )}

          {activeTab === "mentorship" && (
            <MentorshipTab
              mentorships={mentorships}
              disciplers={disciplers}
              pendingCount={pendingMentorshipCount}
              totalCount={queueTotals?.mentorships}
              onFeedback={setFeedback}
            />
          )}

          {activeTab === "inquiries" && (
            <InquiriesTab
              inquiries={inquiries}
              pendingCount={pendingInquiriesCount}
              totalCount={queueTotals?.inquiries}
              onFeedback={setFeedback}
            />
          )}

          {activeTab === "members" && (
            <MembersTab
              members={members}
              roleAuditLogs={roleAuditLogs}
              currentAdminProfileId={currentAdminProfileId}
              onFeedback={setFeedback}
            />
          )}

          {activeTab === "donations" && (
            <DonationsTab
              donations={donations}
              pendingCount={pendingDonationsCount}
              totalCount={queueTotals?.donations}
              onFeedback={setFeedback}
            />
          )}

          {activeTab === "channels" && (
            <ChannelsTab
              givingChannels={givingChannels}
              activeCount={activeChannelsCount}
              onFeedback={setFeedback}
            />
          )}

          {activeTab === "projects" && (
            <ProjectsTab projects={projects} onFeedback={setFeedback} />
          )}
        </div>
      </div>
    </div>
  );
}
