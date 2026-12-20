import { usePreferences } from "@/hooks/use-preferences";
import { Sun, Moon, Monitor } from "lucide-react";
export function ThemeSwitcher() {
  const { theme, setTheme, t } = usePreferences();
  return (
    <div
      role="group"
      aria-label={t.theme}
      className="flex rounded-xl bg-muted p-1"
    >
      {Object.entries({ light: Sun, dark: Moon, system: Monitor }).map(
        ([key, Icon]) => (
          <button
            key={key}
            title={t[key]}
            aria-label={t[key]}
            aria-pressed={theme === key}
            onClick={() => setTheme(key)}
            className="control size-9 aria-pressed:bg-card aria-pressed:text-brand aria-pressed:shadow-sm"
          >
            <Icon size={18} />
          </button>
        ),
      )}
    </div>
  );
}
