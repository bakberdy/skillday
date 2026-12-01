"use client";

import { useActionState } from "react";
import { updateStudentProfile } from "@/app/student/actions";
import { Field, FormMessage } from "@/components/form-ui";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { initialActionState } from "@/lib/action-state";
import { SKILL_CATEGORIES } from "@/lib/constants";
import type { Profile } from "@/lib/auth";

export function StudentProfileForm({ profile }: { profile: Profile }) {
  const [state, action] = useActionState(updateStudentProfile, initialActionState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} className="space-y-4" noValidate>
      <Field label="Full name" name="full_name" error={errors.full_name}>
        <Input
          id="full_name"
          name="full_name"
          defaultValue={profile.full_name}
          required
          aria-invalid={Boolean(errors.full_name)}
        />
      </Field>
      <Field label="University (optional)" name="university" error={errors.university}>
        <Input id="university" name="university" defaultValue={profile.university ?? ""} />
      </Field>
      <Field label="Skill category" name="skill_category" error={errors.skill_category}>
        <Select
          id="skill_category"
          name="skill_category"
          defaultValue={profile.skill_category ?? ""}
          required
          aria-invalid={Boolean(errors.skill_category)}
        >
          <option value="" disabled>
            Choose a category
          </option>
          {SKILL_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </Select>
      </Field>
      <Field
        label="Work sample link"
        name="skill_sample_url"
        hint="A public link to something you made, for example a Google Sheet, a Notion page or a website."
        error={errors.skill_sample_url}
      >
        <Input
          id="skill_sample_url"
          name="skill_sample_url"
          type="url"
          inputMode="url"
          placeholder="https://"
          defaultValue={profile.skill_sample_url ?? ""}
          required
          aria-invalid={Boolean(errors.skill_sample_url)}
        />
      </Field>
      <Field label="Short bio (optional)" name="bio" error={errors.bio}>
        <Textarea id="bio" name="bio" defaultValue={profile.bio ?? ""} maxLength={600} />
      </Field>
      <Field
        label="Weekly availability (optional)"
        name="availability"
        hint="For example: weekday evenings, about 6 hours per week."
        error={errors.availability}
      >
        <Input
          id="availability"
          name="availability"
          defaultValue={profile.availability ?? ""}
        />
      </Field>
      <Field
        label="Telegram username (optional)"
        name="telegram_username"
        error={errors.telegram_username}
      >
        <Input
          id="telegram_username"
          name="telegram_username"
          placeholder="@username"
          defaultValue={profile.telegram_username ? `@${profile.telegram_username}` : ""}
          aria-invalid={Boolean(errors.telegram_username)}
        />
      </Field>
      <FormMessage state={state} />
      <SubmitButton pendingLabel="Saving...">Save profile</SubmitButton>
    </form>
  );
}
