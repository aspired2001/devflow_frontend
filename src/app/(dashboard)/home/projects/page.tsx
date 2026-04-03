import { DashboardHeader } from "@/app/(dashboard)/home/components/DashboardHeader"
import { ProjectsGrid } from "@/app/(dashboard)/home/projects/components/ProjectsGrid"

export default function ProjectsPage() {
  return (
    <>
      <DashboardHeader
        breadcrumbs={[
          { label: "Projects" },
        ]}
      />
      <div className="flex flex-col gap-6 p-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage and open your architecture projects.
          </p>
        </div>
        <ProjectsGrid />
      </div>
    </>
  )
}