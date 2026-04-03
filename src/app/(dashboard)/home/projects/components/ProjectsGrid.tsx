"use client"

import { ProjectCard } from "./ProjectCard"
import { CreateProjectDialog } from "./CreateProjectDialog"
import { ActivitySparkline } from "./ActivitySparkline"
import { useGetProjectsQuery } from "@/lib/rtk-queries/projects-rtk/projectsApi"
import { Skeleton } from "@/components/ui/skeleton"
import { FolderOpen } from "lucide-react"


export function ProjectsGrid() {
    const { data: projects = [], isLoading, isError, refetch } = useGetProjectsQuery()

    return (
        <section className="space-y-5">
            {/* Section header */}
            <div
                className="
                    flex flex-col sm:flex-row sm:items-center justify-between
                    gap-4 pb-5 border-b border-border/40
                "
            >
                {/* Left: label + sparkline */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                    <div className="space-y-0.5 shrink-0">
                        <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
                            Projects
                        </h2>
                        <p className="text-[12.5px] text-muted-foreground">
                            {isLoading
                                ? "Loading…"
                                : `${projects.length} project${projects.length !== 1 ? "s" : ""}`}
                        </p>
                    </div>

                    {!isLoading && projects.length > 0 && (
                        <div
                            className="
                                flex items-center gap-3 pl-0 sm:pl-5
                                sm:border-l border-border/40
                            "
                        >
                            <span className="text-[10.5px] text-muted-foreground/60 font-medium tracking-widest uppercase hidden sm:block">
                                Activity
                            </span>
                            <ActivitySparkline projects={projects} days={28} />
                        </div>
                    )}
                </div>

                {/* Right: create button */}
                <div className="shrink-0">
                    <CreateProjectDialog onCreated={refetch} />
                </div>
            </div>

            {/* Error */}
            {isError && (
                <p className="text-[13px] text-destructive">
                    Failed to load projects. Please try again.
                </p>
            )}

            {/* Loading skeletons */}
            {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton
                            key={i}
                            className="h-[140px] rounded-xl"
                            style={{ animationDelay: `${i * 80}ms` }}
                        />
                    ))}
                </div>
            ) : projects.length === 0 ? (
                /* Empty state */
                <div
                    className="
                        flex flex-col items-center justify-center
                        py-24 text-center
                        border border-dashed border-border/60 rounded-xl
                        bg-muted/20
                    "
                >
                    <div
                        className="
                            flex items-center justify-center
                            size-12 rounded-xl mb-4
                            bg-foreground/[0.04] border border-border/40
                        "
                    >
                        <FolderOpen className="size-5 text-muted-foreground/60" />
                    </div>
                    <p className="text-[13.5px] font-medium text-foreground/80">No projects yet</p>
                    <p className="text-[12px] text-muted-foreground mt-1 max-w-[220px] leading-relaxed">
                        Create your first system design project to get started.
                    </p>
                    <div className="mt-5">
                        <CreateProjectDialog onCreated={refetch} />
                    </div>
                </div>
            ) : (
                /* Cards grid */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                    {projects.map((project, i) => (
                        <div
                            key={project.id}
                            className="animate-in fade-in slide-in-from-bottom-2 duration-300"
                            style={{ animationDelay: `${i * 40}ms` }}
                        >
                            <ProjectCard project={project} />
                        </div>
                    ))}
                </div>
            )}
        </section>
    )
}