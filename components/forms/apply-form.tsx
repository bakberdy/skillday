"use client";

import { applyToTask } from "@/app/tasks/actions";
import { Field, FormMessage } from "@/components/form-ui";
import { SubmitButton } from "@/components/submit-button";
import { useServerForm } from "@/components/forms/use-server-form";
import { Textarea } from "@/components/ui/textarea";

export function ApplyForm({ taskId }: { taskId: string }) {
  const { state, onSubmit, pending } = useServerForm(applyToTask);
  const errors = state.fieldErrors ?? {};

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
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
      <SubmitButton pending={pending} pendingLabel="Sending...">Apply for this task</SubmitButton>
    </form>
  );
}
