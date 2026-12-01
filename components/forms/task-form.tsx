"use client";

import { useState } from "react";
import { createTask } from "@/app/business/actions";
import { Field, FormMessage } from "@/components/form-ui";
import { PriceBreakdown } from "@/components/price-breakdown";
import { SubmitButton } from "@/components/submit-button";
import { useServerForm } from "@/components/forms/use-server-form";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { MAX_HOURS, MIN_HOURS, SKILL_CATEGORIES } from "@/lib/constants";
import { computePricing } from "@/lib/pricing";

export function TaskForm({ minDeadline }: { minDeadline: string }) {
  const { state, onSubmit, pending } = useServerForm(createTask);
  const [pay, setPay] = useState("");
  const errors = state.fieldErrors ?? {};

  const payNumber = Number(pay);
  const validPay = Number.isInteger(payNumber) && payNumber > 0;

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Field label="Task title" name="title" error={errors.title}>
        <Input
          id="title"
          name="title"
          maxLength={120}
          required
          aria-invalid={Boolean(errors.title)}
        />
      </Field>
      <Field label="Skill category" name="skill_category" error={errors.skill_category}>
        <Select
          id="skill_category"
          name="skill_category"
          defaultValue=""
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
        label="Deliverable"
        name="deliverable"
        hint="What exactly should the student hand over?"
        error={errors.deliverable}
      >
        <Textarea
          id="deliverable"
          name="deliverable"
          maxLength={1000}
          required
          aria-invalid={Boolean(errors.deliverable)}
        />
      </Field>
      <Field
        label="Inputs provided (optional)"
        name="inputs"
        hint="Files, links, logins or data you will give the student."
        error={errors.inputs}
      >
        <Textarea id="inputs" name="inputs" maxLength={1000} />
      </Field>
      <Field
        label="Review criteria"
        name="review_criteria"
        hint="How will you decide the work is accepted?"
        error={errors.review_criteria}
      >
        <Textarea
          id="review_criteria"
          name="review_criteria"
          maxLength={1000}
          required
          aria-invalid={Boolean(errors.review_criteria)}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label={`Estimated hours (${MIN_HOURS}-${MAX_HOURS})`}
          name="est_hours"
          error={errors.est_hours}
        >
          <Input
            id="est_hours"
            name="est_hours"
            type="number"
            inputMode="numeric"
            min={MIN_HOURS}
            max={MAX_HOURS}
            step={1}
            required
            aria-invalid={Boolean(errors.est_hours)}
          />
        </Field>
        <Field label="Student pay (KZT)" name="student_pay_kzt" error={errors.student_pay_kzt}>
          <Input
            id="student_pay_kzt"
            name="student_pay_kzt"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={pay}
            onChange={(event) => setPay(event.target.value)}
            required
            aria-invalid={Boolean(errors.student_pay_kzt)}
          />
        </Field>
      </div>
      <Field label="Deadline (optional)" name="deadline" error={errors.deadline}>
        <Input
          id="deadline"
          name="deadline"
          type="date"
          min={minDeadline}
          aria-invalid={Boolean(errors.deadline)}
        />
      </Field>

      <div aria-live="polite" className="space-y-1">
        <p className="text-sm font-medium">Price breakdown</p>
        {validPay ? (
          <PriceBreakdown pricing={computePricing(payNumber)} />
        ) : (
          <p className="text-sm text-muted-foreground">
            Enter the student pay to see the service fee and your total.
          </p>
        )}
      </div>

      <FormMessage state={state} />
      <SubmitButton pending={pending} pendingLabel="Posting...">Post task</SubmitButton>
    </form>
  );
}
