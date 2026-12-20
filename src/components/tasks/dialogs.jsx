import { useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { usePreferences } from "@/hooks/use-preferences";
import { categories, priorities, validate } from "@/lib/task-model";
import { Select } from "../shared/fields";

function Dialog({ title, close, children }) {
  const { t } = usePreferences();
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const opener = document.activeElement;
    el.showModal();
    el.querySelector("input,button[data-cancel]")?.focus();
    return () => {
      el.close();
      if (opener?.isConnected) opener.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      className="m-auto max-h-[90dvh] w-[min(92vw,32rem)] rounded-2xl bg-card p-5 text-foreground shadow-xl backdrop:bg-slate-950/55"
    >
      <div className="mb-5 flex items-center justify-between">
        <h2>{title}</h2>
        <button
          className="control size-10"
          aria-label={t.close}
          onClick={close}
        >
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function Footer({ label, close, danger }) {
  const { t } = usePreferences();
  return (
    <div className="col-span-full flex flex-wrap justify-end gap-2 border-t pt-4">
      <button data-cancel type="button" className="plain" onClick={close}>
        {t.cancel}
      </button>
      <button className={danger ? "danger" : "primary"}>{label}</button>
    </div>
  );
}
export function TaskFormDialog({ task, close, submit }) {
  const { t, language } = usePreferences();
  const [fields, setFields] = useState({
    title: task?.title ?? "",
    description: task?.description ?? "",
    priority: task?.priority ?? "medium",
    category: task?.category ?? "other",
    dueDate: task?.dueDate ?? "",
  });
  const [errors, setErrors] = useState({});
  const sent = useRef(false);
  function save(e) {
    e.preventDefault();
    if (sent.current) return;
    const issues = validate(fields);
    const form = e.currentTarget;
    if (form.elements.dueDate.validity.badInput) issues.dueDate = "badDate";
    setErrors(issues);
    const first = Object.keys(issues)[0];
    if (first) {
      form.elements[first].focus();
      return;
    }
    sent.current = true;
    submit(fields);
  }
  return (
    <Dialog title={task ? t.edit : t.add} close={close}>
      <form noValidate onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        {Object.keys(fields).map((key) => {
          const change = (value) => {
            setFields((old) => ({ ...old, [key]: value }));
            setErrors((old) => ({ ...old, [key]: null }));
          };
          const error = errors[key];
          const props = {
            name: key,
            value: fields[key],
            "aria-invalid": !!error,
            "aria-describedby": error ? key + "-error" : undefined,
          };
          const bind = { ...props, onChange: (e) => change(e.target.value) };
          const options =
            key === "priority"
              ? priorities
              : key === "category"
                ? categories
                : null;
          const limit =
            key === "title" ? 100 : key === "description" ? 500 : null;
          return (
            <div
              key={key}
              className={options ? "min-w-0" : "col-span-full min-w-0"}
            >
              <label>
                {t[key]}
                {key === "title" ? " *" : ""}
                {options ? (
                  <Select
                    {...props}
                    label={key}
                    options={options}
                    change={change}
                  />
                ) : key === "description" ? (
                  <textarea {...bind} rows={3} placeholder={t.notes} />
                ) : key === "title" ? (
                  <input {...bind} aria-required="true" placeholder={t.hint} />
                ) : (
                  <input type="date" {...bind} />
                )}
              </label>
              {limit && (
                <div className="text-end text-xs text-muted-foreground">
                  {fields[key].length.toLocaleString(language)} /{" "}
                  {limit.toLocaleString(language)}
                </div>
              )}
              {error && (
                <p
                  id={key + "-error"}
                  role="alert"
                  className="text-sm text-red-700 dark:text-red-300"
                >
                  {t[error]}
                </p>
              )}
            </div>
          );
        })}
        <Footer close={close} label={task ? t.save : t.create} />
      </form>
    </Dialog>
  );
}
export function TaskDeleteDialog({ task, close, submit }) {
  const { t } = usePreferences();
  return (
    <Dialog title={t.confirm} close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <strong>{task.title}</strong>
        <p className="sub my-5">{t.warning}</p>
        <Footer danger close={close} label={t.delete} />
      </form>
    </Dialog>
  );
}
export function TaskDetails({ task, close }) {
  const { t, language } = usePreferences();
  return (
    <Dialog title={t.details} close={close}>
      <h3 dir="auto">{task.title}</h3>
      <p dir="auto" className="sub my-4 whitespace-pre-wrap">
        {task.description}
      </p>
      <dl>
        {["priority", "category", "status", "dueDate"].map((k) => (
          <div className="flex justify-between border-t py-3" key={k}>
            <dt>{t[k]}</dt>
            <dd>
              {k === "dueDate"
                ? task.dueDate
                  ? new Date(task.dueDate + "T12:00:00").toLocaleDateString(
                      language,
                    )
                  : t.noDate
                : t[task[k] === "personal" ? "person" : task[k]]}
            </dd>
          </div>
        ))}
      </dl>
    </Dialog>
  );
}
