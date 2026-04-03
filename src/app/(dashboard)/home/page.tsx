import { DashboardHeader } from "@/app/(dashboard)/home/components/DashboardHeader"
import { StatsCards } from "@/app/(dashboard)/components/StatsCards"
import { ProjectsGrid } from "@/app/(dashboard)/home/projects/components/ProjectsGrid"

export default function HomePage() {
  return (
    <>
      <DashboardHeader breadcrumbs={[{ label: "Overview" }]} />

      <div className="flex flex-col gap-10 px-6 py-6 max-w-screen-2xl ">
        {/* Page title block */}
        <div className="flex flex-col gap-1 border-b border-border/40 pb-6">
          <h1 className="text-[22px] font-semibold tracking-tight text-foreground">
            Overview
          </h1>
          <p className="text-[13px] text-muted-foreground">
            Your system design workspace — all projects and activity at a glance.
          </p>
        </div>

        {/* Stats row */}
        <StatsCards />

        {/* Projects */}
        <ProjectsGrid />
      </div>
    </>
  )
}