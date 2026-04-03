"use client"

import { useCallback } from "react"
import { convertToExcalidrawElements } from "@excalidraw/excalidraw"
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types"
import { CaptureUpdateAction } from "@excalidraw/excalidraw"

// ── Architecture shape definitions ───────────────────────────────────────────
// Each one produces Excalidraw elements with customData so the AI reviewer
// can later reconstruct the architecture graph.

const ARCH_SHAPES = [
    {
        archType: "client",
        label: "Client",
        color: "#e0e7ff",
        stroke: "#6366f1",
        icon: "🖥",
        description: "Browser, mobile app, external consumer",
        elements: (x: number, y: number) =>
            convertToExcalidrawElements([
                {
                    type: "rectangle",
                    x,
                    y,
                    width: 160,
                    height: 64,
                    strokeColor: "#6366f1",
                    backgroundColor: "#e0e7ff",
                    fillStyle: "solid" as const,
                    strokeWidth: 2,
                    roundness: { type: 3 },
                    customData: { archType: "client", archLabel: "Client" },
                },
                {
                    type: "text",
                    x: x + 8,
                    y: y + 8,
                    text: "🖥 Client",
                    fontSize: 14,
                    fontFamily: 3,
                    strokeColor: "#4338ca",
                    customData: { archType: "client-label" },
                },
            ]),
    },
    {
        archType: "apiGateway",
        label: "API Gateway",
        color: "#fef3c7",
        stroke: "#f59e0b",
        icon: "⚡",
        description: "Entry point, routes traffic",
        elements: (x: number, y: number) =>
            convertToExcalidrawElements([
                {
                    type: "diamond",
                    x,
                    y,
                    width: 180,
                    height: 80,
                    strokeColor: "#f59e0b",
                    backgroundColor: "#fef3c7",
                    fillStyle: "solid" as const,
                    strokeWidth: 2,
                    customData: { archType: "apiGateway", archLabel: "API Gateway" },
                },
                {
                    type: "text",
                    x: x + 28,
                    y: y + 28,
                    text: "⚡ API Gateway",
                    fontSize: 13,
                    fontFamily: 3,
                    strokeColor: "#b45309",
                    customData: { archType: "apiGateway-label" },
                },
            ]),
    },
    {
        archType: "service",
        label: "Service",
        color: "#d1fae5",
        stroke: "#10b981",
        icon: "⚙️",
        description: "Backend microservice or module",
        elements: (x: number, y: number) =>
            convertToExcalidrawElements([
                {
                    type: "rectangle",
                    x,
                    y,
                    width: 160,
                    height: 64,
                    strokeColor: "#10b981",
                    backgroundColor: "#d1fae5",
                    fillStyle: "solid" as const,
                    strokeWidth: 2,
                    roundness: { type: 3 },
                    customData: { archType: "service", archLabel: "Service" },
                },
                {
                    type: "text",
                    x: x + 8,
                    y: y + 8,
                    text: "⚙️ Service",
                    fontSize: 14,
                    fontFamily: 3,
                    strokeColor: "#065f46",
                    customData: { archType: "service-label" },
                },
            ]),
    },
    {
        archType: "database",
        label: "Database",
        color: "#dbeafe",
        stroke: "#3b82f6",
        icon: "🗄",
        description: "PostgreSQL, MySQL, MongoDB",
        elements: (x: number, y: number) =>
            convertToExcalidrawElements([
                {
                    type: "ellipse",
                    x,
                    y,
                    width: 160,
                    height: 72,
                    strokeColor: "#3b82f6",
                    backgroundColor: "#dbeafe",
                    fillStyle: "solid" as const,
                    strokeWidth: 2,
                    customData: { archType: "database", archLabel: "Database" },
                },
                {
                    type: "text",
                    x: x + 16,
                    y: y + 24,
                    text: "🗄 Database",
                    fontSize: 14,
                    fontFamily: 3,
                    strokeColor: "#1d4ed8",
                    customData: { archType: "database-label" },
                },
            ]),
    },
    {
        archType: "cache",
        label: "Cache",
        color: "#fee2e2",
        stroke: "#ef4444",
        icon: "⚡",
        description: "Redis, Memcached",
        elements: (x: number, y: number) =>
            convertToExcalidrawElements([
                {
                    type: "rectangle",
                    x,
                    y,
                    width: 160,
                    height: 64,
                    strokeColor: "#ef4444",
                    backgroundColor: "#fee2e2",
                    fillStyle: "solid" as const,
                    strokeWidth: 2,
                    strokeStyle: "dashed" as const,
                    roundness: { type: 3 },
                    customData: { archType: "cache", archLabel: "Cache" },
                },
                {
                    type: "text",
                    x: x + 8,
                    y: y + 8,
                    text: "⚡ Cache",
                    fontSize: 14,
                    fontFamily: 3,
                    strokeColor: "#991b1b",
                    customData: { archType: "cache-label" },
                },
            ]),
    },
    {
        archType: "queue",
        label: "Queue",
        color: "#ede9fe",
        stroke: "#8b5cf6",
        icon: "📬",
        description: "Kafka, RabbitMQ, BullMQ",
        elements: (x: number, y: number) =>
            convertToExcalidrawElements([
                {
                    type: "rectangle",
                    x,
                    y,
                    width: 160,
                    height: 64,
                    strokeColor: "#8b5cf6",
                    backgroundColor: "#ede9fe",
                    fillStyle: "solid" as const,
                    strokeWidth: 2,
                    customData: { archType: "queue", archLabel: "Queue" },
                },
                {
                    type: "text",
                    x: x + 8,
                    y: y + 8,
                    text: "📬 Queue",
                    fontSize: 14,
                    fontFamily: 3,
                    strokeColor: "#5b21b6",
                    customData: { archType: "queue-label" },
                },
            ]),
    },
] as const

