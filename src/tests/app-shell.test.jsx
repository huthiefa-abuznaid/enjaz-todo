import { test, expect } from "vitest";
import { screen } from "@testing-library/react";
import { mount, button } from "./render-shell";
test("dashboard has four statistics and workspace", () => {
  mount();
  expect(screen.getByRole("main")).toHaveTextContent("Task workspace");
  expect(screen.getAllByText("0")).toHaveLength(3);
  expect(screen.getByText("0%")).toBeVisible();
});
test("navigation and controls have accessible names", () => {
  mount();
  expect(screen.getByRole("navigation", { name: "Navigation" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(screen.getByRole("link", { name: "My Tasks" })).toHaveAttribute(
    "href",
    "/tasks",
  );
  expect(screen.getByRole("group", { name: "Theme" })).toBeVisible();
  expect(button("Switch to Arabic · العربية")).toBeEnabled();
});
test("mobile dialog opens and closes", async () => {
  const { click } = mount();
  await click("Navigation");
  expect(screen.getByRole("dialog")).toBeVisible();
  await click("Close");
  expect(screen.queryByRole("dialog")).toBeNull();
});
