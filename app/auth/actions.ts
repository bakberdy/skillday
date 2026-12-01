"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ROLE_HOME, isRole } from "@/lib/roles";

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

export async function login(formData: FormData) {
  const email = field(formData, "email");
  const password = field(formData, "password");
  const next = field(formData, "next");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) fail("/auth/login", error.message);

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user?.id ?? "")
    .single();

  // Only follow same-site relative paths.
  if (next.startsWith("/") && !next.startsWith("//")) redirect(next);
  redirect(isRole(profile?.role) ? ROLE_HOME[profile.role] : "/");
}

export async function signup(formData: FormData) {
  const email = field(formData, "email");
  const password = field(formData, "password");
  const role = field(formData, "role");
  const fullName = field(formData, "full_name");
  const businessName = field(formData, "business_name");

  if (role !== "student" && role !== "business") {
    fail("/auth/signup", "Choose whether you are a student or a business.");
  }
  if (!fullName) fail("/auth/signup", "Full name is required.");
  if (password.length < 8) {
    fail("/auth/signup", "Password must be at least 8 characters.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Read by the handle_new_user() trigger to create the profile row.
      data: {
        role,
        full_name: fullName,
        business_name: role === "business" ? businessName : "",
      },
    },
  });
  if (error) fail("/auth/signup", error.message);

  // No session means email confirmation is enabled in Supabase.
  if (!data.session) {
    redirect(
      `/auth/login?message=${encodeURIComponent("Check your email to confirm your account, then log in.")}`,
    );
  }
  redirect(ROLE_HOME[role]);
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
