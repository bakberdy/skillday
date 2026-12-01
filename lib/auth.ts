import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ROLE_HOME, isRole, type Role } from "@/lib/roles";
import type { Tables } from "@/lib/database.types";

export type Profile = Omit<Tables<"profiles">, "role"> & { role: Role };

/** Returns the signed-in user's profile, or null when signed out. Cached per request. */
export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!data || !isRole(data.role)) return null;
  return { ...data, role: data.role };
});

/** Server-side guard for pages: sends the user away unless they have `role`. */
export async function requireRole(role: Role): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/auth/login");
  if (profile.role !== role) redirect(ROLE_HOME[profile.role]);
  return profile;
}
