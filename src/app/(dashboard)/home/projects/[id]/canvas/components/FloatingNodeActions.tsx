"use client"

import { useEffect, useState } from "react"
import { Node } from "@xyflow/react"
import { Trash2, Palette } from "lucide-react"
import { NODE_ACCENT, type ArchNodeData } from "../types/types"

const COLOR_SWATCHES = [
    "#ffffff",
    "#fef9c3",
    "#dcfce7",
    "#dbeafe",
    "#fce7f3",
    "#ede9fe",
    "#ffedd5",
    "#f1f5f9",
]

interface FloatingNodeActionsProps {
    node: Node | null
    onColorChange: (nodeId: string, color: string) => void
    onDelete: (nodeId: string) => void
}

export function FloatingNodeActions({
    node,
    onColorChange,
    onDelete,
}: FloatingNodeActionsProps) {
    const [showColors, setShowColors] = useState(false)

    useEffect(() => {
        setShowColors(false)
    }, [node?.id])

    if (!node) return null

    const nodeData = node.data as unknown as ArchNodeData
    const accent = NODE_ACCENT[nodeData.nodeType] ?? "#64748b"

    return (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1 pointer-events-none">
            {/* Main action bar */}
            <div className="pointer-events-auto flex items-center gap-1 bg-white border border-gray-200 rounded-lg shadow-md px-1.5 py-1">
                <button
                    onClick={() => setShowColors((v) => !v)}
                    className="flex items-center gap-1 px-2 py-1 rounded-md text-xs text-gray-600 hover:bg-gray-100 transition-colors"
                    title="Fill color"
                >
                    <Palette className="size-3.5" />
                    <span
                        className="w-3 h-3 rounded-sm border border-gray-300 inline-block"
                        style={{ backgroundColor: nodeData.customColor ?? "#fff" }}
                    />
                </button>

                <div className="w-px h-4 bg-gray-200" />

                <button
                    onClick={() => onDelete(node.id)}
                    className="flex items-center gap-1 px-2 py-1 rounded-md text-xs text-red-500 hover:bg-red-50 transition-colors"
                    title="Delete node"
                >
                    <Trash2 className="size-3.5" />
                </button>
            </div>

            {/* Color swatches */}
            {showColors && (
                <div className="pointer-events-auto flex items-center gap-1 bg-white border border-gray-200 rounded-lg shadow-md px-2 py-1.5">
                    {COLOR_SWATCHES.map((color) => (
                        <button
                            key={color}
                            onClick={() => {
                                onColorChange(node.id, color)
                                setShowColors(false)
                            }}
                            className="w-5 h-5 rounded-sm border border-gray-300 hover:scale-110 transition-transform"
                            style={{ backgroundColor: color }}
                            title={color}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}