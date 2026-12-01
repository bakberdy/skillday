"use server";

import { revalidatePath } from "next/cache";
import { actionError, dbMessage, type ActionState } from "@/lib/action-state";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { notifyAdmin } from "@/lib/telegram";
import { applicationSchema, parseForm } from "@/lib/validation";

export async function applyToTask(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "student") {
    return actionError("Log in as a student to apply.");
  }
  if (!profile.approved) {
    return actionError("The team has not approved your profile yet.");
  }

  const parsed = parseForm(applicationSchema, formData);
  if (!parsed.ok) return actionError(parsed.error, parsed.fieldErrors);

  const supabase = await createClient();
  const { error } = await supabase.from("applications").insert({
    task_id: parsed.data.task_id,
    student_id: profile.id,
    message: parsed.data.message,
  });
  if (error) {
    return actionError(
      error.message.includes("duplicate key")
        ? "You have already applied to this task."
        : error.message.includes("row-level security")
          ? "This task is no longer open for applications."
          : dbMessage(error),
    );
  }

  const { data: task } = await supabase
    .from("tasks")
    .select("title")
    .eq("id", parsed.data.task_id)
    .maybeSingle();
  await notifyAdmin(
    `New application from ${profile.full_name} for "${task?.title ?? "a task"}"`,
  );

  revalidatePath(`/tasks/${parsed.data.task_id}`);
  revalidatePath("/student", "layout");
  revalidatePath("/business", "layout");
  return { success: "Application sent. The business will review it." };
}
