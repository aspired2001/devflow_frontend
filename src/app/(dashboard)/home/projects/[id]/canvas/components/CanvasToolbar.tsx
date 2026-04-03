"use client"

import { TOOLBAR_ITEMS, type ToolMode } from "../types/types"
import { Save, GitBranch } from "lucide-react"
import { Button } from "@/components/ui/button"
import { VersionHistoryPanel } from "@/app/(dashboard)/home/projects/components/VersionHistoryPanel"
import Link from "next/link"
import { ArrowLeft, Layers } from "lucide-react"
import { Badge } from "@/components/ui/badge"

type BgStyle = "dots" | "lines" | "none"

interface CanvasToolbarProps {
    activeTool: ToolMode
    onToolChange: (tool: ToolMode) => void
    bgStyle: BgStyle
    onBgStyleChange: (s: BgStyle) => void
    projectId: string
    projectName: string
    isSaving: boolean
    isDirty: boolean
    onSave: () => void
    onVersionRestored: () => void
}

const BG_ICONS: Record<BgStyle, string> = {
    dots:  "·",
    lines: "≡",
    none:  "□",
}

export function CanvasToolbar({
    activeTool,
    onToolChange,
    bgStyle,
    onBgStyleChange,
    projectId,
    projectName,
    isSaving,
    isDirty,
    onSave,
    onVersionRestored,
}: CanvasToolbarProps) {

    const cycleBg = () => {
        const order: BgStyle[] = ["dots", "lines", "none"]
        const next = order[(order.indexOf(bgStyle) + 1) % order.length]
        onBgStyleChange(next)
    }

    return (
        <>
            {/* Top bar — project name, save, version history */}
            <header className="absolute top-0 left-0 right-0 z-20 h-12 flex items-center justify-between px-3 bg-white border-b border-gray-200">
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" className="size-8" asChild>
                        <Link href={`/home/projects/${projectId}`}>
                            <ArrowLeft className="size-4" />
                        </Link>
                    </Button>
                    <div className="flex items-center gap-1.5">
                        <Layers className="size-4 text-muted-foreground" />
                        <span className="text-sm font-semibold text-gray-800 max-w-[200px] truncate">
                            {projectName}
                        </span>
                        {isDirty && (
                            <Badge variant="secondary" className="text-[10px] h-4 px-1.5">
                                unsaved
                            </Badge>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-2">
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
            </header>

            {/* Bottom pill toolbar — tool selection */}
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-0.5 bg-white border border-gray-200 rounded-xl shadow-lg px-1.5 py-1.5">
                {TOOLBAR_ITEMS.map((item, i) => {
                    // Separator before eraser
                    const showSep = i > 0 && TOOLBAR_ITEMS[i - 1].group !== item.group
                    const isActive = activeTool === item.type
                    const isEraser = item.type === "eraser"

                    return (
                        <div key={item.type} className="flex items-center">
                            {showSep && (
                                <div className="w-px h-6 bg-gray-200 mx-1" />
                            )}
                            <button
                                onClick={() => onToolChange(item.type)}
                                title={item.label}
                                className={`
                                    flex flex-col items-center justify-center gap-0.5
                                    w-11 h-11 rounded-lg text-xs font-medium
                                    transition-all duration-100
                                    ${isActive
                                        ? isEraser
                                            ? "bg-red-50 text-red-600 ring-1 ring-red-300"
                                            : "bg-gray-100 text-gray-900 ring-1 ring-gray-300"
                                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
                                    }
                                `}
                            >
                                <span className="text-base leading-none">{item.icon}</span>
                                <span className="text-[9px] leading-none">{item.label}</span>
                            </button>
                        </div>
                    )
                })}

                {/* Background style toggle */}
                <div className="w-px h-6 bg-gray-200 mx-1" />
                <button
                    onClick={cycleBg}
                    title={`Background: ${bgStyle}`}
                    className="flex flex-col items-center justify-center gap-0.5 w-11 h-11 rounded-lg text-xs font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-800 transition-all"
                >
                    <span className="text-base leading-none font-bold">
                        {BG_ICONS[bgStyle]}
                    </span>
                    <span className="text-[9px] leading-none">Grid</span>
                </button>
            </div>
        </>
    )
}