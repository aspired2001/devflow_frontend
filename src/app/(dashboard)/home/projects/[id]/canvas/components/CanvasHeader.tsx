"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Layers, Save, BookMarked, Cpu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { VersionHistoryPanel } from "../../../components/VersionHistoryPanel"
import { AdrPanel } from "./AdrPanel"
import { AiReviewPanel } from "./AiReviewPanel"

// ── Types ─────────────────────────────────────────────────────────────────────

interface CanvasHeaderProps {
    projectId: string
    projectName: string
    isDirty: boolean
    isSaving: boolean
    onSave: () => void
    onVersionRestored: () => void
}

// ── Right section ─────────────────────────────────────────────────────────────
// Rendered inside Excalidraw's renderTopRightUI slot.
// Owns panel open/close state so the buttons live where the user expects them.

export function CanvasHeaderRight({
    projectId,
    isDirty,
    isSaving,
    onSave,
    onVersionRestored,
}: Omit<CanvasHeaderProps, "projectName">) {
    const [adrOpen, setAdrOpen] = useState(false)
    const [aiOpen,  setAiOpen]  = useState(false)

    return (
        <>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>

                {/* Decision Log */}
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setAdrOpen(true)}
                            className="gap-1.5 h-8 text-xs"
                        >
                            <BookMarked className="size-3.5" />
                            <span className="hidden sm:inline">Decisions</span>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                        <p className="text-xs">Architecture Decision Log</p>
                    </TooltipContent>
                </Tooltip>

                {/* AI Review */}
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setAiOpen(true)}
                            className="gap-1.5 h-8 text-xs"
                        >
                            <Cpu className="size-3.5" />
                            <span className="hidden sm:inline">AI Review</span>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                        <p className="text-xs">Review architecture with AI</p>
                    </TooltipContent>
                </Tooltip>

                {/* Version history */}
                <VersionHistoryPanel projectId={projectId} onRestored={onVersionRestored} />

                {/* Save */}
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

            {/* Panels — rendered outside the button row so they don't affect layout */}
            <AdrPanel
                projectId={projectId}
                open={adrOpen}
                onClose={() => setAdrOpen(false)}
            />
            <AiReviewPanel
                projectId={projectId}
                open={aiOpen}
                onClose={() => setAiOpen(false)}
            />
        </>
    )
}

// ── Left section ──────────────────────────────────────────────────────────────
// Unchanged from the original — absolute overlay top-left of the canvas.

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
            }}
        >
            <Button variant="ghost" size="icon" className="size-8 bg-white shadow-sm" asChild>
                <Link href={`/home/projects/${projectId}`}>
                    <ArrowLeft className="size-4" />
                </Link>
            </Button>

            <div
                style={{
                    display:        "flex",
                    alignItems:     "center",
                    gap:            6,
                    background:     "#ffffffee",
                    border:         "1px solid #e5e7eb",
                    borderRadius:   8,
                    padding:        "4px 10px",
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