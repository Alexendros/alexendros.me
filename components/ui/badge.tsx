import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

/* Badge · Patrón axds §9.3 + estados semánticos.
   Sin hover por opacidad; tokens success/warning/danger/info. */

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden [border-radius:var(--ax-radius-full)] border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap [transition:background-color_var(--ax-duration-fast)_var(--ax-ease-out-expo),color_var(--ax-duration-fast)_var(--ax-ease-out-expo),border-color_var(--ax-duration-fast)_var(--ax-ease-out-expo)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--ax-ring)] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        outline: "border-border text-foreground [a]:hover:bg-muted",
        ghost: "text-muted-foreground [a]:hover:bg-muted [a]:hover:text-foreground",
        success:
          "[background:var(--ax-success-bg)] [color:var(--ax-success-fg)] [border-color:var(--ax-success-border)]",
        warning:
          "[background:var(--ax-warning-bg)] [color:var(--ax-warning-fg)] [border-color:var(--ax-warning-border)]",
        destructive:
          "[background:var(--ax-danger-bg)] [color:var(--ax-danger-fg)] [border-color:var(--ax-danger-border)]",
        info: "[background:var(--ax-info-bg)] [color:var(--ax-info-fg)] [border-color:var(--ax-info-border)]",
        link: "text-primary underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const dsBadgeClass: Record<NonNullable<VariantProps<typeof badgeVariants>["variant"]>, string> = {
  default: "ds-badge",
  secondary: "ds-badge",
  outline: "ds-badge",
  ghost: "ds-badge",
  success: "ds-badge ds-badge--success",
  warning: "ds-badge ds-badge--warning",
  destructive: "ds-badge ds-badge--danger",
  info: "ds-badge ds-badge--info",
  link: "ds-badge",
};

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";
  const resolvedVariant = variant ?? "default";

  return (
    <Comp
      data-slot="badge"
      data-variant={resolvedVariant}
      className={cn(
        dsBadgeClass[resolvedVariant],
        badgeVariants({ variant: resolvedVariant }),
        className,
      )}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
