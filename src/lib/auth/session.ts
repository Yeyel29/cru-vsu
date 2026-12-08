import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export interface SessionProfileResult {
  supabase: SupabaseClient | null;
  user: User | null;
  profile: Profile | null;
}

export interface AdminSessionResult {
  supabase: SupabaseClient | null;
  user: User | null;
  adminProfile: Profile | null;
}

/**
 * Resolves the current authenticated Supabase client, auth user, and profile row.
 */
export async function getSessionProfile(): Promise<SessionProfileResult> {
  const supabase = await createClient();
  if (!supabase) return { supabase: null, user: null, profile: null };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, profile: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  return {
    supabase,
    user,
    profile: (profile as Profile | null) ?? null,
  };
}

/**
 * Resolves the current session and verifies the user holds the `admin` role.
 */
export async function requireAdmin(): Promise<AdminSessionResult> {
  const { supabase, user, profile } = await getSessionProfile();
  if (!supabase || !user || !profile || profile.role !== "admin") {
    return { supabase, user, adminProfile: null };
  }
  return { supabase, user, adminProfile: profile };
}
