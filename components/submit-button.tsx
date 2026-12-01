"use client";

import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

export function SubmitButton({
  children,
  pending,
  pendingLabel = "Saving...",
  ...props
}: ComponentProps<typeof Button> & { pending: boolean; pendingLabel?: string }) {
  return (
    <Button type="submit" disabled={pending} {...props}>
      {pending ? pendingLabel : children}
    </Button>
  );
}
