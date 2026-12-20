"use client";
import {
  useCallback,
  createContext,
  useState,
  useReducer,
  useLayoutEffect,
  useRef,
} from "react";
import { loadTasks, saveTasks } from "@/lib/task-storage";
import { createTask, localDay } from "@/lib/task-model";
import { taskReducer } from "@/reducers/task-reducer";
import { Toast } from "@/components/shared/toast";
import { usePreferences } from "@/hooks/use-preferences";
export const TaskContext = createContext(null);
function notification(message, task) {
  return {
    message,
    task,
    id: crypto.randomUUID(),
    expires: Date.now() + (task ? 5000 : 3200),
  };
}
function expired(entry) {
  return Date.now() >= entry.expires;
}
export function TaskProvider({ children }) {
  const { t } = usePreferences();
  const [tasks, dispatch] = useReducer(taskReducer, null);
  const [today, setToday] = useState("");
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([]);
  const saved = useRef({});
  useLayoutEffect(() => {
    function init() {
      const data = loadTasks();
      saved.current = data;
      setError(data.error);
      dispatch({ type: "INITIALIZE_TASKS", initial: data.tasks });
    }
    let timer;
    function sync() {
      clearTimeout(timer);
      const now = new Date();
      setToday(localDay(now));
      timer = setTimeout(
        sync,
        new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) -
          now +
          50,
      );
    }
    init();
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  const persist = useCallback(() => {
    if (
      !tasks ||
      saved.current.tasks === tasks ||
      saved.current.error === "corrupt"
    )
      return;
    const result = saveTasks(tasks, saved.current.raw);
    if (!result.error) saved.current = { tasks, raw: result.raw };
    setError(result.error);
  }, [tasks]);
  useLayoutEffect(() => {
    persist();
  }, [persist]);
  function notify(message, task) {
    const entry = notification(message, task);
    setMessages((old) => [...old.filter((m) => m.task), entry]);
  }
  function dismiss(id) {
    setMessages((old) => old.filter((m) => m.id !== id));
  }
  function restore(entry) {
    dismiss(entry.id);
    if (expired(entry) || tasks.some((x) => x.id === entry.task.id)) return;
    dispatch({ type: "RESTORE_TASK", task: entry.task });
    notify("restored");
  }
  async function perform(mode, task, fields) {
    const now = new Date().toISOString();
    const id = task?.id;
    switch (mode) {
      case "add":
        dispatch({ type: "ADD_TASK", task: createTask(fields, now) });
        notify("created");
        break;
      case "edit":
        dispatch({ type: "UPDATE_TASK", id, fields, now });
        notify("updated");
        break;
      case "delete":
        dispatch({ type: "DELETE_TASK", id });
        notify("deleted", task);
        break;
      case "duplicate":
        dispatch({ type: "DUPLICATE_TASK", task: createTask(task, now) });
        notify("duplicated");
        break;
      case "status":
        dispatch({ type: "TOGGLE_TASK_STATUS", id, now });
        notify(task.status === "pending" ? "finished" : "reopened");
        break;
      case "copy":
        try {
          await navigator.clipboard.writeText(task.title);
          notify("copied");
        } catch {
          notify("copyError");
        }
    }
  }
  return (
    <TaskContext.Provider value={{ tasks, today, perform }}>
      {error && (
        <div
          role="alert"
          className="bg-amber-100 p-3 text-center text-sm text-amber-950"
        >
          {t[error]}{" "}
          {error === "writeError" && (
            <button className="underline" onClick={persist}>
              {t.retry}
            </button>
          )}
        </div>
      )}
      {children}
      <div className="pointer-events-none fixed bottom-4 end-4 z-40 grid max-h-[45dvh] gap-2 overflow-auto">
        {messages.map((m) => (
          <Toast
            key={m.id}
            {...m}
            memory={!!error}
            restore={() => restore(m)}
            dismiss={() => dismiss(m.id)}
          />
        ))}
      </div>
    </TaskContext.Provider>
  );
}
