import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AppShell from "@/components/layout/app-shell";
import { PreferencesProvider } from "@/context/preferences-context";
export const button = (name) => screen.getByRole("button", { name });
import Workspace from "@/components/tasks/workspace";
export function mount(content = <Workspace page="dashboard" />) {
  const user = userEvent.setup();
  const view = render(
    <PreferencesProvider>
      <AppShell>{content}</AppShell>
    </PreferencesProvider>,
  );
  return {
    user,
    click: (name) => user.click(button(name)),
    unmount: view.unmount,
  };
}
