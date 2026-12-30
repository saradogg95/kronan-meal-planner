import Link from "next/link";

import AppFooter from "@/components/layout/AppFooter";
import AppHeader from "@/components/layout/AppHeader";
import DashboardOverview from "@/components/dashboard/DashboardOverview";

const destinations = [
  { href: "/products", title: "Vörur", description: "Leitaðu að hráefnum, skoðaðu vöruflokka og næringargildi." },
  { href: "/recipes", title: "Uppskriftir", description: "Finndu uppskriftir úr Krónan API-inu eftir hráefni eða rétti." },
  { href: "/meal-plan", title: "Vikumatseðill", description: "Skipuleggðu máltíðir vikunnar á einum stað." },
];

export default function Home() {
  return <div className="min-h-screen bg-background text-foreground"><AppHeader /><main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"><div className="max-w-3xl"><p className="text-sm font-medium text-accent-foreground">Máltíðaplan</p><h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Skipuleggðu næstu máltíðir</h1><p className="mt-4 text-lg text-secondary">Finndu hráefni, uppgötvaðu uppskriftir og settu saman vikumatseðil.</p></div><div className="mt-10 grid gap-4 md:grid-cols-3">{destinations.map((destination) => <Link key={destination.href} href={destination.href} className="rounded-2xl border border-border-subtle bg-surface p-6 transition hover:border-accent-border hover:bg-surface-hover"><h2 className="text-xl font-semibold">{destination.title}</h2><p className="mt-2 text-sm leading-relaxed text-secondary">{destination.description}</p><span className="mt-6 inline-block text-sm font-medium text-accent-foreground">Opna {destination.title.toLocaleLowerCase("is-IS")} →</span></Link>)}</div><DashboardOverview /></main><AppFooter /></div>;
}
