import { statistics } from "@/lib/task-query";
import { ListTodo, CircleCheck, Clock3, ChartPie } from "lucide-react";
import { StatisticsCard } from "../shared/statistics-card";
import { usePreferences } from "@/hooks/use-preferences";
export function Statistics({ tasks }) {
  const { total, completed, pending, rate: fraction } = statistics(tasks);
  const { language, t } = usePreferences();
  const number = (n) => n.toLocaleString(language);
  const rate = fraction.toLocaleString(language, {
    style: "percent",
    maximumFractionDigits: 1,
  });
  const count = number(completed) + " / " + number(total);
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <StatisticsCard
        label="total"
        icon={ListTodo}
        color="bg-accent text-brand"
        value={number(total)}
      />
      <StatisticsCard
        label="completed"
        icon={CircleCheck}
        color="bg-emerald-100 text-emerald-900"
        value={number(completed)}
      />
      <StatisticsCard
        label="pending"
        icon={Clock3}
        color="bg-amber-100 text-amber-900"
        value={number(pending)}
      />
      <StatisticsCard
        label="rate"
        icon={ChartPie}
        color="bg-indigo-100 text-indigo-900"
        value={rate}
      >
        <div
          role="img"
          aria-label={t.completed + " " + count + " · " + rate}
          className="grid size-16 place-items-center rounded-full"
          style={{
            background:
              "conic-gradient(var(--primary) " +
              fraction * 100 +
              "%,var(--muted) 0)",
          }}
        >
          <span
            dir="ltr"
            className="grid size-13 place-items-center rounded-full bg-card text-xs font-semibold"
          >
            {count}
          </span>
        </div>
      </StatisticsCard>
    </div>
  );
}
