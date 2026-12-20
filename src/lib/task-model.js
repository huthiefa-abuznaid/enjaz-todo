export const priorities = ["low", "medium", "high", "urgent"],
  categories = ["personal", "work", "study", "other"];
export function validDate(s) {
  if (
    typeof s !== "string" ||
    !/^\d{4}-\d\d-\d\d$/.test(s) ||
    s.startsWith("0000")
  )
    return false;
  const d = new Date(s + "T00:00:00Z");
  return Number.isFinite(+d) && d.toISOString().slice(0, 10) === s;
}
export function validate({
  title,
  description = "",
  priority,
  category,
  dueDate,
}) {
  const e = {};
  if (
    typeof title !== "string" ||
    title.trim().length < 3 ||
    title.trim().length > 100
  )
    e.title = "badTitle";
  if (typeof description !== "string" || description.length > 500)
    e.description = "badDescription";
  if (!priorities.includes(priority)) e.priority = "invalid";
  if (!categories.includes(category)) e.category = "invalid";
  if (dueDate != null && dueDate !== "" && !validDate(dueDate))
    e.dueDate = "badDate";
  return e;
}
export function fieldsOf({
  title,
  description = "",
  priority,
  category,
  dueDate,
}) {
  return {
    title: title.trim(),
    description,
    priority,
    category,
    dueDate: dueDate || null,
  };
}
export function createTask(fields, now = new Date().toISOString()) {
  return {
    ...fieldsOf(fields),
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    status: "pending",
    completedAt: null,
  };
}
export function localDay(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function overdue(task, today) {
  return (
    task.status === "pending" && validDate(task.dueDate) && task.dueDate < today
  );
}
