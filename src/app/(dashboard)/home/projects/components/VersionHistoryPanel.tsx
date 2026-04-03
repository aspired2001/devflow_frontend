"use client"

import { useState } from "react"
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { GitBranch, RotateCcw, Clock } from "lucide-react"
import {
    useGetVersionsQuery,
    useRestoreVersionMutation,
} from "@/lib/rtk-queries/diagrams-rtk/diagramsApi"
import { formatDistanceToNow } from "@/lib/utils"

interface VersionHistoryPanelProps {
    projectId: string
    onRestored?: () => void   // canvas calls this to refetch + reload React Flow state
}

export function VersionHistoryPanel({ projectId, onRestored }: VersionHistoryPanelProps) {
    const [open, setOpen] = useState(false)
    const [restoringId, setRestoringId] = useState<string | null>(null)

    const { data: versions = [], isLoading } = useGetVersionsQuery(projectId, {
        skip: !open,
    })
    const [restoreVersion] = useRestoreVersionMutation()

    const handleRestore = async (versionId: string) => {
        setRestoringId(versionId)
        try {
            await restoreVersion(versionId).unwrap()
            setOpen(false)
            onRestored?.()
        } finally {
            setRestoringId(null)
        }
    }

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="gap-1.5 h-8">
                    <GitBranch className="size-4" />
                    History
                </Button>
            </SheetTrigger>
            <SheetContent className="w-[380px] sm:w-[420px]">
                <SheetHeader>
                    <SheetTitle>Version History</SheetTitle>
                    <SheetDescription>
                        Every save creates a new version. Restore any previous state.
                    </SheetDescription>
                </SheetHeader>
                <Separator className="my-4" />

                <ScrollArea className="h-[calc(100vh-140px)]">
                    {isLoading ? (
                        <p className="text-sm text-muted-foreground px-1">Loading versions...</p>
                    ) : versions.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                            <Clock className="size-8 text-muted-foreground mb-2" />
                            <p className="text-sm text-muted-foreground">No versions saved yet.</p>
                        </div>
                    ) : (
                        <div className="space-y-2 pr-2">
                            {versions.map((v, i) => (
                                <div
                                    key={v.id}
                                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/40 transition-colors"
                                >
                                    <div className="flex flex-col gap-0.5">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-medium">v{v.version}</span>
                                            {i === 0 && (
                                                <Badge variant="secondary" className="text-[10px] h-4 px-1.5">
                                                    latest
                                                </Badge>
                                            )}
                                        </div>
                                        <span className="text-xs text-muted-foreground">
                                            {formatDistanceToNow(v.createdAt)}
                                        </span>
                                    </div>
                                    {i !== 0 && (
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className="h-7 gap-1 text-xs"
                                            disabled={restoringId === v.id}
                                            onClick={() => handleRestore(v.id)}
                                        >
                                            <RotateCcw className="size-3" />
                                            {restoringId === v.id ? "Restoring..." : "Restore"}
                                        </Button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </ScrollArea>
            </SheetContent>
        </Sheet>
    )
}