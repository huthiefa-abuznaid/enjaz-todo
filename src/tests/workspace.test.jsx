import { test, expect, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import { mount, button } from "./render-shell";
import Workspace from "@/components/tasks/workspace";
import { tasks as samples } from "./mock-tasks";
import { key } from "@/lib/task-storage";
const tasks = samples.map((x) => ({
  ...x,
  id: String(x.id),
  title: x.title.en,
  description: x.description.en,
  createdAt: x.createdAt + "T12:00:00Z",
  updatedAt: x.createdAt + "T12:00:00Z",
  completedAt: x.status === "completed" ? x.createdAt + "T12:00:00Z" : null,
}));
const saved = () => JSON.parse(localStorage.getItem(key));
function seed() {
  localStorage.setItem(key, JSON.stringify(tasks));
}
import { EmptyState } from "@/components/shared/empty-state";
const show = (page = "tasks") => {
  seed();
  return mount(<Workspace page={page} />);
};
const dialog = () => screen.getByRole("dialog");
const articles = () => screen.getAllByRole("article");
const first = tasks[0].title;
const before = JSON.stringify(tasks);
function unchanged() {
  expect(
    articles().map((a) => within(a).getByRole("heading").textContent),
  ).toEqual(tasks.map((x) => x.title));
  expect(JSON.stringify(tasks)).toBe(before);
  expect(saved()).toEqual(tasks);
}
test("five routes and collapse", async () => {
  const { click } = mount();
  expect(
    within(screen.getByRole("navigation"))
      .getAllByRole("link")
      .map((l) => l.getAttribute("href")),
  ).toEqual(["/", "/tasks", "/completed", "/pending", "/settings"]);
  await click("Collapse sidebar");
  expect(button("Expand sidebar")).toHaveAttribute("aria-expanded", "false");
  await click("Expand sidebar");
  expect(button("Collapse sidebar")).toHaveAttribute("aria-expanded", "true");
});
test("dashboard preview, progress and add", async () => {
  seed();
  const { click } = mount();
  expect(screen.getByRole("img", { name: /3 \/ 8 · 37.5%/ })).toBeVisible();
  expect(articles()).toHaveLength(4);
  await click("Add Task");
  expect(dialog()).toHaveAccessibleName("Add Task");
});
test("all views and kanban membership", async () => {
  const { click } = show();
  unchanged();
  await click("Cards");
  expect(button("Cards")).toHaveAttribute("aria-pressed", "true");
  unchanged();
  await click("Kanban");
  const columns = screen
    .getAllByRole("heading", { level: 2 })
    .filter((h) => /^(Pending|Completed)/.test(h.textContent));
  expect(columns).toHaveLength(2);
  columns.forEach((h, i) =>
    expect(
      within(h.parentElement)
        .getAllByRole("article")
        .map((a) => within(a).getByRole("heading").textContent),
    ).toEqual(
      tasks
        .filter((x) => x.status === (i ? "completed" : "pending"))
        .map((x) => x.title),
    ),
  );
  await click("List");
  unchanged();
});
test.each([
  ["completed", 3],
  ["pending", 5],
])("%s subset", (page, n) => {
  show(page);
  expect(articles()).toHaveLength(n);
});
test("five controlled fields, cancel, reset and create", async () => {
  const { click, user } = show();
  await click("Add Task");
  const get = (name) => within(dialog()).getByLabelText(name);
  await user.type(get(/Title/), "Draft");
  await user.type(get("Description"), "Text");
  await user.type(get("Due date"), "2027-02-10");
  await user.selectOptions(get("Category"), "work");
  await user.selectOptions(get("Priority"), "urgent");
  expect(get(/Title/)).toHaveValue("Draft");
  expect(get("Description")).toHaveValue("Text");
  expect(get("Due date")).toHaveValue("2027-02-10");
  expect(get("Category")).toHaveValue("work");
  expect(get("Priority")).toHaveValue("urgent");
  await click("Cancel");
  expect(screen.queryByRole("dialog")).toBeNull();
  await click("Add Task");
  expect(get(/Title/)).toHaveValue("");
  await user.type(get(/Title/), "Draft");
  await click("Create Task");
  expect(saved()).toHaveLength(9);
  expect(saved()[0]).toMatchObject({
    title: "Draft",
    status: "pending",
    category: "other",
    priority: "medium",
    dueDate: null,
  });
});
test("edit is prefilled and validates then saves", async () => {
  const { click, user } = show();
  await click("Edit Task " + first);
  for (const val of [
    first,
    tasks[0].description,
    "Urgent",
    "Work",
    tasks[0].dueDate,
  ])
    expect(within(dialog()).getByDisplayValue(val)).toBeVisible();
  await user.clear(screen.getByDisplayValue(first));
  await click("Save Changes");
  expect(dialog()).toBeVisible();
  expect(screen.getByRole("alert")).toHaveTextContent("3–100");
  await user.type(within(dialog()).getByLabelText(/Title/), "Edited");
  await click("Save Changes");
  expect(saved()[0]).toMatchObject({
    ...tasks[0],
    title: "Edited",
    updatedAt: expect.any(String),
  });
});
test("delete cancel, confirm undo and completion persist", async () => {
  const { click } = show();
  await click("Delete " + first);
  expect(dialog()).toHaveTextContent(first);
  await click("Cancel");
  expect(screen.queryByRole("dialog")).toBeNull();
  await click("Delete " + first);
  await click("Delete");
  expect(saved()).toHaveLength(7);
  await click("Undo");
  unchanged();
  await click("Mark as completed " + first);
  expect(saved()[0].completedAt).toBeTruthy();
  await click("Mark as pending " + first);
  expect(saved()[0].completedAt).toBeNull();
});
test("controlled search filters sort preserve original order", async () => {
  const { click, user } = show();
  const search = screen.getByPlaceholderText("Search tasks");
  await user.type(search, "xyz");
  expect(search).toHaveValue("xyz");
  expect(screen.getByText("No matching tasks")).toBeVisible();
  await click("Clear search");
  expect(search).toHaveValue("");
  await click("Filters");
  for (const [label, v] of [
    ["Status", "pending"],
    ["Priority", "low"],
    ["Category", "work"],
    ["Due date", "custom"],
    ["Sort by", "za"],
  ]) {
    const field = screen.getByLabelText(label);
    await user.selectOptions(field, v);
    expect(field).toHaveValue(v);
  }
  expect(screen.getByLabelText("From")).toBeVisible();
  expect(screen.getByRole("alert")).toBeVisible();
  await click("Reset filters");
  expect(articles()).toHaveLength(8);
  expect(saved()).toEqual(tasks);
  expect(articles()[0]).toHaveTextContent("Water plants");
  expect(screen.getByLabelText("Status")).toHaveValue("all");
  expect(screen.queryByLabelText("From")).toBeNull();
});
test.each(["noTasks", "noPending", "noCompleted", "noResults", "noColumn"])(
  "empty %s action",
  async (kind) => {
    const add = vi.fn();
    const { click } = mount(<EmptyState kind={kind} add={add} />);
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent(
      /No |Empty/,
    );
    await click("Add Task");
    expect(add).toHaveBeenCalledOnce();
  },
);
