import {
  Circle,
  CircleCheck,
  Pencil,
  Trash2,
  Ellipsis,
  CalendarDays,
} from "lucide-react";
import { usePreferences } from "@/hooks/use-preferences";
import { overdue } from "@/lib/task-model";
import { EmptyState } from "../shared/empty-state";
import { Card } from "../ui/card";
const colors = {
  overdue: "bg-red-100 text-red-900",
  pending: "bg-amber-100 text-amber-900",
  completed: "bg-emerald-100 text-emerald-900",
  high: "bg-orange-100 text-orange-900",
  urgent: "bg-red-100 text-red-900",
  medium: "bg-blue-100 text-blue-900",
  work: "bg-blue-100 text-blue-900",
  personal: "bg-purple-100 text-purple-900",
  study: "bg-indigo-100 text-indigo-900",
};
function Badge({ value }) {
  const { t } = usePreferences();
  return (
    <span
      className={
        "w-fit rounded-full px-2.5 py-1 text-xs font-semibold " +
        (colors[value] ?? "bg-muted text-muted-foreground")
      }
    >
      {t[value === "personal" ? "person" : value]}
    </span>
  );
}
function Actions({ task, act }) {
  const { t } = usePreferences();
  const title = task.title;
  return (
    <div className="flex items-center gap-1">
      {Object.entries({ edit: Pencil, delete: Trash2 }).map(([key, Icon]) => (
        <button
          key={key}
          className={
            "control size-10 " +
            (key === "delete" ? "text-red-700 dark:text-red-300" : "")
          }
          title={t[key]}
          aria-label={t[key] + " " + title}
          onClick={() => act(key, task)}
        >
          <Icon size={17} />
        </button>
      ))}
      <details
        className="relative"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget))
            e.currentTarget.open = false;
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.currentTarget.open = false;
            e.currentTarget.firstChild.focus();
          }
        }}
      >
        <summary
          aria-label={t.more + " " + title}
          className="control size-10 cursor-pointer list-none"
        >
          <Ellipsis size={19} />
        </summary>
        <div className="enter absolute end-0 bottom-full z-10 grid rounded-xl border bg-card p-1 shadow-lg">
          {["details", "copy", "duplicate"].map((mode) => (
            <button
              key={mode}
              className="control whitespace-nowrap p-3 text-sm"
              onClick={(e) => {
                const menu = e.currentTarget.closest("details");
                menu.open = false;
                menu.firstChild.focus();
                act(mode, task);
              }}
            >
              {t[mode]}
            </button>
          ))}
        </div>
      </details>
    </div>
  );
}
export function TaskCard({ task, act, row, today }) {
  const { t, language } = usePreferences();
  const done = task.status === "completed";
  const Check = done ? CircleCheck : Circle;
  return (
    <article aria-label={task.title} className={row ? "task-row" : "task-box"}>
      <div className="flex min-w-0 items-start gap-2">
        <button
          title={done ? t.reopen : t.finish}
          aria-label={(done ? t.reopen : t.finish) + " " + task.title}
          className={
            "control size-10 shrink-0 " +
            (done
              ? "text-green-700 dark:text-green-300"
              : "text-muted-foreground")
          }
          onClick={() => act("status", task)}
        >
          <Check size={21} />
        </button>
        <div className="min-w-0 pt-2">
          <h3
            dir="auto"
            className={
              "text-sm font-semibold " +
              (done ? "text-muted-foreground line-through" : "")
            }
          >
            {task.title}
          </h3>
          <p dir="auto" className="sub mt-1 line-clamp-2">
            {task.description}
          </p>
        </div>
      </div>
      <div className="tags">
        <Badge value={task.category} />
        <Badge value={task.priority} />
        <Badge value={task.status} />
      </div>
      <div className="grid gap-1">
        {task.dueDate ? (
          <time
            className="flex items-center gap-1.5 text-xs text-muted-foreground"
            dateTime={task.dueDate}
          >
            <CalendarDays size={15} />
            {new Date(task.dueDate + "T12:00:00").toLocaleDateString(language, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </time>
        ) : (
          <span className="sub">{t.noDate}</span>
        )}
        {overdue(task, today) && <Badge value="overdue" />}
      </div>
      <Actions act={act} task={task} />
    </article>
  );
}
export function Collection({
  today,
  searching,
  items,
  view = "list",
  page,
  act,
}) {
  const { t, language } = usePreferences();
  const cards = (list, row = false) =>
    list.map((task) => (
      <TaskCard today={today} key={task.id} task={task} row={row} act={act} />
    ));
  if (!items.length)
    return (
      <EmptyState
        kind={
          searching
            ? "noResults"
            : { pending: "noPending", completed: "noCompleted" }[page]
        }
        add={() => act("add")}
      />
    );
  if (view === "kanban")
    return (
      <div className="grid items-start gap-5 md:grid-cols-2">
        {["pending", "completed"].map((status) => {
          const list = items.filter((task) => task.status === status);
          return (
            <section
              key={status}
              className="grid min-w-0 gap-4 rounded-2xl bg-muted p-3"
            >
              <h2 className="flex items-center justify-between">
                <Badge value={status} />
                {list.length.toLocaleString(language)}
              </h2>
              {list.length ? cards(list) : <EmptyState kind="noColumn" />}
            </section>
          );
        })}
      </div>
    );
  if (view === "card")
    return (
      <div className="grid gap-4 md:grid-cols-2 min-[1280px]:grid-cols-3">
        {cards(items)}
      </div>
    );
  return (
    <Card className="@container divide-y p-0">
      <div className="task-head">
        {["title", "category", "priority", "status", "dueDate", "actions"].map(
          (k) => (
            <span key={k}>{t[k]}</span>
          ),
        )}
      </div>
      {cards(items, true)}
    </Card>
  );
}
