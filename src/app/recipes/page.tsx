import AppFooter from "@/components/layout/AppFooter";
import AppHeader from "@/components/layout/AppHeader";
import RecipeExplorer from "@/components/recipes/RecipeExplorer";

export default function RecipesPage() {
  return <div className="min-h-screen bg-background text-foreground"><AppHeader /><main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"><RecipeExplorer /></main><AppFooter /></div>;
}
