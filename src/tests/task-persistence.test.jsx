import { test, expect, vi, afterEach } from "vitest";
import { screen, act, fireEvent, within } from "@testing-library/react";
import { mount, button } from "./render-shell";
import { createTask } from "@/lib/task-model";
import { key } from "@/lib/task-storage";
import Workspace from "@/components/tasks/workspace";
const sample = (title) =>
  createTask({ title, priority: "medium", category: "other" });
const a = sample("Apple"),
  b = sample("Banana");
const seed = () => localStorage.setItem(key, JSON.stringify([a, b]));
const saved = () => JSON.parse(localStorage.getItem(key));
const click = (name) => fireEvent.click(button(name));
function remove(title) {
  click("Delete " + title);
  click("Delete");
}
afterEach(() => vi.useRealTimers());
test("undo timers expire independently at five seconds", () => {
  vi.useFakeTimers();
  seed();
  mount();
  remove("Apple");
  act(() => vi.advanceTimersByTime(1500));
  remove("Banana");
  act(() => vi.advanceTimersByTime(3499));
  expect(screen.getAllByRole("button", { name: "Undo" })).toHaveLength(2);
  act(() => vi.advanceTimersByTime(1));
  expect(screen.getAllByRole("button", { name: "Undo" })).toHaveLength(1);
  click("Undo");
  expect(saved()).toEqual([b]);
  expect(screen.queryByText("Undo")).toBeNull();
});
test("no writes during load and stats update on mutation", () => {
  seed();
  const spy = vi.spyOn(Storage.prototype, "setItem");
  const { unmount } = mount();
  expect(spy).not.toHaveBeenCalled();
  click("Mark as completed Apple");
  expect(screen.getByText("50%")).toBeVisible();
  remove("Banana");
  expect(screen.getByText("100%")).toBeVisible();
  click("Undo");
  expect(saved()[0]).toEqual(b);
  unmount();
  mount();
  expect(screen.getByText("50%")).toBeVisible();
});
function add() {
  fireEvent.click(screen.getAllByRole("button", { name: "Add Task" })[0]);
  fireEvent.change(screen.getByLabelText(/Title/), {
    target: { value: "Another task" },
  });
  click("Create Task");
}
test("malformed storage stays intact even after add", () => {
  localStorage.setItem(key, "{");
  mount();
  add();
  expect(localStorage.getItem(key)).toBe("{");
  expect(screen.getByRole("article")).toHaveTextContent("Another task");
  expect(screen.getByRole("alert")).toHaveTextContent("Invalid saved data");
});
test("quota failure and retry", () => {
  seed();
  const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("QuotaExceededError");
  });
  mount();
  remove("Apple");
  expect(saved()).toHaveLength(2);
  expect(screen.getByRole("alert")).toHaveTextContent("Could not save");
  spy.mockRestore();
  click("Retry saving");
  expect(saved()).toEqual([b]);
});
test("blocked storage permits memory-only changes", () => {
  vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
    throw Error("denied");
  });
  mount();
  add();
  expect(screen.getByRole("status")).toHaveTextContent("In memory only");
});
test("duplicate completed task and persist kanban view", async () => {
  seed();
  const show = () => mount(<Workspace page="tasks" />);
  const { user, unmount } = show();
  click("Kanban");
  click("Mark as completed Apple");
  const apple = screen.getByRole("article", { name: "Apple" });
  expect(apple.closest("section")).toHaveTextContent("Completed");
  await user.click(apple.querySelector("summary"));
  await user.click(within(apple).getByText("Duplicate task"));
  const [copy, original] = saved();
  expect(copy.id).not.toBe(original.id);
  expect(copy).toMatchObject({
    title: "Apple",
    completedAt: null,
    status: "pending",
  });
  expect(original.status).toBe("completed");
  unmount();
  show();
  expect(button("Kanban")).toHaveAttribute("aria-pressed", "true");
  expect(screen.getAllByRole("article", { name: "Apple" })).toHaveLength(2);
});

test("invalid display preferences fall back safely", () => {
  for (const k of ["view", "density", "sidebar"])
    localStorage.setItem("enjaz.preferences." + k, "unknown");
  mount(<Workspace page="tasks" />);
  expect(button("List")).toHaveAttribute("aria-pressed", "true");
  expect(button("Collapse sidebar")).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByRole("main")).toHaveAttribute(
    "data-density",
    "comfortable",
  );
});
