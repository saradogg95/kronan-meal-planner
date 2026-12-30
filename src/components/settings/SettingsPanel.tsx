"use client";

import { useEffect, useState } from "react";

import { COMMON_INGREDIENT_EXCLUSIONS } from "@/lib/kronan/ingredient-filter";

const EXCLUSIONS_KEY = "maltidaplan.excluded-ingredients";
const TARGETS_KEY = "maltidaplan.nutrition-targets";

interface NutritionTargets { calories: string; protein: string; fiber: string; }

export default function SettingsPanel() {
  const [exclusions, setExclusions] = useState<string[]>([]);
  const [customIngredient, setCustomIngredient] = useState("");
  const [saved, setSaved] = useState(false);
  const [targets, setTargets] = useState<NutritionTargets>({ calories: "", protein: "", fiber: "" });

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const value = window.localStorage.getItem(EXCLUSIONS_KEY);
      if (!value) return;
      try {
        setExclusions(JSON.parse(value) as string[]);
      } catch {
        window.localStorage.removeItem(EXCLUSIONS_KEY);
      }
      const savedTargets = window.localStorage.getItem(TARGETS_KEY);
      if (savedTargets) {
        try {
          setTargets(JSON.parse(savedTargets) as NutritionTargets);
        } catch {
          window.localStorage.removeItem(TARGETS_KEY);
        }
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  function toggleExclusion(label: string) {
    setExclusions((current) => current.some((item) => item.toLocaleLowerCase("is-IS") === label.toLocaleLowerCase("is-IS"))
      ? current.filter((item) => item.toLocaleLowerCase("is-IS") !== label.toLocaleLowerCase("is-IS"))
      : [...current, label]);
    setSaved(false);
  }

  function addCustomIngredient(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ingredient = customIngredient.trim();
    if (!ingredient || exclusions.some((item) => item.toLocaleLowerCase("is-IS") === ingredient.toLocaleLowerCase("is-IS"))) return;
    setExclusions((current) => [...current, ingredient]);
    setCustomIngredient("");
    setSaved(false);
  }

  function saveSettings() {
    window.localStorage.setItem(EXCLUSIONS_KEY, JSON.stringify(exclusions));
    window.localStorage.setItem(TARGETS_KEY, JSON.stringify(targets));
    window.dispatchEvent(new Event("maltidaplan:ingredient-preferences-changed"));
    setSaved(true);
  }

  return (
    <section className="space-y-6">
      <div><h1 className="text-3xl font-bold tracking-tight">Stillingar</h1><p className="mt-1 text-sm text-secondary">Stjórnaðu matarstillingum sem eru notaðar í vöruleit og innkaupalista.</p></div>
      <section className="rounded-2xl border border-border-subtle bg-surface p-5" aria-labelledby="exclusions-title">
        <h2 id="exclusions-title" className="text-xl font-semibold">Útilokuð hráefni</h2>
        <p className="mt-1 text-sm text-secondary">Vörur sem innihalda þessi hráefni fá viðvörun eða eru faldar eftir virkum síum.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {COMMON_INGREDIENT_EXCLUSIONS.map((item) => {
            const active = exclusions.some((value) => value.toLocaleLowerCase("is-IS") === item.label.toLocaleLowerCase("is-IS"));
            return <button key={item.label} type="button" onClick={() => toggleExclusion(item.label)} className={`rounded-full border px-3 py-1.5 text-sm ${active ? "border-danger-border bg-danger-surface text-danger" : "border-border bg-surface-muted text-secondary hover:bg-surface-hover"}`}>{active ? "✓ " : "+ "}{item.label}</button>;
          })}
          {exclusions.filter((value) => !COMMON_INGREDIENT_EXCLUSIONS.some((item) => item.label.toLocaleLowerCase("is-IS") === value.toLocaleLowerCase("is-IS"))).map((value) => <button key={value} type="button" onClick={() => toggleExclusion(value)} className="rounded-full border border-danger-border bg-danger-surface px-3 py-1.5 text-sm text-danger">{value} ×</button>)}
        </div>
        <form onSubmit={addCustomIngredient} className="mt-4 flex gap-2"><input value={customIngredient} onChange={(event) => setCustomIngredient(event.target.value)} placeholder="Bæta við öðru hráefni" className="min-w-0 flex-1 rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent" /><button type="submit" className="rounded-lg border border-border px-3 py-2 text-sm text-secondary hover:bg-surface-hover hover:text-foreground">Bæta við</button></form>
        <div className="mt-5 flex items-center gap-3"><button type="button" onClick={saveSettings} className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background">Vista stillingar</button>{saved && <span className="text-sm text-accent-foreground" role="status">Stillingar vistaðar.</span>}</div>
      </section>
      <section className="rounded-2xl border border-border-subtle bg-surface p-5" aria-labelledby="targets-title">
        <h2 id="targets-title" className="text-xl font-semibold">Dagleg næringarmarkmið</h2>
        <p className="mt-1 text-sm text-secondary">Vistaðu markmið fyrir seinni samanburð við vikumatseðilinn.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="text-sm text-secondary">Hitaeiningar<input type="number" min="0" value={targets.calories} onChange={(event) => { setTargets((current) => ({ ...current, calories: event.target.value })); setSaved(false); }} placeholder="kcal á dag" className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground outline-none focus:border-accent" /></label>
          <label className="text-sm text-secondary">Prótein<input type="number" min="0" value={targets.protein} onChange={(event) => { setTargets((current) => ({ ...current, protein: event.target.value })); setSaved(false); }} placeholder="g á dag" className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground outline-none focus:border-accent" /></label>
          <label className="text-sm text-secondary">Trefjar<input type="number" min="0" value={targets.fiber} onChange={(event) => { setTargets((current) => ({ ...current, fiber: event.target.value })); setSaved(false); }} placeholder="g á dag" className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground outline-none focus:border-accent" /></label>
        </div>
        <p className="mt-3 text-xs text-muted">Markmiðin eru vistuð, en samanburður verður virkjaður þegar næringarmælikvarði Krónu hefur verið staðfestur.</p>
      </section>
    </section>
  );
}
