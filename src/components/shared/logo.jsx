import { usePreferences } from "@/hooks/use-preferences";
import { ListChecks } from "lucide-react";
export function Logo({ small }) {
  const { t } = usePreferences();
  return (
    <div className="flex items-center gap-3 text-2xl font-bold">
      <span className="rounded-xl bg-primary p-2 text-white">
        <ListChecks />
      </span>
      {!small && t.brand}
    </div>
  );
}
