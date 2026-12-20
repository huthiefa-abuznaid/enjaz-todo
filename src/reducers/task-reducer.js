import { fieldsOf } from "@/lib/task-model";
export function taskReducer(tasks, { type, task, id, now, fields, initial }) {
  switch (type) {
    case "INITIALIZE_TASKS":
      return initial;
    case "ADD_TASK":
    case "RESTORE_TASK":
    case "DUPLICATE_TASK":
      return tasks.some((t) => t.id === task.id) ? tasks : [task, ...tasks];
  }
  const index = tasks.findIndex((t) => t.id === id);
  if (index < 0) return tasks;
  const old = tasks[index];
  switch (type) {
    case "DELETE_TASK":
      return tasks.filter((t) => t.id !== id);
    case "UPDATE_TASK":
      return tasks.with(index, { ...old, ...fieldsOf(fields), updatedAt: now });
    case "TOGGLE_TASK_STATUS": {
      const done = old.status === "pending";
      return tasks.with(index, {
        ...old,
        status: done ? "completed" : "pending",
        completedAt: done ? now : null,
        updatedAt: now,
      });
    }
    default:
      return tasks;
  }
}
