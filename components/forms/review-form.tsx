"use client";

import { useActionState } from "react";
import { submitReview } from "@/app/business/actions";
import { Field, FormMessage, RadioGroup } from "@/components/form-ui";
import { SubmitButton } from "@/components/submit-button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { initialActionState } from "@/lib/action-state";

export function ReviewForm({ taskId }: { taskId: string }) {
  const [state, action] = useActionState(submitReview, initialActionState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="task_id" value={taskId} />
      <Field label="Rating" name="rating" error={errors.rating}>
        <Select
          id="rating"
          name="rating"
          defaultValue=""
          required
          aria-invalid={Boolean(errors.rating)}
        >
          <option value="" disabled>
            Choose 1 to 5
          </option>
          <option value="5">5 - Excellent</option>
          <option value="4">4 - Good</option>
          <option value="3">3 - Acceptable</option>
          <option value="2">2 - Weak</option>
          <option value="1">1 - Poor</option>
        </Select>
      </Field>
      <RadioGroup
        legend="Was the delivery accepted within the agreed scope?"
        name="accepted_in_scope"
        options={[
          { value: "yes", label: "Yes" },
          { value: "no", label: "No" },
        ]}
        error={errors.accepted_in_scope}
      />
      <Field label="Comment (optional)" name="comment" error={errors.comment}>
        <Textarea id="comment" name="comment" maxLength={1000} />
      </Field>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="share_permission" className="mt-0.5 size-4" />
        <span>
          Allow SkillDay to show this completed task, the student&apos;s name and your review
          on a public completion record page.
        </span>
      </label>
      <FormMessage state={state} />
      <SubmitButton pendingLabel="Saving review...">Submit review</SubmitButton>
    </form>
  );
}
