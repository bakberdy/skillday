"use client";

import { useActionState } from "react";
import { applyToTask } from "@/app/tasks/actions";
import { Field, FormMessage } from "@/components/form-ui";
import { SubmitButton } from "@/components/submit-button";
import { Textarea } from "@/components/ui/textarea";
import { initialActionState } from "@/lib/action-state";

export function ApplyForm({ taskId }: { taskId: string }) {
  const [state, action] = useActionState(applyToTask, initialActionState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="task_id" value={taskId} />
      <Field
        label="Short message to the business (optional)"
        name="message"
        hint="Why are you a good fit for this task?"
        error={errors.message}
      >
        <Textarea id="message" name="message" maxLength={600} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton pendingLabel="Sending...">Apply for this task</SubmitButton>
    </form>
  );
}
