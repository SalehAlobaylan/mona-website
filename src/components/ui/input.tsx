import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-11 w-full rounded-[9px] border-[1.5px] border-border bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-ink placeholder:text-[#8A97AC] transition-all focus:border-navy focus:bg-white focus:outline-none focus:ring-3 focus:ring-navy/10 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";

export { Input };
