import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[96px] w-full rounded-[9px] border-[1.5px] border-border bg-[#FAFBFD] px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-[#8A97AC] transition-all focus:border-navy focus:bg-white focus:outline-none focus:ring-3 focus:ring-navy/10 disabled:cursor-not-allowed disabled:opacity-50 resize-y",
        className
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
