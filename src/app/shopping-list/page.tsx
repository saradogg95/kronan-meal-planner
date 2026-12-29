import AppFooter from "@/components/layout/AppFooter";
import AppHeader from "@/components/layout/AppHeader";
import ShoppingList from "@/components/shopping/ShoppingList";

export default function ShoppingListPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <ShoppingList />
      </main>
      <AppFooter />
    </div>
  );
}
