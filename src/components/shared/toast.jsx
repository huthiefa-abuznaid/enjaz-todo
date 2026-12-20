import { useEffect, useEffectEvent, useRef } from "react";
import { CircleCheck, TriangleAlert, CircleAlert, X } from "lucide-react";
import { usePreferences } from "@/hooks/use-preferences";
export function Toast({ task, message, expires, memory, restore, dismiss }) {
  const { t } = usePreferences();
  const undo = useRef(null);
  useEffect(() => {
    if (task) undo.current?.focus({ preventScroll: true });
  }, [task]);
  const expire = useEffectEvent(dismiss);
  useEffect(() => {
    const timer = setTimeout(() => expire(), Math.max(0, expires - Date.now()));
    return () => clearTimeout(timer);
  }, [expires]);
  const failed = message === "copyError";
  const temporary = memory && !["copyError", "copied"].includes(message);
  const Icon = failed ? CircleAlert : temporary ? TriangleAlert : CircleCheck;
  return (
    <div
      role={failed ? "alert" : "status"}
      className="pointer-events-auto flex w-fit max-w-[min(24rem,90vw)] items-center gap-2 rounded-xl border bg-card p-3 text-sm shadow-xl"
    >
      <Icon className="shrink-0 text-brand" />
      <span className="min-w-0 wrap-anywhere">
        {t[message]} {task?.title} {temporary && t.memory}
      </span>
      {task && (
        <button
          ref={undo}
          className="p-2 font-bold text-brand"
          onClick={restore}
        >
          {t.undo}
        </button>
      )}
      <button
        className="control size-10 shrink-0"
        aria-label={t.close}
        onClick={dismiss}
      >
        <X size={17} />
      </button>
    </div>
  );
}
