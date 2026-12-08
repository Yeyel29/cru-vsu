"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { isManageableRole } from "@/lib/admin/roles";
import { isSafeReceiptPath, isValidUuid } from "@/lib/giving/validation";
import type {
  DonationStatus,
  GivingChannelType,
  InquiryStatus,
  ManageableRole,
} from "@/types/database";

export interface AdminActionResult {
  success: boolean;
  message: string;
}

const VALID_INQUIRY_STATUSES = new Set<InquiryStatus>([
  "pending",
  "contacted",
  "paired",
  "closed",
]);

const VALID_DONATION_STATUSES = new Set<DonationStatus>([
  "pending",
  "verified",
  "distributed",
]);

export async function reviewDisciplerApplication(
  applicationId: string,
  decision: "approved" | "rejected"
): Promise<AdminActionResult> {
  const { supabase, adminProfile } = await requireAdmin();
  if (!supabase || !adminProfile) {
    return { success: false, message: "Unauthorized: Admin access required." };
  }

  if (!isValidUuid(applicationId)) {
    return { success: false, message: "Invalid application ID." };
  }

  if (decision !== "approved" && decision !== "rejected") {
    return { success: false, message: "Invalid decision." };
  }

  const { error } = await supabase.rpc("review_discipler_application", {
    p_application_id: applicationId,
    p_decision: decision,
  });

  if (error) {
    console.error("reviewDisciplerApplication error:", error);
    const isKnownRpcError =
      error.code === "22023" || error.code === "P0002";
    return {
      success: false,
      message: isKnownRpcError
        ? error.message
        : "Failed to review application.",
    };
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  revalidatePath("/tree");
  return {
    success: true,
    message:
      decision === "approved"
        ? "Member confirmed as a Discipler!"
        : "Application marked as rejected.",
  };
}

export async function pairMentorshipRequest(
  requestId: string,
  requesterId: string,
  disciplerId: string
): Promise<AdminActionResult> {
  const { supabase, adminProfile } = await requireAdmin();
  if (!supabase || !adminProfile) {
    return { success: false, message: "Unauthorized: Admin access required." };
  }

  if (!disciplerId) {
    return { success: false, message: "Please select a discipler to assign." };
  }

  if (
    !isValidUuid(requestId) ||
    !isValidUuid(requesterId) ||
    !isValidUuid(disciplerId)
  ) {
    return { success: false, message: "Invalid request or member ID." };
  }

  const { error } = await supabase.rpc("pair_mentorship_request", {
    p_request_id: requestId,
    p_requester_id: requesterId,
    p_discipler_id: disciplerId,
  });

  if (error) {
    console.error("pairMentorshipRequest error:", error);
    const isKnownRpcError =
      error.code === "22023" || error.code === "P0002";
    return {
      success: false,
      message: isKnownRpcError
        ? error.message
        : "Failed to link disciple to tree.",
    };
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  revalidatePath("/tree");
  revalidatePath("/");
  return {
    success: true,
    message: "Disciple successfully paired and linked into the family tree!",
  };
}

export async function updateJoinInquiryStatus(
  inquiryId: string,
  status: InquiryStatus
): Promise<AdminActionResult> {
  const { supabase, adminProfile } = await requireAdmin();
  if (!supabase || !adminProfile) {
    return { success: false, message: "Unauthorized: Admin access required." };
  }

  if (!isValidUuid(inquiryId) || !VALID_INQUIRY_STATUSES.has(status)) {
    return { success: false, message: "Invalid inquiry update." };
  }

  const { error } = await supabase
    .from("join_inquiries")
    .update({ status })
    .eq("id", inquiryId);

  if (error) {
    console.error("updateJoinInquiryStatus error:", error);
    return { success: false, message: "Failed to update inquiry." };
  }

  revalidatePath("/admin");
  return { success: true, message: "Join inquiry updated." };
}

export async function createMinistryProject(
  formData: FormData
): Promise<AdminActionResult> {
  const { supabase, adminProfile } = await requireAdmin();
  if (!supabase || !adminProfile) {
    return { success: false, message: "Unauthorized: Admin access required." };
  }

  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const schedule = String(formData.get("schedule") ?? "").trim();

  if (!title || !category || !summary || !description) {
    return {
      success: false,
      message: "Title, category, summary, and description are required.",
    };
  }

  if (
    title.length > 150 ||
    category.length > 60 ||
    summary.length > 300 ||
    description.length > 4000 ||
    schedule.length > 200
  ) {
    return {
      success: false,
      message: "One or more project fields exceed the maximum length.",
    };
  }

  const baseSlug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "project";
  const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;

  const { error } = await supabase.from("ministry_projects").insert({
    title,
    slug,
    category,
    summary,
    description,
    schedule: schedule || null,
    is_active: true,
    created_by: adminProfile.id,
  });

  if (error) {
    console.error("createMinistryProject error:", error);
    return { success: false, message: "Failed to create project. Please try again." };
  }

  revalidatePath("/admin");
  revalidatePath("/");
  return { success: true, message: `Published "${title}"!` };
}

export async function toggleProjectActive(
  projectId: string,
  nextActive: boolean
): Promise<AdminActionResult> {
  const { supabase, adminProfile } = await requireAdmin();
  if (!supabase || !adminProfile) {
    return { success: false, message: "Unauthorized: Admin access required." };
  }

  if (!isValidUuid(projectId)) {
    return { success: false, message: "Invalid project ID." };
  }

  const { error } = await supabase
    .from("ministry_projects")
    .update({ is_active: nextActive })
    .eq("id", projectId);

  if (error) {
    console.error("toggleProjectActive error:", error);
    return { success: false, message: "Failed to update project status." };
  }

  revalidatePath("/admin");
  revalidatePath("/");
  return {
    success: true,
    message: nextActive ? "Project activated." : "Project paused.",
  };
}

const MAX_QR_BYTES = 5 * 1024 * 1024;
const ALLOWED_QR_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export async function createGivingChannel(
  formData: FormData
): Promise<AdminActionResult> {
  const { supabase, adminProfile } = await requireAdmin();
  if (!supabase || !adminProfile) {
    return { success: false, message: "Unauthorized: Admin access required." };
  }

  const providerName = String(formData.get("providerName") ?? "").trim();
  const channelTypeRaw = String(formData.get("channelType") ?? "bank").trim();
  const channelType: GivingChannelType =
    channelTypeRaw === "ewallet" ? "ewallet" : "bank";
  const accountName = String(formData.get("accountName") ?? "").trim();
  const accountNumber = String(formData.get("accountNumber") ?? "").trim();
  const instructions = String(formData.get("instructions") ?? "").trim();
  const displayOrderRaw = Number(formData.get("displayOrder") ?? 0);
  const displayOrder = Number.isFinite(displayOrderRaw)
    ? Math.trunc(displayOrderRaw)
    : 0;
  const qrFile = formData.get("qrFile");

  if (!providerName || !accountName || !accountNumber) {
    return {
      success: false,
      message: "Provider name, account name, and account number are required.",
    };
  }

  if (
    providerName.length > 100 ||
    accountName.length > 150 ||
    accountNumber.length > 80 ||
    instructions.length > 1000
  ) {
    return {
      success: false,
      message: "One or more giving channel fields exceed the maximum length.",
    };
  }

  let qrImageUrl: string | null = null;
  let uploadedStoragePath: string | null = null;

  if (qrFile instanceof File && qrFile.size > 0) {
    if (qrFile.size > MAX_QR_BYTES) {
      return {
        success: false,
        message: "QR image must be 5 MB or smaller.",
      };
    }

    const ext = ALLOWED_QR_TYPES[qrFile.type];
    if (!ext) {
      return {
        success: false,
        message: "QR image must be PNG, JPG, or WebP.",
      };
    }

    const storagePath = `qr/${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("giving-qr-codes")
      .upload(storagePath, qrFile, {
        contentType: qrFile.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("createGivingChannel upload error:", uploadError);
      return {
        success: false,
        message: "Failed to upload QR code image. Please try again.",
      };
    }

    uploadedStoragePath = storagePath;
    const { data: urlData } = supabase.storage
      .from("giving-qr-codes")
      .getPublicUrl(storagePath);
    qrImageUrl = urlData.publicUrl;
  }

  const { error } = await supabase.from("giving_channels").insert({
    provider_name: providerName,
    channel_type: channelType,
    account_name: accountName,
    account_number: accountNumber,
    qr_image_url: qrImageUrl,
    instructions: instructions || null,
    display_order: displayOrder,
    is_active: true,
  });

  if (error) {
    console.error("createGivingChannel insert error:", error);
    if (uploadedStoragePath) {
      await supabase.storage
        .from("giving-qr-codes")
        .remove([uploadedStoragePath]);
    }
    return {
      success: false,
      message: "Failed to save Cru EV channel. Please try again.",
    };
  }

  revalidatePath("/admin");
  revalidatePath("/give");
  return {
    success: true,
    message: `Added ${providerName} (${accountName}) to Cru EV giving channels.`,
  };
}

export async function toggleGivingChannelActive(
  channelId: string,
  nextActive: boolean
): Promise<AdminActionResult> {
  const { supabase, adminProfile } = await requireAdmin();
  if (!supabase || !adminProfile) {
    return { success: false, message: "Unauthorized: Admin access required." };
  }

  if (!isValidUuid(channelId)) {
    return { success: false, message: "Invalid channel ID." };
  }

  const { error } = await supabase
    .from("giving_channels")
    .update({
      is_active: nextActive,
      updated_at: new Date().toISOString(),
    })
    .eq("id", channelId);

  if (error) {
    console.error("toggleGivingChannelActive error:", error);
    return { success: false, message: "Failed to update channel visibility." };
  }

  revalidatePath("/admin");
  revalidatePath("/give");
  return {
    success: true,
    message: nextActive ? "Channel is now visible on /give." : "Channel hidden from /give.",
  };
}

export async function deleteGivingChannel(
  channelId: string
): Promise<AdminActionResult> {
  const { supabase, adminProfile } = await requireAdmin();
  if (!supabase || !adminProfile) {
    return { success: false, message: "Unauthorized: Admin access required." };
  }

  if (!isValidUuid(channelId)) {
    return { success: false, message: "Invalid channel ID." };
  }

  const { data: existingChannel } = await supabase
    .from("giving_channels")
    .select("qr_image_url")
    .eq("id", channelId)
    .maybeSingle();

  const { error } = await supabase
    .from("giving_channels")
    .delete()
    .eq("id", channelId);

  if (error) {
    console.error("deleteGivingChannel error:", error);
    return { success: false, message: "Failed to remove giving channel." };
  }

  const qrUrl = existingChannel?.qr_image_url;
  if (qrUrl) {
    const marker = "/storage/v1/object/public/giving-qr-codes/";
    const idx = qrUrl.indexOf(marker);
    if (idx !== -1) {
      const storagePath = decodeURIComponent(qrUrl.slice(idx + marker.length));
      if (storagePath) {
        await supabase.storage.from("giving-qr-codes").remove([storagePath]);
      }
    }
  }

  revalidatePath("/admin");
  revalidatePath("/give");
  return {
    success: true,
    message: "Giving channel removed. Existing donation snapshots remain intact.",
  };
}

export async function updateDonationStatus(
  donationId: string,
  status: DonationStatus,
  adminNotes?: string
): Promise<AdminActionResult> {
  const { supabase, adminProfile } = await requireAdmin();
  if (!supabase || !adminProfile) {
    return { success: false, message: "Unauthorized: Admin access required." };
  }

  if (!isValidUuid(donationId) || !VALID_DONATION_STATUSES.has(status)) {
    return { success: false, message: "Invalid donation update." };
  }

  if (adminNotes !== undefined && adminNotes.trim().length > 1000) {
    return {
      success: false,
      message: "Admin notes must be 1,000 characters or fewer.",
    };
  }

  const isCleared = status === "verified" || status === "distributed";
  const { error } = await supabase
    .from("donations")
    .update({
      status,
      ...(adminNotes !== undefined ? { admin_notes: adminNotes.trim() || null } : {}),
      verified_by: isCleared ? adminProfile.id : null,
      verified_at: isCleared ? new Date().toISOString() : null,
    })
    .eq("id", donationId);

  if (error) {
    console.error("updateDonationStatus error:", error);
    return { success: false, message: "Failed to update donation status." };
  }

  revalidatePath("/admin");
  return {
    success: true,
    message: `Donation marked as ${status}.`,
  };
}

export async function getDonationReceiptUrl(storagePath: string): Promise<{
  success: boolean;
  url?: string;
  message?: string;
}> {
  const { supabase, adminProfile } = await requireAdmin();
  if (!supabase || !adminProfile) {
    return { success: false, message: "Unauthorized: Admin access required." };
  }

  if (!isSafeReceiptPath(storagePath)) {
    return { success: false, message: "Invalid receipt path." };
  }

  const { data, error } = await supabase.storage
    .from("giving-receipts")
    .createSignedUrl(storagePath, 300);

  if (error || !data?.signedUrl) {
    console.error("getDonationReceiptUrl error:", error);
    return {
      success: false,
      message: "Could not load receipt file.",
    };
  }

  return { success: true, url: data.signedUrl };
}

export async function setMemberRole(
  targetProfileId: string,
  newRole: ManageableRole
): Promise<AdminActionResult> {
  const { supabase, adminProfile } = await requireAdmin();
  if (!supabase || !adminProfile) {
    return { success: false, message: "Unauthorized: Admin access required." };
  }

  if (!isValidUuid(targetProfileId)) {
    return { success: false, message: "Invalid member ID." };
  }

  if (!isManageableRole(newRole)) {
    return { success: false, message: "Invalid role selection." };
  }

  const { error } = await supabase.rpc("set_member_role", {
    p_target_profile_id: targetProfileId,
    p_new_role: newRole,
  });

  if (error) {
    console.error("setMemberRole error:", error);
    const isKnownRpcError =
      error.code === "22023" || error.code === "P0002";
    return {
      success: false,
      message: isKnownRpcError
        ? error.message
        : "Failed to update member role.",
    };
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  revalidatePath("/tree");
  return {
    success: true,
    message: `Member role updated to ${newRole}.`,
  };
}
