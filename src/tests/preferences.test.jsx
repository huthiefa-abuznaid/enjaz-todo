import { test, expect, vi } from "vitest";
import { act, screen } from "@testing-library/react";
import { mount, button } from "./render-shell";
const root = document.documentElement;
const lang = "enjaz.preferences.language";
const theme = "enjaz.preferences.theme";
const switcher = "Switch to Arabic · العربية";
test("defaults to English", () => {
  mount();
  expect(root.lang).toBe("en");
  expect(screen.getByText("Welcome to Enjaz")).toBeVisible();
});
test("translates headings", async () => {
  await mount().click(switcher);
  expect(screen.getByText("مساحة المهام")).toBeVisible();
});
test("Arabic switches direction", async () => {
  await mount().click(switcher);
  expect(root.dir).toBe("rtl");
  expect(root.lang).toBe("ar");
});
test("English restores direction", async () => {
  const { click } = mount();
  await click(switcher);
  await click("التبديل إلى الإنجليزية · English");
  expect(root.dir).toBe("ltr");
});
test("saves language", async () => {
  await mount().click(switcher);
  expect(localStorage.getItem(lang)).toBe("ar");
});
test("restores Arabic", () => {
  localStorage.setItem(lang, "ar");
  mount();
  expect(screen.getByText("مرحبًا بك في إنجاز")).toBeVisible();
});
test("light overrides dark OS", async () => {
  matchMedia().matches = true;
  await mount().click("Light");
  expect(root.dataset.theme).toBe("light");
});
test("dark overrides light OS", async () => {
  await mount().click("Dark");
  expect(root.dataset.theme).toBe("dark");
});
test("system follows OS and unsubscribes", () => {
  const media = matchMedia();
  const remove = vi.spyOn(media, "removeEventListener");
  const { unmount } = mount();
  expect(button("System")).toHaveAttribute("aria-pressed", "true");
  expect(root.dataset.theme).toBe("light");
  media.matches = true;
  act(() => {
    media.dispatchEvent(new Event("change"));
  });
  expect(root.dataset.theme).toBe("dark");
  unmount();
  expect(remove).toHaveBeenCalledWith("change", expect.any(Function));
});
test("restores persisted theme", async () => {
  const { click, unmount } = mount();
  await click("Dark");
  expect(localStorage.getItem(theme)).toBe("dark");
  unmount();
  mount();
  expect(button("Dark")).toHaveAttribute("aria-pressed", "true");
});
test("rejects unknown preferences", () => {
  localStorage.setItem(lang, "fr");
  localStorage.setItem(theme, "blue");
  mount();
  expect(root.lang).toBe("en");
  expect(button("System")).toHaveAttribute("aria-pressed", "true");
});
test("storage denied leaves controls usable", async () => {
  vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
    throw new DOMException("Denied");
  });
  const { click } = mount();
  await click("Dark");
  await click(switcher);
  expect(root.dir).toBe("rtl");
  expect(root.dataset.theme).toBe("dark");
});
