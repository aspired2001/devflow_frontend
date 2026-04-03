"use client"

import Link from "next/link"
import { ArrowLeft, Layers, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { VersionHistoryPanel } from "../../../components/VersionHistoryPanel"

interface CanvasHeaderProps {
    projectId: string
    projectName: string
    isDirty: boolean
    isSaving: boolean
    onSave: () => void
    onVersionRestored: () => void
}

// Rendered inside renderTopRightUI — floats in the top-right of Excalidraw.
// We also render the left section (back + project name) via absolute positioning
// outside Excalidraw since renderTopRightUI only controls the top-right slot.
export function CanvasHeaderRight({
    projectId,
    isDirty,
    isSaving,
    onSave,
    onVersionRestored,
}: Omit<CanvasHeaderProps, "projectName">) {
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <VersionHistoryPanel projectId={projectId} onRestored={onVersionRestored} />
            <Button
                size="sm"
                onClick={onSave}
                disabled={isSaving || !isDirty}
                className="gap-1.5 h-8"
            >
                <Save className="size-3.5" />
                {isSaving ? "Saving..." : "Save Version"}
            </Button>
        </div>
    )
}

// Left section — back button + project name + unsaved badge.
// Rendered as an absolute overlay on the canvas container (outside Excalidraw).
export function CanvasHeaderLeft({
    projectId,
    projectName,
    isDirty,
}: Pick<CanvasHeaderProps, "projectId" | "projectName" | "isDirty">) {
    return (
        <div
            style={{
                position:      "absolute",
                top:           0,
                left:          0,
                zIndex:        20,
                height:        48,
                display:       "flex",
                alignItems:    "center",
                gap:           8,
                padding:       "0 12px",
                pointerEvents: "all",
                // Doesn't cover the canvas — only the top-left corner
                // Excalidraw's own toolbar sits at top-left but starts at ~56px
            }}
        >
            <Button variant="ghost" size="icon" className="size-8 bg-white shadow-sm" asChild>
                <Link href={`/home/projects/${projectId}`}>
                    <ArrowLeft className="size-4" />
                </Link>
            </Button>

            <div
                style={{
                    display:      "flex",
                    alignItems:   "center",
                    gap:          6,
                    background:   "#ffffffee",
                    border:       "1px solid #e5e7eb",
                    borderRadius: 8,
                    padding:      "4px 10px",
                    backdropFilter: "blur(4px)",
                }}
            >
                <Layers style={{ width: 14, height: 14, color: "#6b7280" }} />
                <span
                    style={{
                        fontSize:     13,
                        fontWeight:   600,
                        color:        "#111827",
                        maxWidth:     200,
                        overflow:     "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace:   "nowrap",
                    }}
                >
                    {projectName}
                </span>
                {isDirty && (
                    <Badge variant="secondary" className="text-[10px] h-4 px-1.5">
                        unsaved
                    </Badge>
                )}
            </div>
        </div>
    )
}