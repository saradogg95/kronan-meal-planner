import AppFooter from "@/components/layout/AppFooter";
import AppHeader from "@/components/layout/AppHeader";
import SettingsPanel from "@/components/settings/SettingsPanel";

export default function SettingsPage() {
  return <div className="min-h-screen bg-background text-foreground"><AppHeader /><main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8"><SettingsPanel /></main><AppFooter /></div>;
}
