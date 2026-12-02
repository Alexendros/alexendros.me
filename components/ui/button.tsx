import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

/* Button · Patrón axds §8.2
   - Hover y active de default/destructive: token sólido, sin mezcla con blanco
   - Focus-visible: outline 2px solid var(--ax-ring), offset 2px
   - Radius: --ax-radius-md
   - Transitions: --ax-duration-fast --ax-ease-out-expo */

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center [border-radius:var(--ax-radius-md)] border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap select-none [transition:background-color_var(--ax-duration-fast)_var(--ax-ease-out-expo),color_var(--ax-duration-fast)_var(--ax-ease-out-expo),border-color_var(--ax-duration-fast)_var(--ax-ease-out-expo),box-shadow_var(--ax-duration-base)_var(--ax-ease-out-expo),transform_var(--ax-duration-fast)_var(--ax-ease-out-expo)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--ax-ring)] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "btn-sheen bg-primary text-primary-foreground hover:[background:var(--ax-primary-hover)] active:[background:var(--ax-primary-hover)]",
        outline:
          "border-border bg-transparent text-foreground hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:[background:color-mix(in_oklab,var(--secondary)_92%,white_8%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        destructive:
          "bg-destructive text-destructive-foreground hover:[background:var(--ax-destructive-hover)] active:[background:var(--ax-destructive-hover)]",
        link: "text-[var(--ax-accent)] underline underline-offset-4 decoration-[var(--ax-accent)]",
      },
      size: {
        default:
          "h-11 gap-1.5 px-4 in-data-[slot=button-group]:[border-radius:var(--ax-radius-sm)] has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-6 gap-1 [border-radius:var(--ax-radius-sm)] px-2 text-xs in-data-[slot=button-group]:[border-radius:var(--ax-radius-sm)] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 [border-radius:var(--ax-radius-md)] px-2.5 in-data-[slot=button-group]:[border-radius:var(--ax-radius-sm)] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
        lg: "h-12 gap-2 px-6 text-base has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5",
        icon: "size-11 active:translate-y-px",
        "icon-xs":
          "size-6 [border-radius:var(--ax-radius-sm)] in-data-[slot=button-group]:[border-radius:var(--ax-radius-sm)] [&_svg:not([class*='size-'])]:size-3 active:translate-y-px",
        "icon-sm":
          "size-8 [border-radius:var(--ax-radius-md)] in-data-[slot=button-group]:[border-radius:var(--ax-radius-sm)] active:translate-y-px",
        "icon-lg": "size-10 active:translate-y-px",
        touch:
          "h-11 gap-1.5 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        "icon-touch": "size-11 active:translate-y-px",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

const dsVariantClass: Record<
  NonNullable<VariantProps<typeof buttonVariants>["variant"]>,
  string
> = {
  default: "ds-button",
  outline: "ds-button ds-button--outline",
  secondary: "ds-button ds-button--secondary",
  ghost: "ds-button ds-button--ghost",
  destructive: "ds-button ds-button--destructive",
  link: "ds-button ds-button--link",
};

const dsSizeClass: Record<NonNullable<VariantProps<typeof buttonVariants>["size"]>, string> = {
  default: "ds-button--lg",
  xs: "ds-button--sm",
  sm: "ds-button--sm",
  lg: "ds-button--lg",
  icon: "ds-button--icon",
  "icon-xs": "ds-button--icon ds-button--sm",
  "icon-sm": "ds-button--icon ds-button--sm",
  "icon-lg": "ds-button--icon",
  touch: "ds-button--lg",
  "icon-touch": "ds-button--icon ds-button--lg",
};

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";
  const resolvedVariant = variant ?? "default";
  const resolvedSize = size ?? "default";
  const dsSize = resolvedVariant === "link" ? "" : dsSizeClass[resolvedSize];

  return (
    <Comp
      data-slot="button"
      data-variant={resolvedVariant}
      data-size={resolvedSize}
      className={cn(
        dsVariantClass[resolvedVariant],
        dsSize,
        buttonVariants({ variant: resolvedVariant, size: resolvedSize, className }),
      )}
      {...props}
    />
  );
}

export { Button };
