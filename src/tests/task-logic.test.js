import { test, expect } from "vitest";
import { taskReducer as reduce } from "@/reducers/task-reducer";
import { validate, createTask, overdue, localDay } from "@/lib/task-model";
import {
  selectTasks,
  sortTasks,
  statistics,
  invalidRange,
} from "@/lib/task-query";
import { loadTasks, key, saveTasks } from "@/lib/task-storage";
const today = "2026-02-10";
const fields = {
  title: " Bravo ",
  category: "study",
  priority: "high",
  description: "قراءة",
  dueDate: "2026-02-09",
};
const a = Object.freeze(createTask(fields, "2026-02-01T10:00:00Z"));
const b = Object.freeze(
  createTask(
    {
      ...fields,
      title: "Alpha",
      priority: "low",
      category: "work",
      dueDate: today,
      description: "",
    },
    "2026-02-02T10:00:00Z",
  ),
);
const c = Object.freeze({
  ...createTask(
    {
      ...fields,
      title: "Zulu",
      priority: "urgent",
      dueDate: "2026-02-12",
      description: "",
    },
    "2026-02-03T10:00:00Z",
  ),
  status: "completed",
  completedAt: "2026-02-04T10:00:00Z",
});
const all = Object.freeze([a, b, c]);
test.each(["", "  ", "ab", "x".repeat(101)])("invalid title %s", (title) =>
  expect(validate({ ...fields, title }).title).toBeTruthy(),
);
test.each([
  { title: "abc" },
  { title: "a".repeat(100) },
  { description: undefined },
  { dueDate: null },
  { dueDate: "1999-12-30" },
  { dueDate: "2032-02-29" },
])("valid %o", (data) => expect(validate({ ...fields, ...data })).toEqual({}));
test.each([
  { description: "x".repeat(501) },
  { dueDate: "2023-02-29" },
  { dueDate: "2022-13-01" },
  { priority: "bad" },
  { category: "bad" },
])("reject %o", (data) =>
  expect(Object.keys(validate({ ...fields, ...data }))).toHaveLength(1),
);
test("immutable add edit delete restore and duplicate protection", () => {
  const created = reduce([], { type: "ADD_TASK", task: a });
  expect(created).toEqual([a]);
  expect(a.title).toBe("Bravo");
  const updated = reduce(created, {
    type: "UPDATE_TASK",
    id: a.id,
    fields: { ...a, title: "New" },
    now: c.createdAt,
  });
  expect(updated[0]).toEqual({ ...a, title: "New", updatedAt: c.createdAt });
  const deleted = reduce(updated, { type: "DELETE_TASK", id: a.id });
  expect(deleted).toEqual([]);
  const restored = reduce(deleted, { type: "RESTORE_TASK", task: a });
  expect(restored).toEqual(created);
  expect(reduce(restored, { type: "RESTORE_TASK", task: a })).toBe(restored);
  expect(reduce(restored, { type: "DELETE_TASK", id: "unknown" })).toBe(
    restored,
  );
  expect(reduce(restored, { type: "DUPLICATE_TASK", task: b })).toEqual([b, a]);
});
test("toggle timestamps and statistics", () => {
  expect(statistics([])).toEqual({
    total: 0,
    pending: 0,
    completed: 0,
    rate: 0,
  });
  expect(statistics(all)).toEqual({
    total: 3,
    pending: 2,
    completed: 1,
    rate: 1 / 3,
  });
  const change = { type: "TOGGLE_TASK_STATUS", id: a.id, now: c.createdAt };
  const done = reduce(all, change);
  expect(done[0].completedAt).toBe(change.now);
  expect(statistics(done).completed).toBe(2);
  expect(reduce(done, change)[0].completedAt).toBeNull();
});
test.each([
  ["newest", "ZAB"],
  ["oldest", "BAZ"],
  ["asc", "BAZ"],
  ["desc", "ZAB"],
  ["lo", "ABZ"],
  ["hi", "ZBA"],
  ["az", "ABZ"],
  ["za", "ZBA"],
])("sort %s", (sort, expected) => {
  expect(
    sortTasks(all, sort)
      .map((t) => t.title[0])
      .join(""),
  ).toBe(expected);
  expect(all).toEqual([a, b, c]);
});
test.each(["asc", "desc"])("missing last %s", (sort) =>
  expect(
    sortTasks([{ ...b, dueDate: null }, a], sort).at(-1).dueDate,
  ).toBeNull(),
);
test.each([
  [" bRAvO ", {}, [a]],
  ["قراءة", {}, [a]],
  ["دراسة", {}, [c, a]],
  ["WORK", {}, [b]],
  ["", {}, [c, b, a]],
  ["absent", {}, []],
  ["", { status: "completed" }, [c]],
  ["", { priority: "low" }, [b]],
  ["", { category: "study" }, [c, a]],
  ["", { dueDate: "today" }, [b]],
  ["", { dueDate: "upcoming" }, [c]],
  ["", { dueDate: "overdue" }, [a]],
  ["", { dueDate: "custom", from: a.dueDate, to: today }, [b, a]],
  ["br", { status: "pending", priority: "high", category: "study" }, [a]],
  ["br", { category: "work" }, []],
])("query %s %o", (query, filters, expected) =>
  expect(
    selectTasks(all, { query, filters, today, t: { study: "دراسة" } }),
  ).toEqual(expected),
);
test("fixed page, missing dates, range and overdue", () => {
  expect(
    selectTasks(all, { page: "pending", filters: { status: "completed" } }),
  ).toEqual([]);
  expect(invalidRange({ dueDate: "custom", from: today, to: a.dueDate })).toBe(
    true,
  );
  expect(localDay(new Date(2025, 0, 1, 0, 1))).toBe("2025-01-01");
  for (const task of [
    b,
    { ...a, status: "completed" },
    { ...a, dueDate: null },
  ])
    expect(overdue(task, today)).toBe(false);
  for (const dueDate of ["today", "upcoming", "overdue", "custom"])
    expect(
      selectTasks([{ ...a, dueDate: null }], {
        today,
        filters: { dueDate, from: a.dueDate, to: today },
      }),
    ).toEqual([]);
});
test.each([
  "{",
  "{}",
  "[{}]",
  JSON.stringify([a, a]),
  JSON.stringify([{ ...a, status: "unknown" }]),
])("protect malformed data %#", (raw) => {
  localStorage.setItem(key, raw);
  expect(loadTasks().error).toBe("corrupt");
  expect(saveTasks([], null).error).toBe("conflict");
  expect(localStorage.getItem(key)).toBe(raw);
});
test("first visit, existing and empty", () => {
  expect(loadTasks().tasks).toEqual([]);
  expect(localStorage.getItem(key)).toBeNull();
  const { raw } = saveTasks(all, null);
  expect(loadTasks().tasks).toEqual(all);
  saveTasks([], raw);
  expect(loadTasks()).toEqual({ tasks: [], raw: "[]" });
});

test("description boundary, all complete and invalid local timestamps", () => {
  expect(validate({ ...fields, description: "x".repeat(500) })).toEqual({});
  expect(statistics([c]).rate).toBe(1);
  expect(statistics([a, b]).rate).toBe(0);
  localStorage.setItem(
    key,
    JSON.stringify([{ ...a, createdAt: "2026-02-01T24:00:00Z" }]),
  );
  expect(loadTasks().error).toBe("corrupt");
});
test("changes in another tab are never silently overwritten", () => {
  const { raw } = saveTasks([a], null);
  localStorage.setItem(key, JSON.stringify([b]));
  expect(saveTasks([], raw)).toEqual({ error: "conflict" });
  expect(loadTasks().tasks).toEqual([b]);
});
