import { Inbox } from "lucide-react";
import { usePreferences } from "@/hooks/use-preferences";
export function EmptyState({ kind = "noTasks", add }) {
  const { t } = usePreferences();
  return (
    <div className="grid justify-items-center gap-3 py-10 text-center">
      <Inbox className="text-brand" />
      <h3>{t[kind]}</h3>
      <p className="sub">{t.emptyHint}</p>
      {add && (
        <button className="primary" onClick={add}>
          {t.add}
        </button>
      )}
    </div>
  );
}
