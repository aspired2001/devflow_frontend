import React, { memo, useState, useRef, useEffect, useCallback } from "react"
import { Handle, Position, NodeProps, NodeResizer } from "@xyflow/react"
import {
    NODE_ACCENT,
    NODE_DEFAULT_BORDER,
    NODE_TYPE_LABEL,
    type ArchNodeData,
    type ArchNodeType,
} from "../types/types"

// ── SVG shape overlays ────────────────────────────────────────────────────────

function HexagonShape({ color }: { color: string }) {
    return (
        <svg viewBox="0 0 60 52" className="absolute inset-0 w-full h-full pointer-events-none opacity-10">
            <polygon points="30,2 58,16 58,36 30,50 2,36 2,16" fill={color} />
        </svg>
    )
}

function CylinderShape({ color }: { color: string }) {
    return (
        <svg viewBox="0 0 60 52" className="absolute inset-0 w-full h-full pointer-events-none opacity-10">
            <ellipse cx="30" cy="10" rx="28" ry="8" fill={color} />
            <rect x="2" y="10" width="56" height="32" fill={color} />
            <ellipse cx="30" cy="42" rx="28" ry="8" fill={color} />
        </svg>
    )
}

function ParallelogramShape({ color }: { color: string }) {
    return (
        <svg viewBox="0 0 60 52" className="absolute inset-0 w-full h-full pointer-events-none opacity-10">
            <polygon points="12,2 58,2 48,50 2,50" fill={color} />
        </svg>
    )
}

const SHAPE_MAP: Partial<Record<ArchNodeType, (color: string) => React.ReactElement>> = {
    apiGateway: (c) => <HexagonShape color={c} />,
    database:   (c) => <CylinderShape color={c} />,
    queue:      (c) => <ParallelogramShape color={c} />,
}

// ── Main node ─────────────────────────────────────────────────────────────────

function ArchNodeComponent({ data, selected, id }: NodeProps) {
    const nodeData = data as unknown as ArchNodeData
    const accent = NODE_ACCENT[nodeData.nodeType] ?? "#64748b"
    const bg = nodeData.customColor ?? "#ffffff"
    const typeLabel = NODE_TYPE_LABEL[nodeData.nodeType] ?? nodeData.nodeType
    const ShapeFn = SHAPE_MAP[nodeData.nodeType]

    const [editing, setEditing] = useState(false)
    const [draft, setDraft] = useState(nodeData.label)
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (!editing) setDraft(nodeData.label)
    }, [nodeData.label, editing])

    useEffect(() => {
        if (editing) inputRef.current?.focus()
    }, [editing])

    const commitEdit = useCallback(() => {
        setEditing(false)
        const el = document.getElementById(`arch-node-${id}`)
        el?.dispatchEvent(
            new CustomEvent("arch:labeledit", {
                bubbles: true,
                detail: { nodeId: id, label: draft.trim() || nodeData.label },
            })
        )
    }, [draft, id, nodeData.label])

    // ── Sticky Note ───────────────────────────────────────────────────────
    if (nodeData.nodeType === "stickyNote") {
        return (
            <div
                id={`arch-node-${id}`}
                className="relative min-w-35 min-h-20 rounded-sm border"
                style={{
                    background: nodeData.customColor ?? "#fef9c3",
                    borderColor: "#fde047",
                    boxShadow: selected ? "0 0 0 2px #fbbf24" : "2px 2px 6px rgba(0,0,0,0.1)",
                }}
                onDoubleClick={() => setEditing(true)}
            >
                <NodeResizer
                    minWidth={120}
                    minHeight={60}
                    isVisible={selected}
                    lineClassName="border-yellow-400"
                    handleClassName="bg-yellow-400! border-white!"
                />
                <div className="p-3 h-full">
                    {editing ? (
                        <input
                            ref={inputRef}
                            aria-label="Edit sticky note label"
                            placeholder="Type here..."
                            className="w-full bg-transparent text-sm text-gray-700 outline-none font-medium"
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            onBlur={commitEdit}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") commitEdit()
                                if (e.key === "Escape") { setEditing(false); setDraft(nodeData.label) }
                            }}
                        />
                    ) : (
                        <p className="text-sm text-gray-700 font-medium whitespace-pre-wrap wrap-break-word">
                            {nodeData.label || "Double-click to edit"}
                        </p>
                    )}
                </div>
                <Handle type="source" position={Position.Right} className="opacity-0! hover:opacity-100!" />
                <Handle type="target" position={Position.Left}  className="opacity-0! hover:opacity-100!" />
            </div>
        )
    }

    // ── Architecture node ─────────────────────────────────────────────────
    return (
        <div
            id={`arch-node-${id}`}
            className="relative min-w-[150px] rounded-lg border overflow-hidden"
            style={{
                background: bg,
                borderColor: selected ? accent : NODE_DEFAULT_BORDER,
                boxShadow: selected
                    ? `0 0 0 2px ${accent}60, 0 2px 8px rgba(0,0,0,0.08)`
                    : "0 1px 4px rgba(0,0,0,0.08)",
            }}
            onDoubleClick={() => setEditing(true)}
        >
            <NodeResizer
                minWidth={130}
                minHeight={50}
                isVisible={selected}
                lineClassName="border-gray-400"
                handleClassName="bg-white! border-gray-400!"
            />

            {ShapeFn && ShapeFn(accent)}

            {/* Left accent bar */}
            <div
                className="absolute left-0 top-0 bottom-0 w-1 rounded-l-lg"
                style={{ backgroundColor: accent }}
            />

            <div className="pl-3 pr-3 py-2.5">
                <div
                    className="text-[10px] font-bold uppercase tracking-widest mb-1"
                    style={{ color: accent }}
                >
                    {typeLabel}
                </div>

                {editing ? (
                    <input
                        ref={inputRef}
                        aria-label="Edit node label"
                        placeholder="Node label..."
                        className="w-full bg-transparent text-sm font-semibold text-gray-800 outline-none border-b border-gray-300"
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        onBlur={commitEdit}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") commitEdit()
                            if (e.key === "Escape") { setEditing(false); setDraft(nodeData.label) }
                        }}
                    />
                ) : (
                    <div className="text-sm font-semibold text-gray-800 leading-tight">
                        {nodeData.label}
                    </div>
                )}
            </div>

            <Handle type="target"  position={Position.Top}    className="w-2! h-2! bg-gray-300! border-white! hover:bg-gray-500!" />
            <Handle type="source"  position={Position.Bottom} className="w-2! h-2! bg-gray-300! border-white! hover:bg-gray-500!" />
            <Handle type="target"  position={Position.Left}   id="left-t"  className="w-2! h-2! bg-gray-300! border-white! hover:bg-gray-500!" />
            <Handle type="source"  position={Position.Right}  id="right-s" className="w-2! h-2! bg-gray-300! border-white! hover:bg-gray-500!" />
        </div>
    )
}

export const archNode = memo(ArchNodeComponent)

export const nodeTypes = {
    archNode,
}