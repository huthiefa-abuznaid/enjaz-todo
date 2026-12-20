import { usePreferences } from "@/hooks/use-preferences";
import { Card } from "../ui/card";
export function StatisticsCard({ label, icon: Icon, color, value, children }) {
  const { t } = usePreferences();
  return (
    <Card className="flex flex-wrap items-center justify-between gap-2 p-4">
      <div>
        <h3 className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <span className={"rounded-lg p-2 " + color}>
            <Icon size={18} />
          </span>
          {t[label]}
        </h3>
        <strong className="text-2xl">{value}</strong>
      </div>
      {children}
    </Card>
  );
}
