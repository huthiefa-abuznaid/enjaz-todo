import { usePreferences } from "@/hooks/use-preferences";
import { Languages } from "lucide-react";
export function LanguageSwitcher() {
  const { language, setLanguage, t } = usePreferences();
  const arabic = language === "ar";
  return (
    <button
      aria-label={t.language}
      className="control h-10 gap-2 border px-3 font-semibold"
      onClick={() => setLanguage(arabic ? "en" : "ar")}
    >
      <Languages size={18} />
      <span lang={arabic ? "en" : "ar"}>{arabic ? "English" : "العربية"}</span>
    </button>
  );
}
