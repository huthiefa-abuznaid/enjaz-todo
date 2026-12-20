import { validate, validDate } from "./task-model";
export const key = "enjaz.tasks.v1";
function timestamp(s) {
  return (
    typeof s === "string" &&
    validDate(s.slice(0, 10)) &&
    /^.{10}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(
      s,
    ) &&
    Number.isFinite(Date.parse(s))
  );
}
function valid(t) {
  return (
    t &&
    typeof t.id === "string" &&
    t.id.trim() &&
    typeof t.description === "string" &&
    !Object.keys(validate(t)).length &&
    (t.dueDate === null || validDate(t.dueDate)) &&
    timestamp(t.createdAt) &&
    timestamp(t.updatedAt) &&
    (t.status === "completed"
      ? timestamp(t.completedAt)
      : t.status === "pending" && t.completedAt === null)
  );
}
export function loadTasks() {
  let raw;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return { tasks: [], error: "offline" };
  }
  if (raw === null) return { tasks: [], raw };
  try {
    const tasks = JSON.parse(raw);
    if (
      Array.isArray(tasks) &&
      tasks.every(valid) &&
      new Set(tasks.map((t) => t.id)).size === tasks.length
    )
      return { tasks, raw };
  } catch {}
  return { tasks: [], error: "corrupt" };
}
export function saveTasks(tasks, previous) {
  try {
    if (window.localStorage.getItem(key) !== (previous ?? null))
      return { error: "conflict" };
    const raw = JSON.stringify(tasks);
    window.localStorage.setItem(key, raw);
    return { raw };
  } catch {
    return { error: "writeError" };
  }
}
