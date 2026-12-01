"use client";

import { useActionState, useTransition, type FormEvent } from "react";
import { initialActionState, type ActionState } from "@/lib/action-state";

/**
 * Connects a form to a server action while keeping what the user typed.
 * React clears uncontrolled fields after a function `action`, which would wipe
 * the form on every validation error, so the submit is handled here instead.
 */
export function useServerForm(
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>,
) {
  const [state, formAction, actionPending] = useActionState(
    action,
    initialActionState,
  );
  const [transitionPending, startTransition] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return { state, onSubmit, pending: actionPending || transitionPending };
}
