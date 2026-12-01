"use client";

import { useActionState } from "react";
import { updateBusinessProfile } from "@/app/business/actions";
import { Field, FormMessage } from "@/components/form-ui";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { initialActionState } from "@/lib/action-state";
import type { Profile } from "@/lib/auth";

export function BusinessProfileForm({ profile }: { profile: Profile }) {
  const [state, action] = useActionState(updateBusinessProfile, initialActionState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} className="space-y-4" noValidate>
      <Field label="Your name" name="full_name" error={errors.full_name}>
        <Input
          id="full_name"
          name="full_name"
          defaultValue={profile.full_name}
          required
          aria-invalid={Boolean(errors.full_name)}
        />
      </Field>
      <Field label="Business name" name="business_name" error={errors.business_name}>
        <Input
          id="business_name"
          name="business_name"
          defaultValue={profile.business_name ?? ""}
          required
          aria-invalid={Boolean(errors.business_name)}
        />
      </Field>
      <FormMessage state={state} />
      <SubmitButton pendingLabel="Saving...">Save profile</SubmitButton>
    </form>
  );
}
