"use client";
import { TaskProvider } from "@/context/task-context";
import { usePathname } from "next/navigation";
import { usePreferences } from "@/hooks/use-preferences";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
export default function AppShell({ children }) {
  const page = usePathname()?.slice(1) || "dashboard";
  const { t, display, choose } = usePreferences();

  const small = display.sidebar === "narrow";
  return (
    <div className="flex min-h-dvh">
      <title>{t.brand + " | " + (t[page] || t.dashboard)}</title>
      <aside
        className={
          "sticky top-0 hidden h-dvh shrink-0 border-e bg-card transition-[width] lg:block " +
          (small ? "w-20" : "w-60")
        }
      >
        <Sidebar
          small={small}
          toggle={() => choose("sidebar", small ? "wide" : "narrow")}
        />
      </aside>
      <div className="min-w-0 flex-1">
        <Header page={page} />
        <main
          data-density={display.density}
          className="mx-auto max-w-[1440px] p-4 md:p-7 xl:p-10"
        >
          <TaskProvider>{children}</TaskProvider>
        </main>
      </div>
    </div>
  );
}
