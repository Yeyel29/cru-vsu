import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { DraftingContainer, DraftingDivider } from "@/components/layout/DraftingGrid";
import {
  AdminConsoleClient,
  type EnrichedApplication,
  type EnrichedDonation,
  type EnrichedMentorship,
  type EnrichedRoleAuditLog,
} from "@/components/admin/AdminConsoleClient";
import type {
  AdminMemberAccount,
  DisciplerApplication,
  Donation,
  GivingChannel,
  JoinInquiry,
  MentorshipRequest,
  MinistryProject,
  Profile,
  RoleAuditLogEntry,
} from "@/types/database";

export const dynamic = "force-dynamic";

const ADMIN_QUEUE_LIMIT = 200;

export default async function AdminPage() {
  const { supabase, user, adminProfile } = await requireAdmin();
  if (!supabase || !user) redirect("/auth/login");
  if (!adminProfile) redirect("/dashboard");

  const [
    appsRes,
    mentorRes,
    inqRes,
    projRes,
    disciplersRes,
    donationsRes,
    channelsRes,
    membersRes,
    roleAuditRes,
  ] = await Promise.all([
    supabase
      .from("discipler_applications")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .limit(ADMIN_QUEUE_LIMIT),
    supabase
      .from("mentorship_requests")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .limit(ADMIN_QUEUE_LIMIT),
    supabase
      .from("join_inquiries")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .limit(ADMIN_QUEUE_LIMIT),
    supabase
      .from("ministry_projects")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(ADMIN_QUEUE_LIMIT),
    supabase
      .from("profiles")
      .select("id, full_name, college_program, role, generation_depth")
      .in("role", ["discipler", "admin"])
      .order("generation_depth", { ascending: true })
      .limit(500),
    supabase
      .from("donations")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .limit(ADMIN_QUEUE_LIMIT),
    supabase
      .from("giving_channels")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true })
      .limit(ADMIN_QUEUE_LIMIT),
    supabase.rpc("get_admin_member_accounts", { p_limit: ADMIN_QUEUE_LIMIT }),
    supabase
      .from("role_audit_log")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  if (membersRes.error) {
    console.error("get_admin_member_accounts error:", membersRes.error);
  }
  if (roleAuditRes.error) {
    console.error("role_audit_log query error:", roleAuditRes.error);
  }

  const rawApplications = (appsRes.data as DisciplerApplication[]) ?? [];
  const rawMentorships = (mentorRes.data as MentorshipRequest[]) ?? [];
  const rawDonations = (donationsRes.data as Donation[]) ?? [];
  const members = (membersRes.data as AdminMemberAccount[] | null) ?? [];
  const rawRoleAuditLogs =
    (roleAuditRes.data as RoleAuditLogEntry[] | null) ?? [];

  // Fetch only the profiles referenced by the loaded queues (avoids full-table scan & 1,000-row truncation)
  const referencedIds = Array.from(
    new Set([
      ...rawApplications.map((a) => a.applicant_id),
      ...rawMentorships.map((m) => m.requester_id),
      ...rawDonations.flatMap((d) =>
        d.recipient_profile_id ? [d.recipient_profile_id] : []
      ),
      ...rawRoleAuditLogs.flatMap((entry) => [
        entry.actor_profile_id,
        entry.target_profile_id,
      ]),
    ])
  );

  const referencedProfilesRes =
    referencedIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, full_name, college_program, role, generation_depth")
          .in("id", referencedIds)
      : { data: [] };

  const disciplers = (disciplersRes.data as Profile[]) ?? [];
  const referencedProfiles = (referencedProfilesRes.data as Profile[]) ?? [];
  const profileMap = new Map<string, Profile>(
    [...disciplers, ...referencedProfiles].map((p) => [p.id, p])
  );

  const applications: EnrichedApplication[] = rawApplications.map((app) => {
    const p = profileMap.get(app.applicant_id);
    return {
      ...app,
      applicantName: p?.full_name ?? "Unknown Member",
      applicantProgram: p?.college_program ?? null,
    };
  });

  const mentorships: EnrichedMentorship[] = rawMentorships.map((req) => {
    const p = profileMap.get(req.requester_id);
    return {
      ...req,
      requesterName: p?.full_name ?? "Unknown Member",
      requesterProgram: p?.college_program ?? null,
    };
  });

  const donations: EnrichedDonation[] = rawDonations.map((d) => {
    const recipientProfile = d.recipient_profile_id
      ? profileMap.get(d.recipient_profile_id)
      : null;
    const recipientName =
      d.designation_type === "general_fund"
        ? "General Ministry Fund"
        : recipientProfile?.full_name ??
          d.recipient_custom_name ??
          "Specific Member";
    return {
      ...d,
      recipientName,
    };
  });

  const givingChannels = (channelsRes.data as GivingChannel[]) ?? [];
  const roleAuditLogs: EnrichedRoleAuditLog[] = rawRoleAuditLogs.map(
    (entry) => ({
      ...entry,
      actorName:
        profileMap.get(entry.actor_profile_id)?.full_name ?? "Unknown Admin",
      targetName:
        profileMap.get(entry.target_profile_id)?.full_name ?? "Unknown Member",
    })
  );
  const queueTotals = {
    applications: appsRes.count ?? applications.length,
    mentorships: mentorRes.count ?? mentorships.length,
    inquiries: inqRes.count ?? ((inqRes.data as JoinInquiry[]) ?? []).length,
    donations: donationsRes.count ?? donations.length,
  };

  return (
    <main className="min-h-screen bg-white pt-32 pb-20 dark:bg-cru-night">
      <DraftingContainer className="px-6 py-8 md:px-12">
        <div className="max-w-2xl">
          <Link
            href="/dashboard"
            className="mb-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg pr-2 text-xs font-medium text-cru-muted transition-colors hover:text-cru-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cru-gold dark:text-cru-ink-muted dark:hover:text-cru-ink"
          >
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            <span>Back to Member Dashboard</span>
          </Link>
          <div className="font-mono text-[11px] uppercase tracking-widest text-cru-gold-text dark:text-cru-gold">
            Cru-VSU · Admin Console
          </div>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-cru-charcoal dark:text-cru-ink md:text-3xl">
            Campus Leadership &amp; Stewardship
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-cru-muted dark:text-cru-ink-muted">
            Review discipler applications, pair students with spiritual parents,
            triage join inquiries, and verify Cru Eastern Visayas gifts.
          </p>
        </div>

        <DraftingDivider className="my-8" />

        <AdminConsoleClient
          applications={applications}
          mentorships={mentorships}
          inquiries={(inqRes.data as JoinInquiry[]) ?? []}
          projects={(projRes.data as MinistryProject[]) ?? []}
          disciplers={disciplers}
          donations={donations}
          givingChannels={givingChannels}
          members={members}
          roleAuditLogs={roleAuditLogs}
          currentAdminProfileId={adminProfile.id}
          queueTotals={queueTotals}
        />
      </DraftingContainer>
    </main>
  );
}
