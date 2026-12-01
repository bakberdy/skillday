"use client";

import { useState } from "react";
import { signup } from "@/app/auth/actions";
import { Field, FormMessage } from "@/components/form-ui";
import { SubmitButton } from "@/components/submit-button";
import { useServerForm } from "@/components/forms/use-server-form";
import { Input } from "@/components/ui/input";

export function SignupForm({ defaultRole }: { defaultRole: "student" | "business" }) {
  const { state, onSubmit, pending } = useServerForm(signup);
  const [role, setRole] = useState<"student" | "business">(defaultRole);

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">I am a</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="role"
              value="student"
              checked={role === "student"}
              onChange={() => setRole("student")}
              className="size-4"
            />
            Student
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="role"
              value="business"
              checked={role === "business"}
              onChange={() => setRole("business")}
              className="size-4"
            />
            Business owner
          </label>
        </div>
        {state.fieldErrors?.role && (
          <p role="alert" className="text-xs text-red-700">
            {state.fieldErrors.role}
          </p>
        )}
      </fieldset>

      <Field label="Full name" name="full_name" error={state.fieldErrors?.full_name}>
        <Input
          id="full_name"
          name="full_name"
          autoComplete="name"
          required
          aria-invalid={Boolean(state.fieldErrors?.full_name)}
        />
      </Field>

      {role === "student" ? (
        <Field
          label="University (optional)"
          name="university"
          error={state.fieldErrors?.university}
        >
          <Input id="university" name="university" placeholder="e.g. SDU" />
        </Field>
      ) : (
        <Field
          label="Business name"
          name="business_name"
          error={state.fieldErrors?.business_name}
        >
          <Input
            id="business_name"
            name="business_name"
            required
            aria-invalid={Boolean(state.fieldErrors?.business_name)}
          />
        </Field>
      )}

      <Field label="Email" name="email" error={state.fieldErrors?.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={Boolean(state.fieldErrors?.email)}
        />
      </Field>
      <Field
        label="Password"
        name="password"
        hint="At least 8 characters."
        error={state.fieldErrors?.password}
      >
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          aria-invalid={Boolean(state.fieldErrors?.password)}
        />
      </Field>
      <FormMessage state={state} />
      <SubmitButton pending={pending} className="w-full" pendingLabel="Creating account...">
        Create account
      </SubmitButton>
    </form>
  );
}
