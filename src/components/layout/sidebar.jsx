import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeft, UserRound } from "lucide-react";
import { navigation } from "@/config/navigation";
import { usePreferences } from "@/hooks/use-preferences";
import { Logo } from "../shared/logo";
export function Sidebar({ small, toggle }) {
  const path = usePathname();
  const { t } = usePreferences();
  return (
    <div className="flex h-full flex-col gap-8 overflow-y-auto p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Logo small={small} />
        {toggle && (
          <button
            className="control size-10"
            title={small ? t.expand : t.collapse}
            aria-label={small ? t.expand : t.collapse}
            aria-expanded={!small}
            onClick={toggle}
          >
            <PanelLeft size={19} />
          </button>
        )}
      </div>
      <nav className="grid gap-2" aria-label={t.menu}>
        {navigation.map(([key, Icon]) => {
          const href = key === "dashboard" ? "/" : "/" + key;
          return (
            <Link
              key={key}
              href={href}
              title={t[key]}
              aria-label={t[key]}
              aria-current={href === path ? "page" : undefined}
              onClick={(e) => e.currentTarget.closest("dialog")?.close()}
              className="group flex items-center gap-3 rounded-xl p-3 text-sm font-semibold text-muted-foreground hover:bg-muted aria-current:bg-accent aria-current:text-brand"
            >
              <Icon size={21} />
              {small ? (
                <span
                  role="tooltip"
                  className="fixed start-20 z-20 hidden rounded-lg border bg-card p-2 shadow-lg group-hover:block group-focus:block"
                >
                  {t[key]}
                </span>
              ) : (
                t[key]
              )}
            </Link>
          );
        })}
      </nav>
      <div
        title={t.personal}
        className="mt-auto flex items-center gap-2 border-t py-5 text-sm text-muted-foreground"
      >
        <UserRound size={20} />
        <span className={small ? "sr-only" : ""}>{t.personal}</span>
      </div>
    </div>
  );
}
