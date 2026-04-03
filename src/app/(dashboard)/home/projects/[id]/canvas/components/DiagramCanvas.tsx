"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
    ReactFlow,
    Background,
    BackgroundVariant,
    Controls,
    MiniMap,
    Node,
    Edge,
    Connection,
    useNodesState,
    useEdgesState,
    addEdge,
    ReactFlowInstance,
    EdgeLabelRenderer,
    BaseEdge,
    getSmoothStepPath,
    type EdgeProps,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"

import { nodeTypes } from "./ArchNode"
import { CanvasToolbar } from "./CanvasToolbar"
import { FloatingNodeActions } from "./FloatingNodeActions"
import {
    type ToolMode,
    type ArchNodeType,
    type ArchNodeData,
    type CanvasData,
    NODE_ACCENT,
} from "../types/types"
import {
    useGetDiagramQuery,
    useSaveDiagramMutation,
} from "@/lib/rtk-queries/diagrams-rtk/diagramsApi"
import { useGetProjectsQuery } from "@/lib/rtk-queries/projects-rtk/projectsApi"

type BgStyle = "dots" | "lines" | "none"

interface DiagramCanvasProps {
    projectId: string
}

let nodeIdCounter = 1
function genId() {
    return `node_${Date.now()}_${nodeIdCounter++}`
}

// ── Editable edge ─────────────────────────────────────────────────────────────
function EditableEdge({
    id, sourceX, sourceY, targetX, targetY,
    sourcePosition, targetPosition, data, selected,
}: EdgeProps) {
    const [editing, setEditing] = useState(false)
    const [draft, setDraft] = useState((data?.label as string) ?? "")
    const [edgePath, labelX, labelY] = getSmoothStepPath({
        sourceX, sourceY, sourcePosition,
        targetX, targetY, targetPosition,
    })

    const commit = () => {
        setEditing(false)
        document.dispatchEvent(
            new CustomEvent("arch:edgelabeledit", { detail: { edgeId: id, label: draft } })
        )
    }

    return (
        <>
            <BaseEdge
                id={id}
                path={edgePath}
                style={{
                    stroke: selected ? "#6366f1" : "#9ca3af",
                    strokeWidth: selected ? 2 : 1.5,
                }}
            />
            <EdgeLabelRenderer>
                <div
                    style={{
                        position: "absolute",
                        transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
                        pointerEvents: "all",
                    }}
                    className="nodrag nopan"
                    onDoubleClick={() => setEditing(true)}
                >
                    {editing ? (
                        <input
                            autoFocus
                            aria-label="Edit edge label"
                            placeholder="e.g. REST, gRPC..."
                            className="text-xs border border-gray-300 rounded px-1.5 py-0.5 bg-white shadow-sm outline-none min-w-15"
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            onBlur={commit}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") commit()
                                if (e.key === "Escape") setEditing(false)
                            }}
                        />
                    ) : (data?.label as string) ? (
                        <span className="text-xs bg-white border border-gray-200 rounded px-1.5 py-0.5 text-gray-600 shadow-sm cursor-pointer">
                            {data?.label as string}
                        </span>
                    ) : null}
                </div>
            </EdgeLabelRenderer>
        </>
    )
}

const edgeTypes = { editableEdge: EditableEdge }

