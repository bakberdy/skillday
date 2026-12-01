"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actionError, dbMessage, type ActionState } from "@/lib/action-state";
import { requireRole } from "@/lib/auth";
import { formatKzt } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { notifyAdmin } from "@/lib/telegram";
import {
  businessProfileSchema,
  formToObject,
  idSchema,
  parseForm,
  reviewSchema,
  taskSchema,
} from "@/lib/validation";

export async function updateBusinessProfile(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const profile = await requireRole("business");
  const parsed = parseForm(businessProfileSchema, formData);
  if (!parsed.ok) return actionError(parsed.error, parsed.fieldErrors);

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update(parsed.data)
    .eq("id", profile.id);
  if (error) return actionError(dbMessage(error));

  revalidatePath("/business", "layout");
  return { success: "Profile saved." };
}

export async function createTask(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const profile = await requireRole("business");
  const parsed = parseForm(taskSchema, formData);
  if (!parsed.ok) return actionError(parsed.error, parsed.fieldErrors);

  const supabase = await createClient();
  const { data: task, error } = await supabase
    .from("tasks")
    .insert({ ...parsed.data, business_id: profile.id })
    .select("id, title, student_pay_kzt")
    .single();
  if (error || !task) return actionError(dbMessage(error));

  await notifyAdmin(
    `New task: "${task.title}" (${formatKzt(task.student_pay_kzt)} to the student)`,
  );

  revalidatePath("/tasks");
  revalidatePath("/business", "layout");
  redirect(`/business/tasks/${task.id}`);
}

export async function acceptApplication(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("business");
  const parsed = idSchema.safeParse({ id: formToObject(formData).application_id });
  if (!parsed.success) return actionError("Invalid application.");

  const supabase = await createClient();
  const { error } = await supabase.rpc("accept_application", {
    p_application_id: parsed.data.id,
  });
  if (error) return actionError(dbMessage(error));

  revalidatePath("/business", "layout");
  revalidatePath("/student", "layout");
  revalidatePath("/tasks");
  return { success: "Applicant accepted." };
}

export async function submitReview(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("business");
  const parsed = parseForm(reviewSchema, formData);
  if (!parsed.ok) return actionError(parsed.error, parsed.fieldErrors);

  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_review", {
    p_task_id: parsed.data.task_id,
    p_rating: parsed.data.rating,
    p_accepted_in_scope: parsed.data.accepted_in_scope,
    p_comment: parsed.data.comment ?? "",
    p_share_permission: parsed.data.share_permission,
  });
  if (error) return actionError(dbMessage(error));

  revalidatePath("/business", "layout");
  revalidatePath("/student", "layout");
  revalidatePath(`/record/${parsed.data.task_id}`);
  return { success: "Review saved. The task is now complete." };
}

export async function cancelOwnTask(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("business");
  const parsed = idSchema.safeParse({ id: formToObject(formData).task_id });
  if (!parsed.success) return actionError("Invalid task.");

  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_task", { p_task_id: parsed.data.id });
  if (error) return actionError(dbMessage(error));

  revalidatePath("/business", "layout");
  revalidatePath("/student", "layout");
  revalidatePath("/tasks");
  return { success: "Task cancelled." };
}
