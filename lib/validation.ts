import { z } from "zod";
import { MAX_HOURS, MIN_HOURS, SKILL_CATEGORIES } from "@/lib/constants";
import { todayIso } from "@/lib/dates";

const requiredText = (label: string, max: number) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be at most ${max} characters`);

const optionalText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be at most ${max} characters`)
    .optional()
    .transform((value) => (value ? value : null));

const httpUrl = (label: string) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(500, `${label} is too long`)
    .refine((value) => {
      try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    }, `${label} must be a valid link starting with https://`);

const skillCategory = z.enum(SKILL_CATEGORIES, {
  error: "Choose a skill category",
});

const yesNo = (label: string) =>
  z
    .enum(["yes", "no"], { error: `${label}: choose yes or no` })
    .transform((value) => value === "yes");

const checkbox = z
  .string()
  .optional()
  .transform((value) => value === "on" || value === "true");

export const emailSchema = z
  .string({ error: "Email is required" })
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address"));

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ error: "Password is required" }).min(1, "Password is required"),
  next: z.string().optional(),
});

export const signupSchema = z
  .object({
    role: z.enum(["student", "business"], {
      error: "Choose whether you are a student or a business",
    }),
    full_name: requiredText("Full name", 100),
    email: emailSchema,
    password: z
      .string({ error: "Password is required" })
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password must be at most 72 characters"),
    university: optionalText("University", 120),
    business_name: optionalText("Business name", 120),
  })
  .superRefine((value, ctx) => {
    if (value.role === "business" && !value.business_name) {
      ctx.addIssue({
        code: "custom",
        path: ["business_name"],
        message: "Business name is required",
      });
    }
  });

export const studentProfileSchema = z.object({
  full_name: requiredText("Full name", 100),
  university: optionalText("University", 120),
  skill_category: skillCategory,
  skill_sample_url: httpUrl("Work sample link"),
  bio: optionalText("Bio", 600),
  availability: optionalText("Availability", 200),
  telegram_username: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value.replace(/^@/, "") : null))
    .refine(
      (value) => value === null || /^[A-Za-z0-9_]{5,32}$/.test(value),
      "Telegram username must be 5-32 letters, digits or underscores",
    ),
});

export const businessProfileSchema = z.object({
  full_name: requiredText("Full name", 100),
  business_name: requiredText("Business name", 120),
});

export const taskSchema = z.object({
  title: requiredText("Title", 120),
  skill_category: skillCategory,
  deliverable: requiredText("Deliverable", 1000),
  inputs: optionalText("Inputs provided", 1000),
  review_criteria: requiredText("Review criteria", 1000),
  est_hours: z.coerce
    .number({ error: "Estimated hours must be a number" })
    .int("Estimated hours must be a whole number")
    .min(MIN_HOURS, `Estimated hours must be between ${MIN_HOURS} and ${MAX_HOURS}`)
    .max(MAX_HOURS, `Estimated hours must be between ${MIN_HOURS} and ${MAX_HOURS}`),
  student_pay_kzt: z.coerce
    .number({ error: "Student pay must be a number" })
    .int("Student pay must be a whole number of KZT")
    .min(1, "Student pay must be greater than 0")
    .max(10_000_000, "Student pay is too large"),
  deadline: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : null))
    .refine(
      (value) => value === null || /^\d{4}-\d{2}-\d{2}$/.test(value),
      "Enter a valid deadline date",
    )
    .refine(
      (value) => value === null || value > todayIso(),
      "Deadline must be in the future",
    ),
});

export const applicationSchema = z.object({
  task_id: z.uuid("Invalid task"),
  message: optionalText("Message", 600),
});

export const deliverySchema = z.object({
  task_id: z.uuid("Invalid task"),
  link: httpUrl("Delivery link"),
  note: optionalText("Note", 1000),
});

export const reviewSchema = z.object({
  task_id: z.uuid("Invalid task"),
  rating: z.coerce
    .number({ error: "Choose a rating from 1 to 5" })
    .int()
    .min(1, "Choose a rating from 1 to 5")
    .max(5, "Choose a rating from 1 to 5"),
  accepted_in_scope: yesNo("Accepted within scope"),
  comment: optionalText("Comment", 1000),
  share_permission: checkbox,
});

export const feedbackSchema = z.object({
  tester_name: optionalText("Name", 100),
  tester_role: z.enum(["student", "business", "other"], {
    error: "Choose your role",
  }),
  clarity_score: z.coerce
    .number({ error: "Choose a clarity score from 1 to 5" })
    .int()
    .min(1, "Choose a clarity score from 1 to 5")
    .max(5, "Choose a clarity score from 1 to 5"),
  would_use: yesNo("Would you use SkillDay"),
  would_pay: yesNo("Would you pay"),
  confusing: optionalText("This field", 1500),
  suggestions: optionalText("Suggestions", 1500),
});

export const idSchema = z.object({ id: z.uuid("Invalid id") });

/** Reads every field of a form into a plain object, dropping File values. */
export function formToObject(formData: FormData): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") result[key] = value;
  }
  return result;
}

export type FieldErrors = Record<string, string>;

export type ParseResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors: FieldErrors };

/** Validates a form with a zod schema and returns the first message plus per-field messages. */
export function parseForm<S extends z.ZodType>(
  schema: S,
  formData: FormData,
): ParseResult<z.output<S>> {
  const result = schema.safeParse(formToObject(formData));
  if (result.success) return { ok: true, data: result.data };

  const fieldErrors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!(key in fieldErrors)) fieldErrors[key] = issue.message;
  }
  const first = result.error.issues[0]?.message ?? "Please check the form";
  return { ok: false, error: first, fieldErrors };
}
