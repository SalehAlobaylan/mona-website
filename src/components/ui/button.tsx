import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-navy text-white shadow-sm hover:bg-navy-deep hover:-translate-y-0.5 hover:shadow-md",
        sand: "bg-sand text-navy font-bold hover:bg-sand-deep hover:-translate-y-0.5",
        outline:
          "border border-navy/25 bg-transparent text-navy hover:border-navy hover:bg-navy/5",
        outlineLight:
          "border border-sand/35 bg-white/5 text-white hover:border-sand hover:bg-sand/15",
        whatsapp:
          "bg-[#1B7A43] text-white hover:bg-[#146335] hover:-translate-y-0.5",
        ghost: "text-ink-secondary hover:bg-navy/5 hover:text-navy",
      },
      size: {
        default: "h-11 px-5 py-2.5",
        sm: "h-9 px-3.5 text-xs",
        lg: "h-12 px-7 text-[15px] rounded-[10px]",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
