"use client";

import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";
import { ActionButton } from "@/components/ui/ActionControl";

export function PendingButton({
  children,
  pendingLabel = "Saving…",
  disabled,
  ...props
}: ComponentProps<typeof ActionButton> & { pendingLabel?: string }) {
  const { pending } = useFormStatus();
  return (
    <ActionButton {...props} type="submit" disabled={disabled || pending}>
      {pending ? pendingLabel : children}
    </ActionButton>
  );
}
