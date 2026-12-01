"use client";

import { useActionState } from "react";
import { submitFeedback } from "@/app/feedback/actions";
import { Field, FormMessage, RadioGroup } from "@/components/form-ui";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { initialActionState } from "@/lib/action-state";

const YES_NO = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

export function FeedbackForm() {
  const [state, action] = useActionState(submitFeedback, initialActionState);
  const errors = state.fieldErrors ?? {};

  if (state.success) {
    return (
      <div role="status" className="space-y-2 rounded-xl border bg-green-50 p-6 text-green-900">
        <p className="text-lg font-semibold">Thank you!</p>
        <p className="text-sm">
          Your feedback was saved. It helps the team make SkillDay clearer for the next
          person.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4" noValidate>
      <Field label="Your name (optional)" name="tester_name" error={errors.tester_name}>
        <Input id="tester_name" name="tester_name" autoComplete="name" />
      </Field>
      <Field label="I tested SkillDay as a" name="tester_role" error={errors.tester_role}>
        <Select
          id="tester_role"
          name="tester_role"
          defaultValue=""
          required
          aria-invalid={Boolean(errors.tester_role)}
        >
          <option value="" disabled>
            Choose your role
          </option>
          <option value="student">Student</option>
          <option value="business">Business owner</option>
          <option value="other">Other</option>
        </Select>
      </Field>
      <Field
        label="How clear was it what to do? (1 = very unclear, 5 = very clear)"
        name="clarity_score"
        error={errors.clarity_score}
      >
        <Select
          id="clarity_score"
          name="clarity_score"
          defaultValue=""
          required
          aria-invalid={Boolean(errors.clarity_score)}
        >
          <option value="" disabled>
            Choose 1 to 5
          </option>
          {[1, 2, 3, 4, 5].map((score) => (
            <option key={score} value={score}>
              {score}
            </option>
          ))}
        </Select>
      </Field>
      <RadioGroup
        legend="Would you use SkillDay again?"
        name="would_use"
        options={YES_NO}
        error={errors.would_use}
      />
      <RadioGroup
        legend="Would you pay for it (as a business) or accept the fee (as a student)?"
        name="would_pay"
        options={YES_NO}
        error={errors.would_pay}
      />
      <Field label="What was confusing? (optional)" name="confusing" error={errors.confusing}>
        <Textarea id="confusing" name="confusing" maxLength={1500} />
      </Field>
      <Field label="Suggestions (optional)" name="suggestions" error={errors.suggestions}>
        <Textarea id="suggestions" name="suggestions" maxLength={1500} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton pendingLabel="Sending...">Send feedback</SubmitButton>
    </form>
  );
}
