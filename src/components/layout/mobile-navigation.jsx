import { usePreferences } from "@/hooks/use-preferences";
import { Menu, X } from "lucide-react";
import { useRef } from "react";
import { Sidebar } from "./sidebar";
export function MobileNavigation() {
  const ref = useRef(null);
  const { t } = usePreferences();
  return (
    <div className="lg:hidden">
      <button
        aria-haspopup="dialog"
        className="control size-10"
        aria-label={t.menu}
        onClick={() => ref.current.showModal()}
      >
        <Menu />
      </button>
      <dialog
        ref={ref}
        aria-label={t.menu}
        className="fixed inset-y-0 start-0 m-0 h-dvh max-h-none w-72 max-w-[92vw] bg-card text-foreground backdrop:bg-black/40"
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close();
        }}
      >
        <button
          className="control absolute end-4 top-5 size-10"
          aria-label={t.close}
          onClick={() => ref.current.close()}
        >
          <X />
        </button>
        <Sidebar />
      </dialog>
    </div>
  );
}
