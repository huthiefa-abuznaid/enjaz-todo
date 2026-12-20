import { test as base, expect } from "@playwright/test";
export { expect };
export const test = base.extend({
  page: async ({ page }, runTest) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error" || /hydration failed/i.test(m.text()))
        errors.push(m.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await runTest(page);
    expect(errors).toEqual([]);
  },
});
export const button = (p, name) =>
  p.getByRole("button", { name, exact: true }).first();
export const rows = (p) => p.getByRole("article");
export async function add(p, name) {
  await button(p, "Add Task").click();
  await p.getByLabel(/Title/).fill(name);
  await button(p, "Create Task").click();
  await expect(p.getByRole("dialog")).toHaveCount(0);
}
export async function go(p, path) {
  await p.locator('aside a[href="/' + path + '"]').click();
  await expect(p.locator("aside [aria-current]")).toHaveAttribute(
    "href",
    "/" + path,
  );
}
export async function enter(target) {
  await target.focus();
  await target.press("Enter");
}
