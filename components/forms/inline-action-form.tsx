"use client";

import { useActionState, type ComponentProps } from "react";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { initialActionState, type ActionState } from "@/lib/action-state";

/**
 * A small form with one button that calls a server action with hidden fields,
 * optionally asking for confirmation, and shows any error next to the button.
 */
export function InlineActionForm({
  action,
  fields,
  label,
  confirmMessage,
  variant = "default",
  size = "default",
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  fields: Record<string, string>;
  label: string;
  confirmMessage?: string;
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
}) {
  const [state, formAction, pending] = useActionState(action, initialActionState);

  return (
    <form action={formAction} className="inline-flex flex-col items-start gap-1">
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {confirmMessage ? (
        <ConfirmSubmit message={confirmMessage} variant={variant} size={size}>
          {label}
        </ConfirmSubmit>
      ) : (
        <SubmitButton pending={pending} variant={variant} size={size} pendingLabel="Working...">
          {label}
        </SubmitButton>
      )}
      {state.error && (
        <p role="alert" className="max-w-xs text-xs text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
