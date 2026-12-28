"use client";

import { useState } from "react";

import type { ProductCategory } from "@/lib/kronan/types";

interface CategoryBrowserProps {
  categories: ProductCategory[] | null;
  selectedCategorySlug: string | null;
  loading: boolean;
  error: string | null;
  onSelect: (slug: string | null) => void;
  keyholeSelected: boolean;
  onSelectKeyhole: () => void;
}

function ChevronIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`h-5 w-5 transition-transform ${
        expanded ? "rotate-180" : ""
      }`}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="m5 7.5 5 5 5-5" />
    </svg>
  );
}

export default function CategoryBrowser({
  categories,
  selectedCategorySlug,
  loading,
  error,
  onSelect,
  keyholeSelected,
  onSelectKeyhole,
}: CategoryBrowserProps) {
  const [expandedCategory, setExpandedCategory] =
    useState<string | null | undefined>(undefined);

  const initiallyExpanded = categories?.[0]?.slug;
  const expandedSlug =
    expandedCategory === undefined
      ? initiallyExpanded
      : expandedCategory;

  if (loading) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-border-subtle bg-surface p-4"
      >
        <p className="text-sm text-secondary">
          Sæki vöruflokka...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-danger-border bg-danger-surface p-4"
      >
        <p className="text-sm text-danger">{error}</p>
      </div>
    );
  }

  if (!categories || categories.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface p-4">
        <p className="text-sm text-secondary">
          Engir vöruflokkar fundust.
        </p>
      </div>
    );
  }

  return (
    <nav
      aria-label="Vöruflokkar"
      className="overflow-hidden rounded-2xl border border-border-subtle bg-surface"
    >
      <div className="flex items-center justify-between border-b border-border-subtle px-4 py-4">
        <h3 className="text-base font-semibold text-foreground">
          Vöruflokkar
        </h3>

        {selectedCategorySlug && (
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="text-xs font-medium text-accent-foreground hover:underline"
          >
            Hreinsa
          </button>
        )}
      </div>

      <div className="divide-y divide-border-subtle">
        <button
          type="button"
          aria-pressed={keyholeSelected}
          onClick={onSelectKeyhole}
          className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold transition hover:bg-surface-hover ${
            keyholeSelected
              ? "bg-accent-surface text-accent-foreground"
              : "text-foreground"
          }`}
        >
          <span
            aria-hidden="true"
            className="h-3 w-3 rounded-full bg-accent"
          />
          Skráargatið
        </button>

        {categories.map((category) => {
          const expanded = expandedSlug === category.slug;
          const categorySelected =
            selectedCategorySlug === category.slug;

          return (
            <div key={category.slug}>
              <div className="flex items-center border-b border-border-subtle">
                <button
                  type="button"
                  aria-pressed={categorySelected}
                  onClick={() => onSelect(category.slug)}
                  className={`min-w-0 flex-1 px-4 py-3 text-left text-sm font-semibold transition hover:bg-surface-hover ${
                    categorySelected
                      ? "text-accent-foreground"
                      : "text-foreground"
                  }`}
                >
                  {category.name}
                </button>

                <button
                  type="button"
                  aria-label={`${expanded ? "Loka" : "Opna"} ${category.name}`}
                  aria-expanded={expanded}
                  onClick={() =>
                    setExpandedCategory(
                      expanded ? null : category.slug
                    )
                  }
                  className="px-4 py-3 text-secondary transition hover:bg-surface-hover hover:text-foreground"
                >
                  <ChevronIcon expanded={expanded} />
                </button>
              </div>

              {expanded && (
                <div className="space-y-4 bg-background/40 px-4 py-4">
                  {category.children.map((child) => {
                    const childSelected =
                      selectedCategorySlug === child.slug;

                    return (
                      <div key={child.slug}>
                        <button
                          type="button"
                          aria-pressed={childSelected}
                          onClick={() => onSelect(child.slug)}
                          className={`mb-2 block text-left text-sm font-semibold transition hover:text-accent-foreground ${
                            childSelected
                              ? "text-accent-foreground"
                              : "text-foreground"
                          }`}
                        >
                          {child.name}
                        </button>

                        <div className="space-y-1 border-l border-border pl-3">
                          {child.children.map((leaf) => {
                            const selected =
                              selectedCategorySlug === leaf.slug;

                            return (
                              <button
                                key={leaf.slug}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => onSelect(leaf.slug)}
                                className={`block w-full rounded-md px-3 py-2 text-left text-sm transition ${
                                  selected
                                    ? "bg-accent-surface font-medium text-accent-foreground"
                                    : "text-secondary hover:bg-surface-hover hover:text-foreground"
                                }`}
                              >
                                {leaf.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
