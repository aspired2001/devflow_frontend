"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, GitBranch, Trash2, ArrowUpRight, Layers } from "lucide-react"
import { useDeleteProjectMutation, type Project } from "@/lib/rtk-queries/projects-rtk/projectsApi"
import { formatDistanceToNow } from "@/lib/utils"

interface ProjectCardProps {
    project: Project
}

export function ProjectCard({ project }: ProjectCardProps) {
    const router = useRouter()
    const [confirmOpen, setConfirmOpen] = useState(false)
    const [deleteProject, { isLoading: deleting }] = useDeleteProjectMutation()

    const handleDelete = async () => {
        await deleteProject(project.id)
        setConfirmOpen(false)
    }

    return (
        <>
            <Card
                className="
                    group relative flex flex-col overflow-hidden
                    border border-border/60 bg-card
                    hover:border-border hover:shadow-[0_8px_30px_-8px_rgba(0,0,0,0.12)]
                    transition-all duration-300 ease-out cursor-pointer
                "
                onClick={() => router.push(`/home/projects/${project.id}`)}
            >
                {/* Subtle top accent line that reveals on hover */}
                <span
                    className="
                        absolute inset-x-0 top-0 h-[2px]
                        bg-gradient-to-r from-foreground/0 via-foreground/20 to-foreground/0
                        opacity-0 group-hover:opacity-100
                        transition-opacity duration-500
                    "
                />

                <CardHeader className="pb-2 pt-5 px-5">
                    <div className="flex items-start justify-between gap-2">
                        {/* Project icon pill */}
                        <div className="flex items-center gap-3 min-w-0">
                            <div
                                className="
                                    flex items-center justify-center
                                    size-8 rounded-md shrink-0
                                    bg-foreground/[0.06] border border-border/40
                                    group-hover:bg-foreground/[0.09]
                                    transition-colors duration-200
                                "
                            >
                                <Layers className="size-3.5 text-muted-foreground" />
                            </div>
                            <CardTitle className="text-[13.5px] font-semibold leading-snug line-clamp-2 tracking-tight text-foreground/90">
                                {project.name}
                            </CardTitle>
                        </div>

                        {/* Actions — stop propagation so card click doesn't fire */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="
                                        size-7 shrink-0 rounded-md
                                        opacity-0 group-hover:opacity-100
                                        transition-opacity duration-200
                                        text-muted-foreground hover:text-foreground
                                    "
                                >
                                    <MoreHorizontal className="size-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-44">
                                <DropdownMenuItem
                                    className="text-destructive focus:text-destructive text-[13px]"
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        setConfirmOpen(true)
                                    }}
                                >
                                    <Trash2 className="size-3.5 mr-2" />
                                    Delete project
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </CardHeader>

                <CardContent className="px-5 pb-4 flex-1">
                    <div className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground/70 mt-1">
                        <GitBranch className="size-3 shrink-0" />
                        <span className="font-medium tracking-wide">Version history</span>
                    </div>
                </CardContent>

                <CardFooter
                    className="
                        flex items-center justify-between
                        px-5 py-3.5 pt-0
                        border-t border-border/40 mt-auto
                    "
                >
                    <span className="text-[11px] text-muted-foreground/60 tabular-nums tracking-wide">
                        {formatDistanceToNow(project.createdAt)}
                    </span>

                    <div
                        className="
                            flex items-center gap-1 text-[11.5px] font-medium
                            text-muted-foreground group-hover:text-foreground
                            transition-colors duration-200
                        "
                    >
                        <span>Open</span>
                        <ArrowUpRight
                            className="
                                size-3 opacity-60 group-hover:opacity-100
                                translate-x-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5
                                transition-transform duration-200
                            "
                        />
                    </div>
                </CardFooter>
            </Card>

            <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <AlertDialogContent className="max-w-sm">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-base">
                            Delete &ldquo;{project.name}&rdquo;?
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-[13px] leading-relaxed">
                            This will permanently remove the project and all its diagram versions.
                            This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="text-[13px]">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            disabled={deleting}
                            className="bg-destructive hover:bg-destructive/90 text-[13px]"
                        >
                            {deleting ? "Deleting…" : "Delete project"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}