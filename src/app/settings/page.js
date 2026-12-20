"use client";
import { usePreferences } from "@/hooks/use-preferences";
import { Select } from "@/components/shared/fields";
import { Card } from "@/components/ui/card";
function Setting({ label, options, value, change }) {
  const { t } = usePreferences();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t py-4">
      <h3>{t[label]}</h3>
      <Select label={label} options={options} value={value} change={change} />
    </div>
  );
}
export default function Settings() {
  const { t, display, choose, language, setLanguage, theme, setTheme } =
    usePreferences();
  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <Card>
        <h2>{t.settings}</h2>
        <p className="sub mb-5">{t.stored}</p>
        <Setting
          label="lang"
          options={["english", "arabic"]}
          value={language === "ar" ? "arabic" : "english"}
          change={(v) => setLanguage(v === "arabic" ? "ar" : "en")}
        />
        <Setting
          label="theme"
          options={["system", "light", "dark"]}
          value={theme}
          change={setTheme}
        />
      </Card>
      <Card>
        <h2>{t.display}</h2>
        <Setting
          value={display.view}
          change={(v) => choose("view", v)}
          label="view"
          options={["list", "card", "kanban"]}
        />
        <Setting
          value={display.density}
          change={(v) => choose("density", v)}
          label="density"
          options={["comfortable", "compact"]}
        />
        <Setting
          value={display.sidebar}
          change={(v) => choose("sidebar", v)}
          label="sidebar"
          options={["wide", "narrow"]}
        />
      </Card>
    </div>
  );
}
