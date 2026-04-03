"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FolderOpen, GitBranch, Layers, Activity } from "lucide-react"
import { useGetProjectsQuery } from "@/lib/rtk-queries/projects-rtk/projectsApi"
import { useGetStatsQuery } from "@/lib/rtk-queries/diagrams-rtk/diagramsApi"

interface DiagramVersion {
    id: string
    diagramId: string
    version: number
    data: unknown
    createdAt: string
}

interface StatCardProps {
    title: string
    value: string | number
    description: string
    icon: React.ElementType
}

function StatCard({ title, value, description, icon: Icon }: StatCardProps) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
                <Icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                <p className="text-xs text-muted-foreground mt-1">{description}</p>
            </CardContent>
        </Card>
    )
}

export function StatsCards() {
    const { data: projects = [], isLoading } = useGetProjectsQuery()
   const { data: stat, isLoading: statsLoading } = useGetStatsQuery()

    const stats: StatCardProps[] = [
        {
            title: "Total Projects",
            value: isLoading ? "—" : stat?.totalProjects ?? 0,
            description: "Architecture projects created",
            icon: FolderOpen,
        },
         {
        title: "Diagram Versions",
        value: statsLoading ? "—" : stat?.totalVersions ?? 0,
        description: "Tracked across all projects",
        icon: GitBranch,
    },
        {
            title: "AI Reviews",
            value: "Soon",
            description: "Phase 3 feature",
            icon: Layers,
        },
        {
            title: "Load Simulations",
            value: "Soon",
            description: "Phase 4 feature",
            icon: Activity,
        },
    ]

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s) => (
                <StatCard key={s.title} {...s} />
            ))}
        </div>
    )
}