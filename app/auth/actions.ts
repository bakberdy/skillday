"use server";

import { redirect } from "next/navigation";
import { actionError, type ActionState } from "@/lib/action-state";
import { createClient } from "@/lib/supabase/server";
import { ROLE_HOME, isRole } from "@/lib/roles";
import { loginSchema, parseForm, signupSchema } from "@/lib/validation";

/** Only follow same-site relative paths after login. */
function safeNext(next: string | undefined): string | null {
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return null;
}

export async function login(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(loginSchema, formData);
  if (!parsed.ok) return actionError(parsed.error, parsed.fieldErrors);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error || !data.user) {
    return actionError(
      error?.message === "Email not confirmed"
        ? "Please confirm your email first, then log in."
        : "Wrong email or password.",
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  const destination =
    safeNext(parsed.data.next) ??
    (isRole(profile?.role) ? ROLE_HOME[profile.role] : "/");
  redirect(destination);
}

export async function signup(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(signupSchema, formData);
  if (!parsed.ok) return actionError(parsed.error, parsed.fieldErrors);
  const { role, full_name, email, password, university, business_name } =
    parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Read by the handle_new_user() trigger to create the profile row.
      data: {
        role,
        full_name,
        university: role === "student" ? (university ?? "") : "",
        business_name: role === "business" ? (business_name ?? "") : "",
      },
    },
  });
  if (error) {
    return actionError(
      error.message.toLowerCase().includes("already")
        ? "An account with this email already exists. Log in instead."
        : error.message,
    );
  }

  // Supabase returns a user without identities when the email is taken.
  if (data.user && data.user.identities?.length === 0) {
    return actionError("An account with this email already exists. Log in instead.");
  }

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
