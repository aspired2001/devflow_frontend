"use client"

import { useParams, useRouter } from "next/navigation"
import { DashboardHeader } from "@/app/(dashboard)/home/components/DashboardHeader"
import { VersionHistoryPanel } from "@/app/(dashboard)/home/projects/components/VersionHistoryPanel"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useGetProjectsQuery } from "@/lib/rtk-queries/projects-rtk/projectsApi"
import { useGetDiagramQuery } from "@/lib/rtk-queries/diagrams-rtk/diagramsApi"
import { Layers, Clock, GitBranch, ArrowUpRight } from "lucide-react"
import { formatDistanceToNow } from "@/lib/utils"

export default function ProjectDetailPage() {
    const params = useParams()
    const id = Array.isArray(params.id) ? params.id[0] : params.id as string
    const router = useRouter()

    const { data: projects = [], isLoading: projectsLoading } = useGetProjectsQuery()
    const { data: diagram, isLoading: diagramLoading, refetch } = useGetDiagramQuery(id, {
        skip: !id,   // never fire if id is undefined
    })

    const project = projects.find((p) => p.id === id) ?? null
    const loading = projectsLoading || diagramLoading
    const latestVersion = diagram?.versions?.[0]
    const versionCount = diagram?.versions?.length ?? 0

    return (
        <>
            <DashboardHeader
                breadcrumbs={[
                    { label: "Projects", href: "/home/projects" },
                    { label: project?.name ?? "Project" },
                ]}
            />

            <div className="flex flex-col gap-6 p-6">
                {loading ? (
                    <p className="text-sm text-muted-foreground">Loading project...</p>
                ) : !project ? (
                    <p className="text-sm text-destructive">Project not found.</p>
                ) : (
                    <>
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            <div>
                                <h1 className="text-2xl font-semibold tracking-tight">{project.name}</h1>
                                <p className="text-sm text-muted-foreground mt-1">
                                    Created {formatDistanceToNow(project.createdAt)}
                                </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <VersionHistoryPanel projectId={id} onRestored={refetch} />
                                <Button
                                    size="sm"
                                    className="gap-1.5"
                                    onClick={() => router.push(`/home/projects/${id}/canvas`)}
                                >
                                    <Layers className="size-4" />
                                    Open Canvas
                                </Button>
                            </div>
                        </div>

                        <Separator />

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <Card>
                                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">Diagram Versions</CardTitle>
                                    <GitBranch className="size-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{versionCount}</div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {versionCount === 0 ? "No saves yet" : "Snapshots saved"}
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">Latest Version</CardTitle>
                                    <Clock className="size-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        {latestVersion ? `v${latestVersion.version}` : "—"}
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {latestVersion ? formatDistanceToNow(latestVersion.createdAt) : "Never saved"}
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">AI Review</CardTitle>
                                    <ArrowUpRight className="size-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-muted-foreground/40">—</div>
                                    <p className="text-xs text-muted-foreground mt-1">Available in Phase 3</p>
                                </CardContent>
                            </Card>
                        </div>
                    </>
                )}
            </div>
        </>
    )
}