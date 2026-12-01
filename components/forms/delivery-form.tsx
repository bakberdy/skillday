"use client";

import { submitDelivery } from "@/app/student/actions";
import { Field, FormMessage } from "@/components/form-ui";
import { SubmitButton } from "@/components/submit-button";
import { useServerForm } from "@/components/forms/use-server-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function DeliveryForm({ taskId }: { taskId: string }) {
  const { state, onSubmit, pending } = useServerForm(submitDelivery);
  const errors = state.fieldErrors ?? {};

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <input type="hidden" name="task_id" value={taskId} />
      <Field
        label="Delivery link"
        name="link"
        hint="A link to the finished work. Make sure the business can open it."
        error={errors.link}
      >
        <Input
          id="link"
          name="link"
          type="url"
          inputMode="url"
          placeholder="https://"
          required
          aria-invalid={Boolean(errors.link)}
        />
      </Field>
      <Field label="Note for the business (optional)" name="note" error={errors.note}>
        <Textarea id="note" name="note" maxLength={1000} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton pending={pending} pendingLabel="Submitting...">Submit delivery</SubmitButton>
    </form>
  );
}