// ── Panel component ───────────────────────────────────────────────────────────

interface ArchShapesPanelProps {
    excalidrawAPI: ExcalidrawImperativeAPI | null
}

export function ArchShapesPanel({ excalidrawAPI }: ArchShapesPanelProps) {
    const insertShape = useCallback(
        (shape: (typeof ARCH_SHAPES)[number]) => {
            if (!excalidrawAPI) return

            // Place in center of current viewport
            const appState = excalidrawAPI.getAppState()
            const { scrollX, scrollY, zoom } = appState
            const x = -scrollX + window.innerWidth / 2 / zoom.value - 80
            const y = -scrollY + window.innerHeight / 2 / zoom.value - 40

            const newElements = shape.elements(x, y)
            const existingElements = excalidrawAPI.getSceneElements()

            excalidrawAPI.updateScene({
                elements: [...existingElements, ...newElements],
                captureUpdate: CaptureUpdateAction.IMMEDIATELY,
            })
        },
        [excalidrawAPI]
    )

    return (
        <div
            style={{
                position:      "absolute",
                left:          12,
                top:           "50%",
                transform:     "translateY(-50%)",
                zIndex:        10,
                background:    "#ffffff",
                border:        "1px solid #e5e7eb",
                borderRadius:  12,
                boxShadow:     "0 4px 20px rgba(0,0,0,0.10)",
                padding:       "10px 8px",
                display:       "flex",
                flexDirection: "column",
                gap:           6,
                pointerEvents: "all",
            }}
        >
            <p
                style={{
                    fontSize:      9,
                    fontWeight:    700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color:         "#9ca3af",
                    textAlign:     "center",
                    margin:        "0 0 4px 0",
                    lineHeight:    1,
                }}
            >
                Arch
            </p>

            {ARCH_SHAPES.map((shape) => (
                <button
                    key={shape.archType}
                    onClick={() => insertShape(shape)}
                    title={`Insert ${shape.label} — ${shape.description}`}
                    style={{
                        display:        "flex",
                        flexDirection:  "column",
                        alignItems:     "center",
                        justifyContent: "center",
                        gap:            3,
                        width:          52,
                        height:         48,
                        border:         `2px solid ${shape.stroke}20`,
                        borderRadius:   8,
                        background:     shape.color,
                        cursor:         "pointer",
                        padding:        "4px 2px",
                        transition:     "all 0.15s",
                        outline:        "none",
                    }}
                    onMouseEnter={(e) => {
                        const el = e.currentTarget as HTMLButtonElement
                        el.style.borderColor = shape.stroke
                        el.style.boxShadow = `0 0 0 2px ${shape.stroke}30`
                        el.style.transform = "scale(1.05)"
                    }}
                    onMouseLeave={(e) => {
                        const el = e.currentTarget as HTMLButtonElement
                        el.style.borderColor = `${shape.stroke}20`
                        el.style.boxShadow = "none"
                        el.style.transform = "scale(1)"
                    }}
                >
                    <span style={{ fontSize: 16, lineHeight: 1 }}>{shape.icon}</span>
                    <span
                        style={{
                            fontSize:   9,
                            fontWeight: 600,
                            color:      shape.stroke,
                            textAlign:  "center",
                            lineHeight: 1.1,
                            whiteSpace: "nowrap",
                        }}
                    >
                        {shape.label}
                    </span>
                </button>
            ))}
        </div>
    )
}