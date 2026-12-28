
import ProductExplorer from "@/components/products/ProductExplorer";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border-subtle bg-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              Máltíðaplan
            </h1>

            <p className="mt-1 text-sm text-secondary">
              Einfaldara máltíðaskipulag
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-accent-border bg-accent-surface px-3 py-1.5 text-xs font-medium text-accent-foreground">
            <span className="h-2 w-2 rounded-full bg-accent" />
            Gögn frá Krónunni
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Hvað eigum við að elda?
          </h2>

          <p className="mt-2 text-secondary">
            Finndu hráefni, skoðaðu næringargildi og
            skipuleggðu næstu máltíðir.
          </p>
        </div>

        <ProductExplorer />
      </main>

      <footer className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="border-t border-border-subtle pt-6">
          <p className="text-center text-xs leading-relaxed text-muted">
            Óopinbert máltíðaplan sem nýtir opið API
            Krónunnar. Forritið er hvorki á vegum
            Krónunnar né samþykkt af henni.
          </p>
        </div>
      </footer>
    </div>
  );
}
