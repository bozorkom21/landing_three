import type { ComponentPropsWithRef } from "react";
import { cn } from "@/lib/cn";

type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: "primary" | "outline";
};

export function Button({ variant = "primary", type = "button", className, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--ds-radius-sm)] px-4 font-medium",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ds-text)]",
        "transition-opacity duration-[var(--ds-motion-fast)] hover:opacity-85 disabled:pointer-events-none disabled:opacity-50",
        variant === "primary"
          ? "bg-[var(--ds-primary)] text-[var(--ds-on-primary)]"
          : "border border-[var(--ds-border)] bg-transparent text-[var(--ds-text)]",
        className,
      )}
      {...props}
    />
  );
}
