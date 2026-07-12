import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { ProjectSidebar } from "@/components/shell/ProjectSidebar";

export const Route = createFileRoute("/app/projects/$projectId")({
  component: ProjectLayout,
});

function ProjectLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // Studio takes the whole viewport — hide project sidebar to give canvas maximum space.
  const isStudio = pathname.endsWith("/studio");
  if (isStudio) return <Outlet />;
  return (
    <div className="flex h-full min-h-0">
      <ProjectSidebar />
      <div className="flex-1 min-w-0 overflow-y-auto">
        <Outlet />
      </div>
    </div>
  );
}
