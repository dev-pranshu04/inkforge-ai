import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { AppShell } from "@/components/shell/AppShell";

export const Route = createFileRoute("/app")({
  component: AppRoute,
});

function AppRoute() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // Studio owns the full viewport — render without the app shell.
  if (pathname.includes("/studio")) return <Outlet />;
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
