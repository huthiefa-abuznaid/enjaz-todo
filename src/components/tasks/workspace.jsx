"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, ArrowRight } from "lucide-react";
import { usePreferences } from "@/hooks/use-preferences";
import { useTasks } from "@/hooks/use-tasks";
import { selectTasks } from "@/lib/task-query";
import { Statistics } from "../dashboard/statistics";
import { Toolbar } from "./toolbar";
import { Collection } from "./collection";
import { TaskDetails, TaskDeleteDialog, TaskFormDialog } from "./dialogs";
export default function Workspace({ page }) {
  const { t, language, display, choose } = usePreferences();
  const { tasks, today, perform } = useTasks();
  const [modal, setModal] = useState(null);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState("newest");
  const dashboard = page === "dashboard";
  const view = dashboard ? "list" : display.view;
  const results = useMemo(
    () =>
      selectTasks(tasks ?? [], {
        page,
        query,
        filters,
        sort,
        language,
        t,
        today,
      }),
    [tasks, page, query, filters, sort, language, t, today],
  );
  if (!tasks) return <p role="status">{t.loading}</p>;
  const items = dashboard ? results.slice(0, 4) : results;
  const searching =
    !!query.trim() ||
    ["priority", "category", "status"].some(
      (k) => filters[k] && filters[k] !== "all",
    ) ||
    !!(filters.dueDate && filters.dueDate !== "dates");
  function close() {
    setModal(null);
  }
  function act(mode, task) {
    if (["add", "edit", "delete", "details"].includes(mode))
      setModal({ mode, task });
    else perform(mode, task);
  }
  function submit(fields) {
    perform(modal.mode, modal.task, fields);
    close();
  }
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl">
            {dashboard ? t.welcome : t[page]}
          </h2>
          <p className="sub mt-2">
            {dashboard
              ? t.tagline
              : t[
                  {
                    tasks: "overview",
                    pending: "leftSummary",
                    completed: "doneSummary",
                  }[page]
                ] +
                " · " +
                items.length.toLocaleString(language)}
          </p>
        </div>
        <button className="primary" onClick={() => act("add")}>
          <Plus size={18} />
          {t.add}
        </button>
      </div>
      <div className="flex items-center gap-3">
        <h2>{t.workspace}</h2>
      </div>
      {dashboard ? (
        <>
          <Statistics tasks={tasks} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2>{t.recent}</h2>
            <Link
              className="flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
              href="/tasks"
            >
              {t.allTasks}
              <ArrowRight size={16} className="rtl:rotate-180" />
            </Link>
          </div>
        </>
      ) : (
        <Toolbar
          {...{
            page,
            query,
            setQuery,
            filters,
            setFilters,
            sort,
            setSort,
            view,
            count: items.length,
          }}
          setView={(v) => choose("view", v)}
        />
      )}
      <div key={view} className="enter">
        <Collection
          today={today}
          searching={searching}
          items={items}
          page={page}
          view={view}
          act={act}
        />
      </div>
      {modal &&
        (modal.mode === "details" ? (
          <TaskDetails task={modal.task} close={close} />
        ) : modal.mode === "delete" ? (
          <TaskDeleteDialog task={modal.task} close={close} submit={submit} />
        ) : (
          <TaskFormDialog task={modal.task} close={close} submit={submit} />
        ))}
    </div>
  );
}
