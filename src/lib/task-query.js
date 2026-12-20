import { priorities, overdue, validDate } from "./task-model";
export function statistics(tasks) {
  const total = tasks.length,
    completed = tasks.filter((t) => t.status === "completed").length;
  return {
    total,
    completed,
    pending: total - completed,
    rate: total ? completed / total : 0,
  };
}
export function invalidRange(f) {
  return (
    f.dueDate === "custom" &&
    (!validDate(f.from) || !validDate(f.to) || f.from > f.to)
  );
}
export function sortTasks(tasks, sort = "newest", language = "en") {
  const collator = new Intl.Collator(language, { sensitivity: "base" });
  function compare(a, b) {
    switch (sort) {
      case "oldest":
        return Date.parse(a.createdAt) - Date.parse(b.createdAt);
      case "az":
      case "za":
        return collator.compare(a.title, b.title) * (sort === "az" ? 1 : -1);
      case "lo":
      case "hi":
        return (
          (priorities.indexOf(a.priority) - priorities.indexOf(b.priority)) *
          (sort === "lo" ? 1 : -1)
        );
      case "asc":
      case "desc":
        if (!a.dueDate || !b.dueDate)
          return Number(!a.dueDate) - Number(!b.dueDate);
        return a.dueDate.localeCompare(b.dueDate) * (sort === "asc" ? 1 : -1);
      default:
        return 0;
    }
  }
  return [...tasks].sort(
    (a, b) =>
      compare(a, b) ||
      Date.parse(b.createdAt) - Date.parse(a.createdAt) ||
      a.id.localeCompare(b.id),
  );
}
export function selectTasks(
  tasks,
  { page, filters: f = {}, query = "", sort, t = {}, language, today },
) {
  const q = query.trim().toLowerCase();
  if (invalidRange(f)) return [];
  const result = tasks.filter((task) => {
    if (["pending", "completed"].includes(page) && page !== task.status)
      return false;
    if (
      q &&
      ![
        task.title,
        task.description,
        task.category,
        t[task.category === "personal" ? "person" : task.category],
      ].some((s) => s?.toLowerCase().includes(q))
    )
      return false;
    for (const k of ["status", "category", "priority"]) {
      if (f[k] && f[k] !== "all" && f[k] !== task[k]) return false;
    }
    if (!f.dueDate || f.dueDate === "dates") return true;
    const d = task.dueDate;
    if (!d) return false;
    switch (f.dueDate) {
      case "today":
        return d === today;
      case "upcoming":
        return d > today;
      case "overdue":
        return overdue(task, today);
      case "custom":
        return d >= f.from && d <= f.to;
      default:
        return true;
    }
  });
  return sortTasks(result, sort, language);
}
