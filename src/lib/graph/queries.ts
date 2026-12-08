import { createPublicClient } from "@/lib/supabase/server";
import {
  FALLBACK_PROFILES,
  transformProfilesToGraph,
} from "@/lib/graph/transform";
import type { DiscipleshipGraphData, Profile } from "@/types/database";

/**
 * Fetches all public discipleship nodes from Supabase and formats them for the graph.
 */
export async function fetchDiscipleshipGraphData(): Promise<DiscipleshipGraphData> {
  const supabase = createPublicClient();
  if (!supabase) {
    return transformProfilesToGraph(FALLBACK_PROFILES);
  }

  try {
    const { data, error } = await supabase
      .from("profiles")
      .select(
        "id, full_name, avatar_url, college_program, testimony, favorite_verse, role, discipler_id, generation_depth, is_root_jesus, created_at, updated_at"
      )
      .order("generation_depth", { ascending: true })
      .limit(1000);

    if (error) {
      console.error("fetchDiscipleshipGraphData error:", error);
      return transformProfilesToGraph([]);
    }

    return transformProfilesToGraph((data as Profile[] | null) ?? []);
  } catch (err) {
    console.error("fetchDiscipleshipGraphData exception:", err);
    return transformProfilesToGraph([]);
  }
}
