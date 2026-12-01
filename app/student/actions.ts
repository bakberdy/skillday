"use server";

import { revalidatePath } from "next/cache";
import { actionError, dbMessage, type ActionState } from "@/lib/action-state";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  deliverySchema,
  parseForm,
  studentProfileSchema,
} from "@/lib/validation";

export async function updateStudentProfile(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const profile = await requireRole("student");
  const parsed = parseForm(studentProfileSchema, formData);
  if (!parsed.ok) return actionError(parsed.error, parsed.fieldErrors);

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update(parsed.data)
    .eq("id", profile.id);
  if (error) return actionError(dbMessage(error));

  revalidatePath("/student", "layout");
  return { success: "Profile saved." };
}

export async function submitDelivery(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("student");
  const parsed = parseForm(deliverySchema, formData);
  if (!parsed.ok) return actionError(parsed.error, parsed.fieldErrors);

  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_delivery", {
    p_task_id: parsed.data.task_id,
    p_link: parsed.data.link,
    p_note: parsed.data.note ?? "",
  });
  if (error) return actionError(dbMessage(error));

  revalidatePath("/student", "layout");
  revalidatePath("/business", "layout");
  return { success: "Delivery submitted. The business will review it." };
}
