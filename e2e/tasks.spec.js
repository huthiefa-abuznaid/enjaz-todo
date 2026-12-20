import { test, expect, button, rows, add, go, enter } from "./helpers";
test.beforeEach(async ({ page: p }) => {
  await p.goto("/");
  await expect(p.getByText("No tasks yet")).toBeVisible();
});
test("first visit, validation, escaped text and duplicate titles", async ({
  page: p,
}) => {
  await expect(p.getByText("0", { exact: true })).toHaveCount(3);
  await expect(p.getByText("0%")).toBeVisible();
  await enter(button(p, "Add Task"));
  const input = p.getByLabel(/Title/);
  for (const value of ["", "ab", "x".repeat(101)]) {
    await input.fill(value);
    await enter(button(p, "Create Task"));
    await expect(input).toBeFocused();
    await expect(input).toHaveAccessibleDescription(/3–100/);
  }
  await input.fill("<b>Plan</b>");
  await enter(button(p, "Create Task"));
  await expect(rows(p)).toContainText("<b>Plan</b>");
  await expect(rows(p).locator("b")).toHaveCount(0);
  await expect(rows(p)).toContainText("Medium");
  await expect(rows(p)).toContainText("Other");
  await expect(rows(p)).toContainText("Pending");
  await expect(p.getByRole("img", { name: /0 \/ 1/ })).toBeVisible();
  await add(p, "<b>Plan</b>");
  await expect(rows(p)).toHaveCount(2);
});
test("edit every field while completed, restore after reload, reopen", async ({
  page: p,
}) => {
  await add(p, "Alpha");
  await enter(button(p, "Mark as completed Alpha"));
  await expect(p.getByText("100%")).toBeVisible();
  await go(p, "completed");
  await enter(button(p, "Edit Task Alpha"));
  await p.getByLabel(/Title/).fill("Beta");
  await p.getByLabel("Description").fill("Read a chapter");
  await p.getByLabel("Priority").selectOption("urgent");
  await p.getByLabel("Category").selectOption("study");
  await p.getByLabel("Due date").fill("2020-02-29");
  await enter(button(p, "Save Changes"));
  await p.reload();
  for (const label of [
    "Beta",
    "Read a chapter",
    "Study",
    "Urgent",
    "Completed",
  ])
    await expect(rows(p)).toContainText(label);
  await expect(rows(p).locator("time")).toHaveAttribute(
    "datetime",
    "2020-02-29",
  );
  await expect(rows(p)).not.toContainText("Overdue");
  await enter(button(p, "Mark as pending Beta"));
  await expect(rows(p)).toHaveCount(0);
  await go(p, "pending");
  await expect(rows(p)).toContainText("Overdue");
});
test("keyboard cancel, undo, and expiration", async ({ page: p }) => {
  await add(p, "Draft");
  const remove = async () => {
    await enter(button(p, "Delete Draft"));
    await enter(button(p, "Delete"));
  };
  await enter(button(p, "Delete Draft"));
  await p.keyboard.press("Escape");
  await expect(button(p, "Delete Draft")).toBeFocused();
  await remove();
  await expect(rows(p)).toHaveCount(0);
  await expect(button(p, "Undo")).toBeFocused();
  await p.keyboard.press("Enter");
  await expect(rows(p)).toHaveCount(1);
  await remove();
  await expect(button(p, "Undo")).toBeVisible();
  await expect(button(p, "Undo")).toHaveCount(0);
  await p.reload();
  await expect(p.getByText("No tasks yet")).toBeVisible();
});
test("duplicate and move between kanban columns", async ({ page: p }) => {
  await add(p, "Project");
  await button(p, "Mark as completed Project").click();
  await go(p, "tasks");
  await p.locator("summary").click();
  await button(p, "Duplicate task").click();
  for (const name of ["Cards", "List", "Kanban"]) {
    await button(p, name).click();
    await expect(rows(p)).toHaveCount(2);
  }
  const columns = p.locator("section:has(h2)");
  await expect(columns.first().locator("article")).toHaveCount(1);
  await button(p, "Mark as completed Project").click();
  await expect(columns.last().locator("article")).toHaveCount(2);
  await p.reload();
  await expect(button(p, "Kanban")).toHaveAttribute("aria-pressed", "true");
});
test("search and intersect filters with inclusive dates and sort", async ({
  page: p,
}) => {
  await go(p, "tasks");
  await add(p, "Alpha");
  await add(p, "Zulu");
  await button(p, "Edit Task Alpha").click();
  await p.getByLabel("Description").fill("مراجعة");
  await p.getByLabel("Priority").selectOption("high");
  await p.getByLabel("Category").selectOption("work");
  await p.getByLabel("Due date").fill("2020-01-01");
  await button(p, "Save Changes").click();
  const search = p.getByPlaceholder("Search tasks");
  for (const q of ["ALPh", "مراجعة", "work"]) {
    await search.fill(q);
    await expect(rows(p)).toHaveCount(1);
    await expect(rows(p)).toContainText("Alpha");
  }
  await enter(button(p, "Clear search"));
  await enter(button(p, "Filters"));
  for (const [key, value] of [
    ["Status", "pending"],
    ["Category", "work"],
    ["Priority", "high"],
    ["Due date", "custom"],
  ])
    await p.getByLabel(key, { exact: true }).selectOption(value);
  for (const key of ["From", "To"])
    await p.getByLabel(key, { exact: true }).fill("2020-01-01");
  await expect(rows(p)).toHaveCount(1);
  await p.getByLabel("Priority").press("Home");
  await p.getByLabel("Priority").press("ArrowDown");
  await expect(rows(p)).toHaveCount(0);
  await enter(button(p, "Reset filters"));
  await p.getByLabel("Sort by").press("End");
  await expect(rows(p).first()).toContainText("Zulu");
  await p.getByLabel("Sort by").press("ArrowUp");
  await expect(rows(p).first()).toContainText("Alpha");
});
