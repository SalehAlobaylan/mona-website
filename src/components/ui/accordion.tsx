"use client";

import * as React from "react";
import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function Accordion({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <BaseAccordion.Root
      className={cn("flex flex-col gap-3.5", className)}
    >
      {children}
    </BaseAccordion.Root>
  );
}

export function AccordionItem({
  value,
  question,
  answer,
}: {
  value: string;
  question: string;
  answer: string;
}) {
  return (
    <BaseAccordion.Item
      value={value}
      className="overflow-hidden rounded-2xl border border-border bg-white transition-colors data-[open]:border-gold data-[open]:shadow-xs"
    >
      <BaseAccordion.Header>
        <BaseAccordion.Trigger className="group flex w-full items-center justify-between gap-4 px-6 py-5 text-right text-base font-bold text-navy cursor-pointer">
          <span>{question}</span>
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sand-light text-navy transition-transform duration-200 group-data-[panel-open]:rotate-180 group-data-[panel-open]:bg-navy group-data-[panel-open]:text-sand">
            <ChevronDown className="h-4 w-4" />
          </span>
        </BaseAccordion.Trigger>
      </BaseAccordion.Header>
      <BaseAccordion.Panel className="overflow-hidden text-sm leading-8 text-ink-secondary">
        <div className="px-6 pb-5 pt-0">{answer}</div>
      </BaseAccordion.Panel>
    </BaseAccordion.Item>
  );
}
