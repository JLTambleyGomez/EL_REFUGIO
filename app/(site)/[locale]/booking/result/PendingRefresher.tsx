"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Mientras el pago está pendiente, refresca la página para mostrar el resultado cuando llegue el webhook. */
export default function PendingRefresher({ intervalMs = 4000, maxAttempts = 60 }: { intervalMs?: number; maxAttempts?: number }) {
  const router = useRouter();

  useEffect(() => {
    let attempts = 0;
    const id = setInterval(() => {
      attempts += 1;
      if (attempts > maxAttempts) {
        clearInterval(id);
        return;
      }
      router.refresh();
    }, intervalMs);
    return () => clearInterval(id);
  }, [router, intervalMs, maxAttempts]);

  return null;
}
