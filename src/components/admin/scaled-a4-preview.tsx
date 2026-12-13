"use client";

import * as React from "react";
import { Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/utils";

const A4_WIDTH_PX = 794; // 210mm at 96 DPI
const A4_MIN_HEIGHT_PX = 1123; // 297mm at 96 DPI

export function ScaledA4Preview({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const sheetRef = React.useRef<HTMLDivElement>(null);

  const [containerWidth, setContainerWidth] = React.useState<number>(A4_WIDTH_PX);
  const [sheetSize, setSheetSize] = React.useState({
    width: A4_WIDTH_PX,
    height: A4_MIN_HEIGHT_PX,
  });
  const [zoomMode, setZoomMode] = React.useState<"fit" | "manual">("fit");
  const [manualScale, setManualScale] = React.useState<number>(1);
  const [fullscreen, setFullscreen] = React.useState(false);

  // Observe available viewport width
  React.useEffect(() => {
    const el = viewportRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const update = () => {
      const next = el.clientWidth;
      if (next > 0) setContainerWidth(next);
    };
    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [fullscreen]);

  // Observe actual rendered A4 sheet dimensions (handles multi-page / growing height)
  React.useEffect(() => {
    const el = sheetRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const update = () => {
      const w = el.offsetWidth || A4_WIDTH_PX;
      const h = el.offsetHeight || A4_MIN_HEIGHT_PX;
      setSheetSize((prev) =>
        prev.width === w && prev.height === h ? prev : { width: w, height: h }
      );
    };
    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [children]);

  // Close fullscreen on Escape
  React.useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  const fitScale = Math.min(
    1,
    Math.max(0.32, (containerWidth - 4) / (sheetSize.width || A4_WIDTH_PX))
  );
  const activeScale = zoomMode === "fit" ? fitScale : manualScale;
  const scaledWidth = Math.ceil(sheetSize.width * activeScale);
  const scaledHeight = Math.ceil(sheetSize.height * activeScale);
  const displayPercent = Math.round(activeScale * 100);

  function handleZoomIn() {
    const next = Math.min(1.25, Math.round((activeScale + 0.15) * 100) / 100);
    setZoomMode("manual");
    setManualScale(next);
  }

  function handleZoomOut() {
    const next = Math.max(0.35, Math.round((activeScale - 0.15) * 100) / 100);
    setZoomMode("manual");
    setManualScale(next);
  }

  function handleFit() {
    setZoomMode("fit");
  }

  function handleActualSize() {
    setZoomMode("manual");
    setManualScale(1);
  }

  return (
    <div
      className={cn(
        fullscreen
          ? "fixed inset-0 z-50 flex flex-col bg-slate-200/95 backdrop-blur-xs p-3 sm:p-5 print:static print:bg-white print:p-0"
          : "w-full",
        className
      )}
    >
      {/* Mobile / Tablet / Fullscreen Preview Toolbar */}
      <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-white px-3 py-2 shadow-2xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="تصغير المعاينة"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-canvas text-navy hover:border-navy cursor-pointer"
          >
            <ZoomOut className="h-4 w-4" />
          </button>

          <span
            dir="ltr"
            className="min-w-[52px] text-center font-mono text-xs font-bold text-navy"
          >
            {displayPercent}%
          </span>

          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="تكبير المعاينة"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-canvas text-navy hover:border-navy cursor-pointer"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleFit}
            className={cn(
              "inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-bold transition-colors cursor-pointer",
              zoomMode === "fit"
                ? "bg-navy text-white"
                : "border border-border bg-canvas text-ink-secondary hover:border-navy hover:text-navy"
            )}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>ملاءمة</span>
          </button>

          <button
            type="button"
            onClick={handleActualSize}
            className={cn(
              "inline-flex h-8 items-center rounded-lg px-2.5 text-xs font-bold transition-colors cursor-pointer",
              zoomMode === "manual" && manualScale === 1
                ? "bg-navy text-white"
                : "border border-border bg-canvas text-ink-secondary hover:border-navy hover:text-navy"
            )}
          >
            100%
          </button>

          <button
            type="button"
            onClick={() => setFullscreen((v) => !v)}
            aria-label={fullscreen ? "إغلاق ملء الشاشة" : "معاينة بملء الشاشة"}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-canvas px-2.5 text-xs font-bold text-navy hover:border-navy cursor-pointer"
          >
            {fullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                <span>إغلاق</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                <span className="hidden xs:inline sm:inline">ملء الشاشة</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Responsive Scaling Viewport */}
      <div
        ref={viewportRef}
        className={cn(
          "w-full overflow-x-auto pb-4 print:overflow-visible print:pb-0",
          fullscreen && "flex-1 overflow-y-auto print:overflow-visible print:flex-none"
        )}
      >
        <div
          dir="ltr"
          className="a4-scale-stage relative mx-auto"
          style={{
            width: `${scaledWidth}px`,
            height: `${scaledHeight}px`,
          }}
        >
          <div
            ref={sheetRef}
            dir="rtl"
            className="a4-scale-inner absolute left-0 top-0 origin-top-left"
            style={{
              width: `${sheetSize.width}px`,
              transform: `scale(${activeScale})`,
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
