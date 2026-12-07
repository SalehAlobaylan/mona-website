"use client";

import Link from "next/link";
import { ArrowRight, Printer } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

export function PrintToolbar({ docId, docNumber }: { docId: string; docNumber: string }) {
  return (
    <div className="no-print sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur-md px-4 py-3 shadow-xs">
      <div className="mx-auto flex max-w-[210mm] items-center justify-between gap-3">
        <Link
          href={`/admin/documents/${docId}`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة للتعديل</span>
        </Link>

        <span className="text-xs sm:text-sm font-bold text-navy" dir="ltr">
          {docNumber}
        </span>

        <Button
          type="button"
          size="sm"
          onClick={() => window.print()}
        >
          <Printer className="h-4 w-4" />
          <span>طباعة / حفظ كـ PDF</span>
        </Button>
      </div>
    </div>
  );
}
