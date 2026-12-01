import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ROLE_HOME, isRole, type Role } from "@/lib/roles";

export type Profile = {
  id: string;
  role: Role;
  full_name: string;
  business_name: string | null;
  skill_category: string | null;
  approved: boolean;
};

/** Returns the signed-in user's profile, or null when signed out. */
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("id, role, full_name, business_name, skill_category, approved")
    .eq("id", user.id)
    .single();

  if (!data || !isRole(data.role)) return null;
  return data as Profile;
}

/** Server-side guard for pages: sends the user away unless they have `role`. */
export async function requireRole(role: Role): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/auth/login");
  if (profile.role !== role) redirect(ROLE_HOME[profile.role]);
  return profile;
}
