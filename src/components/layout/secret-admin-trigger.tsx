"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

const REQUIRED_TAPS = 5;
const WINDOW_MS = 3000;

export function SecretAdminTrigger({
  licenseNumber,
}: {
  licenseNumber: string;
}) {
  const router = useRouter();
  const tapTimestamps = React.useRef<number[]>([]);

  // Desktop shortcut: Alt + Shift + M (Option + Shift + M on Mac)
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && e.code === "KeyM") {
        e.preventDefault();
        router.push("/admin");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  function handleTap() {
    const now = Date.now();
    tapTimestamps.current = tapTimestamps.current.filter(
      (t) => now - t < WINDOW_MS
    );
    tapTimestamps.current.push(now);

    if (tapTimestamps.current.length >= REQUIRED_TAPS) {
      tapTimestamps.current = [];
      router.push("/admin");
    }
  }

  return (
    <span
      onClick={handleTap}
      className="inline-flex items-center rounded-lg border border-sand/20 bg-sand/10 px-3.5 py-1.5 text-xs font-semibold text-sand select-none"
    >
      رقم الترخيص: {licenseNumber}
    </span>
  );
}
