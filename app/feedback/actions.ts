"use server";

import { actionError, dbMessage, type ActionState } from "@/lib/action-state";
import { createClient } from "@/lib/supabase/server";
import { feedbackSchema, parseForm } from "@/lib/validation";

export async function submitFeedback(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(feedbackSchema, formData);
  if (!parsed.ok) return actionError(parsed.error, parsed.fieldErrors);

  const supabase = await createClient();
  const { error } = await supabase.from("feedback").insert(parsed.data);
  if (error) return actionError(dbMessage(error));

  return { success: "Thank you! Your feedback was saved." };
}
