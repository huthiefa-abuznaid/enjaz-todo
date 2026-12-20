import AxeBuilder from "@axe-core/playwright";
import { test, expect, add, button, enter, go } from "./helpers";

test("language, appearance and display preferences survive navigation", async ({
  page: p,
}) => {
  await p.goto("/settings");
  await p.emulateMedia({ colorScheme: "dark" });
  const root = p.locator("html");
  await enter(button(p, "Light"));
  await expect(root).toHaveAttribute("data-theme", "light");
  await enter(button(p, "Dark"));
  await p.reload();
  await expect(button(p, "Dark")).toHaveAttribute("aria-pressed", "true");
  await enter(button(p, "System"));
  await expect(root).toHaveAttribute("data-theme", "dark");
  await p.emulateMedia({ colorScheme: "light" });
  await expect(root).toHaveAttribute("data-theme", "light");
  await p.getByLabel("Density").selectOption("compact");
  await p.getByLabel("Sidebar", { exact: true }).selectOption("narrow");
  await enter(button(p, "Switch to Arabic · العربية"));
  await p.reload();
  await expect(root).toHaveAttribute("dir", "rtl");
  await expect(p.getByRole("heading", { level: 1 })).toHaveText("الإعدادات");
  await enter(button(p, "التبديل إلى الإنجليزية · English"));
  await expect(root).toHaveAttribute("dir", "ltr");
  await expect(p.locator("main")).toHaveAttribute("data-density", "compact");
  await expect(button(p, "Expand sidebar")).toBeVisible();
  await enter(p.locator('aside a[href="/tasks"]'));
  await expect(p.getByPlaceholder("Search tasks")).toBeVisible();
});

async function fits(p) {
  await expect
    .poll(() =>
      p.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          [
            ...document.querySelectorAll(
              "dialog[open],article,main section,header",
            ),
          ].every((el) => el.scrollWidth <= el.clientWidth + 1),
      ),
    )
    .toBe(true);
}
for (const [width, height] of [
  [360, 800],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
]) {
  test("responsive layout " + width, async ({ page: p }) => {
    await p.setViewportSize({ width, height });
    await p.goto("/");
    await expect(p.getByText("No tasks yet")).toBeVisible();
    await fits(p);
    await add(p, "Release notes");
    await fits(p);
    if (width < 1024) {
      await enter(button(p, "Navigation"));
      await p.keyboard.press("Escape");
      await expect(button(p, "Navigation")).toBeFocused();
      await enter(button(p, "Navigation"));
      await enter(
        p.getByRole("dialog").getByRole("link", { name: "My Tasks" }),
      );
      await expect(p.getByRole("dialog")).toHaveCount(0);
    } else await go(p, "tasks");
    await expect(p.getByPlaceholder("Search tasks")).toBeVisible();
    await button(p, "Filters").click();
    await fits(p);
    await button(p, "Filters").click();
    for (const name of [
      "Add Task",
      "Edit Task Release notes",
      "Delete Release notes",
    ]) {
      await button(p, name).click();
      await expect(p.getByRole("dialog")).toBeInViewport({ ratio: 0.99 });
      await fits(p);
      await p.keyboard.press("Escape");
    }
    for (const name of ["Cards", "Kanban", "List"]) {
      await button(p, name).click();
      await fits(p);
    }
    await button(p, "Dark").click();
    await button(p, "Switch to Arabic · العربية").click();
    for (const name of ["بطاقات", "كانبان", "قائمة"]) {
      await button(p, name).click();
      await fits(p);
    }
    if (width < 1024) {
      await enter(button(p, "التنقل"));
      await fits(p);
      await enter(p.locator('dialog a[href="/settings"]'));
    } else await go(p, "settings");
    await expect(p.locator("main select")).toHaveCount(5);
    await fits(p);
  });
}
async function audit(p) {
  const { violations } = await new AxeBuilder({ page: p })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect
    .soft(
      violations.map((v) => [
        v.id,
        v.nodes[0].target,
        v.nodes[0].failureSummary,
      ]),
    )
    .toEqual([]);
}
test("axe on dashboard, modal, populated views and settings", async ({
  page: p,
}) => {
  await p.goto("/");
  await expect(p.getByText("No tasks yet")).toBeVisible();
  await audit(p);
  await add(p, "Learning plan");
  await go(p, "tasks");
  await button(p, "Filters").click();
  await audit(p);
  await button(p, "Edit Task Learning plan").click();
  await audit(p);
  await p.keyboard.press("Escape");
  await button(p, "Dark").click();
  await button(p, "Cards").click();
  await audit(p);
  await button(p, "Kanban").click();
  await button(p, "Switch to Arabic · العربية").click();
  await audit(p);
  await button(p, "التبديل إلى الإنجليزية · English").click();
  await go(p, "settings");
  await audit(p);
});
