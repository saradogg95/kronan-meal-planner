"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/cart/CartProvider";

const navigation = [
  { href: "/products", label: "Vörur" },
  { href: "/recipes", label: "Uppskriftir" },
  { href: "/meal-plan", label: "Vikumatseðill" },
  { href: "/shopping-list", label: "Innkaupalisti" },
  { href: "/favorites", label: "Uppáhald" },
  { href: "/settings", label: "Stillingar" },
];

export default function AppHeader() {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0">
          <span className="text-xl font-bold tracking-tight text-foreground">Máltíðaplan</span>
          <span className="mt-1 block text-xs text-secondary">Einfaldara máltíðaskipulag</span>
        </Link>
        <nav aria-label="Aðalvalmynd" className="hidden flex-wrap items-center gap-1 text-sm font-medium lg:flex">
          {navigation.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`rounded-lg px-3 py-2 transition ${active ? "bg-accent-surface text-accent-foreground" : "text-secondary hover:bg-surface-hover hover:text-foreground"}`}>{item.label}</Link>;
          })}
          <Link href="/cart" className={`rounded-lg px-3 py-2 transition ${pathname === "/cart" ? "bg-accent-surface text-accent-foreground" : "text-secondary hover:bg-surface-hover hover:text-foreground"}`}>
            Karfa{itemCount > 0 ? ` (${itemCount})` : ""}
          </Link>
        </nav>
        <details className="relative lg:hidden" open={mobileMenuOpen} onToggle={(event) => setMobileMenuOpen(event.currentTarget.open)}>
          <summary aria-expanded={mobileMenuOpen} className="cursor-pointer list-none rounded-lg border border-border px-3 py-2 text-sm font-medium text-secondary hover:bg-surface-hover hover:text-foreground [&::-webkit-details-marker]:hidden">
            Valmynd
          </summary>
          <nav aria-label="Farsímavalmynd" className="absolute right-0 top-12 z-50 min-w-52 rounded-xl border border-border bg-surface p-2 text-sm font-medium shadow-xl">
            {navigation.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)} aria-current={active ? "page" : undefined} className={`block rounded-lg px-3 py-2 transition ${active ? "bg-accent-surface text-accent-foreground" : "text-secondary hover:bg-surface-hover hover:text-foreground"}`}>{item.label}</Link>;
            })}
            <Link href="/cart" onClick={() => setMobileMenuOpen(false)} className={`mt-1 block rounded-lg px-3 py-2 transition ${pathname === "/cart" ? "bg-accent-surface text-accent-foreground" : "text-secondary hover:bg-surface-hover hover:text-foreground"}`}>
              Karfa{itemCount > 0 ? ` (${itemCount})` : ""}
            </Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
