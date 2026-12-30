import AppFooter from "@/components/layout/AppFooter";
import AppHeader from "@/components/layout/AppHeader";
import FavoritesPanel from "@/components/favorites/FavoritesPanel";

export default function FavoritesPage() {
  return <div className="min-h-screen bg-background text-foreground"><AppHeader /><FavoritesPanel /><AppFooter /></div>;
}
