"use client";

import { useEffect, useState } from "react";

import type { ProductDetail } from "@/lib/kronan/types";

interface DetailState {
  key: string;
  data: Record<string, ProductDetail | null>;
  error: string | null;
}

export function useProductDetails(skus: string[]) {
  const requestKey = JSON.stringify([...new Set(skus)].sort());
  const hasProducts = skus.length > 0;
  const [result, setResult] = useState<DetailState | null>(null);

  useEffect(() => {
    if (!hasProducts) return;

    const controller = new AbortController();

    async function loadDetails() {
      try {
        const response = await fetch("/api/kronan/products/details", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ skus: JSON.parse(requestKey) }),
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) throw new Error("details");
        const data = await response.json() as Record<string, ProductDetail | null>;
        if (!controller.signal.aborted) {
          setResult({ key: requestKey, data, error: null });
        }
      } catch {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            data: {},
            error: "Ekki tókst að sækja innihaldsupplýsingar.",
          });
        }
      }
    }

    void loadDetails();
    return () => controller.abort();
  }, [requestKey, hasProducts]);

  const current = hasProducts && result?.key === requestKey ? result : null;
  return {
    details: current?.data ?? {},
    loading: hasProducts && current === null,
    error: current?.error ?? null,
  };
}
