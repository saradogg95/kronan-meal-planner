"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0">
          <span className="text-xl font-bold tracking-tight text-foreground">Máltíðaplan</span>
          <span className="mt-1 block text-xs text-secondary">Einfaldara máltíðaskipulag</span>
        </Link>
        <nav aria-label="Aðalvalmynd" className="flex flex-wrap items-center gap-1 text-sm font-medium">
          {navigation.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`rounded-lg px-3 py-2 transition ${active ? "bg-accent-surface text-accent-foreground" : "text-secondary hover:bg-surface-hover hover:text-foreground"}`}>{item.label}</Link>;
          })}
          <Link href="/cart" className={`rounded-lg px-3 py-2 transition ${pathname === "/cart" ? "bg-accent-surface text-accent-foreground" : "text-secondary hover:bg-surface-hover hover:text-foreground"}`}>
            Karfa{itemCount > 0 ? ` (${itemCount})` : ""}
          </Link>
        </nav>
      </div>
    </header>
  );
}
