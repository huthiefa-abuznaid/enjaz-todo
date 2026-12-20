"use client";
import { createContext, useLayoutEffect, useState } from "react";
import { readPreference, savePreference } from "@/lib/storage";
import en from "@/i18n/en";
import ar from "@/i18n/ar";

const dictionaries = { en, ar };
export const PreferencesContext = createContext(null);

export function PreferencesProvider({ children }) {
  const [language, updateLanguage] = useState("en");
  const [theme, updateTheme] = useState("system");
  const [dark, setDark] = useState(false);
  const [display, setDisplay] = useState({
    view: "list",
    density: "comfortable",
    sidebar: "wide",
  });
  const [failed, flag] = useState(false);
  function store(key, value) {
    if (!savePreference(key, value)) flag(true);
  }
  function choose(key, value) {
    setDisplay((old) => ({ ...old, [key]: value }));
    store(key, value);
  }
  const [ready, setReady] = useState(false);
  const resolvedTheme = theme === "system" ? (dark ? "dark" : "light") : theme;

  useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setDark(media.matches);
    // Restore browser state only after the initial server-compatible render.
    function restore() {
      updateLanguage(readPreference("language", ["en", "ar"]));
      updateTheme(readPreference("theme", ["system", "light", "dark"]));
      sync();
      setDisplay({
        view: readPreference("view", ["list", "card", "kanban"]),
        density: readPreference("density", ["comfortable", "compact"]),
        sidebar: readPreference("sidebar", ["wide", "narrow"]),
      });
      setReady(true);
    }
    restore();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  useLayoutEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.lang = language;
    root.dir = language === "ar" ? "rtl" : "ltr";
    root.dataset.theme = resolvedTheme;
  }, [ready, language, resolvedTheme]);

  function setLanguage(value) {
    updateLanguage(value);
    store("language", value);
  }
  function setTheme(value) {
    updateTheme(value);
    store("theme", value);
  }
  return (
    <PreferencesContext.Provider
      value={{
        display,
        choose,
        language,
        setLanguage,
        theme,
        setTheme,
        resolvedTheme,
        t: dictionaries[language],
      }}
    >
      {failed && <div role="alert">{dictionaries[language].prefError}</div>}
      {children}
    </PreferencesContext.Provider>
  );
}
