"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { actionError, dbMessage, type ActionState } from "@/lib/action-state";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formToObject } from "@/lib/validation";

const approvalSchema = z.object({
  student_id: z.uuid("Invalid student"),
  approved: z.enum(["true", "false"]).transform((value) => value === "true"),
});

const paidSchema = z.object({
  task_id: z.uuid("Invalid task"),
  paid: z.enum(["true", "false"]).transform((value) => value === "true"),
});

const taskIdSchema = z.object({ task_id: z.uuid("Invalid task") });

export async function setStudentApproval(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("admin");
  const parsed = approvalSchema.safeParse(formToObject(formData));
  if (!parsed.success) return actionError(parsed.error.issues[0].message);

  const supabase = await createClient();

  if (parsed.data.approved) {
    const { data: student } = await supabase
      .from("profiles")
      .select("skill_category, skill_sample_url")
      .eq("id", parsed.data.student_id)
      .eq("role", "student")
      .maybeSingle();
    if (!student) return actionError("Student not found.");
    if (!student.skill_category || !student.skill_sample_url) {
      return actionError(
        "This student has not added a skill category and a work sample yet.",
      );
    }
  }

  const { error } = await supabase
    .from("profiles")
    .update({ approved: parsed.data.approved })
    .eq("id", parsed.data.student_id)
    .eq("role", "student");
  if (error) return actionError(dbMessage(error));

  revalidatePath("/admin", "layout");
  revalidatePath("/student", "layout");
  return {
    success: parsed.data.approved ? "Student approved." : "Approval removed.",
  };
}

export async function setPaidManually(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("admin");
  const parsed = paidSchema.safeParse(formToObject(formData));
  if (!parsed.success) return actionError(parsed.error.issues[0].message);

  const supabase = await createClient();
  const { error } = await supabase
    .from("tasks")
    .update({ paid_manually: parsed.data.paid })
    .eq("id", parsed.data.task_id);
  if (error) return actionError(dbMessage(error));

  revalidatePath("/admin", "layout");
  return { success: "Payment status updated." };
}

export async function adminCancelTask(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("admin");
  const parsed = taskIdSchema.safeParse(formToObject(formData));
  if (!parsed.success) return actionError(parsed.error.issues[0].message);

  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_task", {
    p_task_id: parsed.data.task_id,
  });
  if (error) return actionError(dbMessage(error));

  revalidatePath("/admin", "layout");
  revalidatePath("/tasks");
  revalidatePath("/business", "layout");
  revalidatePath("/student", "layout");
  return { success: "Task cancelled." };
}
