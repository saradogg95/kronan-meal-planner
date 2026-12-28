"use client";

import { useEffect, useState } from "react";

import type { ProductCategory } from "@/lib/kronan/types";

interface CategoryState {
  data: ProductCategory[] | null;
  error: string | null;
}

export function useProductCategories() {
  const [state, setState] = useState<CategoryState>({
    data: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const response = await fetch(
          "/api/kronan/categories",
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("Unable to load categories");
        }

        const data: ProductCategory[] =
          await response.json();

        if (!controller.signal.aborted) {
          setState({ data, error: null });
        }
      } catch {
        if (!controller.signal.aborted) {
          setState({
            data: null,
            error: "Ekki tókst að sækja vöruflokka.",
          });
        }
      }
    }

    void loadCategories();

    return () => controller.abort();
  }, []);

  return {
    categories: state.data,
    loading: state.data === null && state.error === null,
    error: state.error,
  };
}
