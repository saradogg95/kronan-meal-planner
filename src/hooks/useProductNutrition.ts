
"use client";

import { useEffect, useState } from "react";

import type {
  NutritionBySku,
} from "@/lib/kronan/models";

interface NutritionState {
  key: string;
  data: NutritionBySku;
  error: string | null;
}

export function useProductNutrition(
  skus: string[]
) {
  const requestKey = JSON.stringify(
    [...new Set(skus)].sort()
  );

  const hasProducts = skus.length > 0;

  const [result, setResult] =
    useState<NutritionState | null>(null);

  useEffect(() => {
    if (!hasProducts) {
      return;
    }

    const controller = new AbortController();

    async function loadNutrition() {
      try {
        const response = await fetch(
          "/api/kronan/products/nutrition",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              skus: JSON.parse(requestKey),
            }),
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error(
            "Ekki tókst að sækja næringarupplýsingar."
          );
        }

        const data: NutritionBySku =
          await response.json();

        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            data,
            error: null,
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            data: {},
            error:
              "Ekki tókst að sækja næringarupplýsingar.",
          });
        }
      }
    }

    void loadNutrition();

    return () => {
      controller.abort();
    };
  }, [requestKey, hasProducts]);

  const currentResult =
    hasProducts && result?.key === requestKey
      ? result
      : null;

  return {
    nutrition: currentResult?.data ?? {},

    loading:
      hasProducts && currentResult === null,

    error: currentResult?.error ?? null,
  };
}