// ── Main canvas ───────────────────────────────────────────────────────────────
export function DiagramCanvas({ projectId }: DiagramCanvasProps) {
    // Explicit generics fix the `never[]` inference error
    const [nodes, setNodes, onNodesChange] = useNodesState<Node>([])
    const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])

    const [selectedNode, setSelectedNode] = useState<Node | null>(null)
    const [isDirty, setIsDirty] = useState(false)
    const [rfInstance, setRfInstance] = useState<ReactFlowInstance | null>(null)
    const [activeTool, setActiveTool] = useState<ToolMode>("select")
    const [bgStyle, setBgStyle] = useState<BgStyle>("dots")
    const containerRef = useRef<HTMLDivElement>(null)
    const isHydrated = useRef(false)

    const { data: diagram, refetch: refetchDiagram } = useGetDiagramQuery(projectId, { skip: !projectId })
    const { data: projects = [] } = useGetProjectsQuery()
    const [saveDiagram, { isLoading: isSaving }] = useSaveDiagramMutation()
    const project = projects.find((p) => p.id === projectId)

    // ── Hydrate ───────────────────────────────────────────────────────────
    useEffect(() => {
        if (!diagram) return
        const latest = diagram.versions?.[0]
        if (latest) {
            const d = latest.data as CanvasData
            if (d?.nodes) setNodes(d.nodes as Node[])
            if (d?.edges) setEdges(d.edges as Edge[])
        }
        isHydrated.current = true
        setIsDirty(false)
    }, [diagram])

    // ── Inline label edit events ──────────────────────────────────────────
    useEffect(() => {
        const handler = (e: Event) => {
            const { nodeId, label } = (e as CustomEvent).detail
            setNodes((nds) =>
                nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, label } } : n)
            )
            setSelectedNode((prev) =>
                prev && prev.id === nodeId
                    ? { ...prev, data: { ...prev.data, label } }
                    : prev
            )
            setIsDirty(true)
        }
        document.addEventListener("arch:labeledit", handler)
        return () => document.removeEventListener("arch:labeledit", handler)
    }, [])

    // ── Edge label edit events ────────────────────────────────────────────
    useEffect(() => {
        const handler = (e: Event) => {
            const { edgeId, label } = (e as CustomEvent).detail
            setEdges((eds) =>
                eds.map((edge) => edge.id === edgeId ? { ...edge, data: { ...edge.data, label } } : edge)
            )
            setIsDirty(true)
        }
        document.addEventListener("arch:edgelabeledit", handler)
        return () => document.removeEventListener("arch:edgelabeledit", handler)
    }, [])

    // ── Dirty tracking ────────────────────────────────────────────────────
    const handleNodesChange = useCallback((changes: any) => {
        onNodesChange(changes)
        if (isHydrated.current) setIsDirty(true)
    }, [onNodesChange])

    const handleEdgesChange = useCallback((changes: any) => {
        onEdgesChange(changes)
        if (isHydrated.current) setIsDirty(true)
    }, [onEdgesChange])

    // ── Connect ───────────────────────────────────────────────────────────
    const onConnect = useCallback((connection: Connection) => {
        setEdges((eds) => addEdge({ ...connection, type: "editableEdge", data: { label: "" } }, eds))
        setIsDirty(true)
    }, [setEdges])

    // ── Pane click — place node ───────────────────────────────────────────
    const onPaneClick = useCallback((e: React.MouseEvent) => {
        setSelectedNode(null)
        if (activeTool === "select" || activeTool === "eraser") return

        const nodeType = activeTool as ArchNodeType
        const bounds = containerRef.current?.getBoundingClientRect()
        const viewport = rfInstance?.getViewport()
        if (!bounds || !viewport) return

        const x = (e.clientX - bounds.left - viewport.x) / viewport.zoom
        const y = (e.clientY - bounds.top - viewport.y) / viewport.zoom

        const newNode: Node = {
            id: genId(),
            type: "archNode",
            position: { x, y },
            data: {
                label: nodeType.charAt(0).toUpperCase() + nodeType.slice(1),
                nodeType,
                customColor: undefined,
            } as unknown as Record<string, unknown>,
        }

        setNodes((nds) => [...nds, newNode])
        setIsDirty(true)
        setActiveTool("select")
    }, [activeTool, rfInstance, setNodes])

    // ── Node click ────────────────────────────────────────────────────────
    const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
        if (activeTool === "eraser") {
            setNodes((nds) => nds.filter((n) => n.id !== node.id))
            setEdges((eds) => eds.filter((e) => e.source !== node.id && e.target !== node.id))
            setIsDirty(true)
            return
        }
        setSelectedNode(node)
    }, [activeTool, setNodes, setEdges])

    // ── Edge click ────────────────────────────────────────────────────────
    const onEdgeClick = useCallback((_: React.MouseEvent, edge: Edge) => {
        if (activeTool === "eraser") {
            setEdges((eds) => eds.filter((e) => e.id !== edge.id))
            setIsDirty(true)
        }
    }, [activeTool, setEdges])

    // ── Color change ──────────────────────────────────────────────────────
    const handleColorChange = useCallback((nodeId: string, color: string) => {
        setNodes((nds) =>
            nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, customColor: color } } : n)
        )
        setSelectedNode((prev) =>
            prev && prev.id === nodeId
                ? { ...prev, data: { ...prev.data, customColor: color } }
                : prev
        )
        setIsDirty(true)
    }, [setNodes])

    // ── Delete node ───────────────────────────────────────────────────────
    const handleDeleteNode = useCallback((nodeId: string) => {
        setNodes((nds) => nds.filter((n) => n.id !== nodeId))
        setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId))
        setSelectedNode(null)
        setIsDirty(true)
    }, [setNodes, setEdges])

    // ── Save ──────────────────────────────────────────────────────────────
    const handleSave = useCallback(async () => {
        if (!projectId) return
        try {
            await saveDiagram({ projectId, data: { nodes, edges } }).unwrap()
            setIsDirty(false)
        } catch {}
    }, [nodes, edges, projectId, saveDiagram])

    // ── Restore ───────────────────────────────────────────────────────────
    const handleVersionRestored = useCallback(async () => {
        isHydrated.current = false
        await refetchDiagram()
    }, [refetchDiagram])

    const cursorStyle =
        activeTool === "eraser" ? "cursor-cell" :
        activeTool !== "select" ? "cursor-crosshair" :
        "cursor-default"

    const bgVariant =
        bgStyle === "dots"  ? BackgroundVariant.Dots  :
        bgStyle === "lines" ? BackgroundVariant.Lines :
        undefined

    return (
        <div ref={containerRef} className={`w-full h-screen relative bg-gray-50 ${cursorStyle}`}>
            <CanvasToolbar
                activeTool={activeTool}
                onToolChange={setActiveTool}
                bgStyle={bgStyle}
                onBgStyleChange={setBgStyle}
                projectId={projectId}
                projectName={project?.name ?? "Loading..."}
                isSaving={isSaving}
                isDirty={isDirty}
                onSave={handleSave}
                onVersionRestored={handleVersionRestored}
            />

            {activeTool === "select" && (
                <FloatingNodeActions
                    node={selectedNode}
                    onColorChange={handleColorChange}
                    onDelete={handleDeleteNode}
                />
            )}

            <div className="absolute inset-0 top-12">
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={handleNodesChange}
                    onEdgesChange={handleEdgesChange}
                    onConnect={onConnect}
                    onNodeClick={onNodeClick}
                    onEdgeClick={onEdgeClick}
                    onPaneClick={onPaneClick}
                    onInit={setRfInstance}
                    nodeTypes={nodeTypes}
                    edgeTypes={edgeTypes}
                    defaultEdgeOptions={{ type: "editableEdge", data: { label: "" } }}
                    fitView
                    fitViewOptions={{ padding: 0.2 }}
                    deleteKeyCode="Delete"
                    multiSelectionKeyCode="Shift"
                    nodesDraggable={activeTool === "select"}
                    nodesConnectable={activeTool === "select"}
                    elementsSelectable={activeTool === "select"}
                >
                    {bgVariant && (
                        <Background variant={bgVariant} gap={20} size={1} color="#d1d5db" />
                    )}
                    <Controls position="bottom-right" className="bottom-20!" />
                    <MiniMap
                        position="bottom-left"
                        className="rounded-xl! border! border-gray-200! shadow-md! bottom-20!"
                        nodeColor={(node) => {
                            const d = node.data as unknown as ArchNodeData
                            return d?.customColor ?? (d?.nodeType ? NODE_ACCENT[d.nodeType] ?? "#64748b" : "#64748b")
                        }}
                    />
                </ReactFlow>
            </div>
        </div>
    )
}