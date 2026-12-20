import { usePreferences } from "@/hooks/use-preferences";
import { MobileNavigation } from "./mobile-navigation";
import { LanguageSwitcher } from "../shared/language-switcher";
import { ThemeSwitcher } from "../shared/theme-switcher";
export function Header({ page }) {
  const { t } = usePreferences();
  return (
    <header className="flex flex-wrap items-center gap-2 border-b bg-card px-3 py-4 sm:px-8">
      <MobileNavigation />
      <h1 className="text-lg font-semibold max-sm:order-last max-sm:w-full">
        {t[page]}
      </h1>
      <div className="ms-auto flex items-center gap-2 sm:gap-4">
        <ThemeSwitcher />
        <LanguageSwitcher />
      </div>
    </header>
  );
}
