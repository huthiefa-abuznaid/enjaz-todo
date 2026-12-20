import { invalidRange } from "@/lib/task-query";
import { useState } from "react";
import {
  Search,
  X,
  SlidersHorizontal,
  List,
  LayoutGrid,
  Columns3,
} from "lucide-react";
import { usePreferences } from "@/hooks/use-preferences";
import { categories, priorities } from "@/lib/task-model";
import { Select } from "../shared/fields";
function ViewSwitcher({ view, setView }) {
  const { t } = usePreferences();
  return (
    <div
      role="group"
      aria-label={t.view}
      className="flex rounded-xl bg-muted p-1"
    >
      {Object.entries({ list: List, card: LayoutGrid, kanban: Columns3 }).map(
        ([key, Icon]) => (
          <button
            key={key}
            title={t[key]}
            aria-label={t[key]}
            aria-pressed={view === key}
            onClick={() => setView(key)}
            className="control size-10 aria-pressed:bg-card aria-pressed:text-brand aria-pressed:shadow-sm"
          >
            <Icon size={18} />
          </button>
        ),
      )}
    </div>
  );
}
const options = {
  status: ["all", "pending", "completed"],
  priority: ["all", ...priorities],
  category: ["all", ...categories],
  dueDate: ["dates", "today", "upcoming", "overdue", "custom"],
};
function Filters({ values, set, page }) {
  const { t, language } = usePreferences();

  const [open, toggle] = useState(false);
  const count = Object.keys(options).filter(
    (k) => values[k] && values[k] !== options[k][0],
  ).length;
  return (
    <>
      <button
        className="plain"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <SlidersHorizontal size={16} />
        {t.filters}
        {count > 0 && " (" + count.toLocaleString(language) + ")"}
      </button>
      {open && (
        <div className="enter order-last flex w-full flex-wrap items-end gap-3 border-t pt-3">
          {Object.entries(options)
            .filter(([k]) => k !== "status" || page === "tasks")
            .map(([key, items]) => (
              <label key={key} className="grow">
                {t[key]}
                <Select
                  label={key}
                  options={items}
                  value={values[key] ?? items[0]}
                  change={(v) => set({ ...values, [key]: v })}
                />
              </label>
            ))}
          {values.dueDate === "custom" &&
            ["from", "to"].map((key) => (
              <label key={key}>
                {t[key]}
                <input
                  type="date"
                  value={values[key] ?? ""}
                  onChange={(e) => set({ ...values, [key]: e.target.value })}
                />
              </label>
            ))}
          <button className="plain" onClick={() => set({})}>
            {t.reset}
          </button>
        </div>
      )}
    </>
  );
}
export function Toolbar(props) {
  const { t, language } = usePreferences();
  const { query, setQuery, sort, setSort, page, filters, setFilters, count } =
    props;
  return (
    <section className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4">
      <div className="flex min-w-0 flex-[1_1_15rem] items-center gap-2 rounded-xl border ps-3">
        <Search size={18} />
        <input
          className="min-w-0 flex-1 border-none"
          aria-label={t.search}
          placeholder={t.search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button
            className="control size-10"
            aria-label={t.clear}
            onClick={() => setQuery("")}
          >
            <X size={16} />
          </button>
        )}
      </div>
      <Filters page={page} values={filters} set={setFilters} />
      <Select
        label="sort"
        options={["newest", "oldest", "asc", "desc", "hi", "lo", "az", "za"]}
        value={sort}
        change={setSort}
      />
      <ViewSwitcher {...props} />
      <p className="sub w-full">
        {t.results} · {count.toLocaleString(language)}{" "}
        {invalidRange(filters) && (
          <span role="alert" className="text-red-700 dark:text-red-300">
            {t.badRange}
          </span>
        )}
      </p>
    </section>
  );
}
