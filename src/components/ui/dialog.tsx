"use client";

import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Dialog = BaseDialog.Root;
export const DialogTrigger = BaseDialog.Trigger;
export const DialogClose = BaseDialog.Close;

export function DialogContent({
  className,
  title,
  children,
}: {
  className?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className="fixed inset-0 z-50 bg-navy-deep/65 backdrop-blur-xs transition-opacity data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
      <BaseDialog.Popup
        className={cn(
          "fixed top-1/2 left-1/2 z-50 w-[min(92vw,640px)] max-h-[88vh] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-white shadow-2xl border border-navy/10 transition-all data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
          className
        )}
      >
        <div className="flex items-center justify-between gap-4 border-b border-border bg-sand-light px-6 py-4">
          <BaseDialog.Title className="text-lg font-extrabold text-navy">
            {title}
          </BaseDialog.Title>
          <BaseDialog.Close
            aria-label="إغلاق"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-white text-navy hover:bg-navy/5 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </BaseDialog.Close>
        </div>
        <div className="p-6">{children}</div>
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}
