export type ArchNodeType =
    | "client"
    | "apiGateway"
    | "service"
    | "database"
    | "cache"
    | "queue"
    | "stickyNote"

export type ToolMode = ArchNodeType | "select" | "eraser"

export interface ArchNodeData {
    label: string
    nodeType: ArchNodeType
    customColor?: string   // user-overridden fill color
}

export interface CanvasData {
    nodes: any[]
    edges: any[]
}

// Toolbar definition — what appears in the bottom pill
export const TOOLBAR_ITEMS: {
    type: ToolMode
    label: string
    icon: string
    group: "action" | "node" | "util"
}[] = [
        { type: "select", label: "Select", icon: "↖", group: "action" },
        { type: "client", label: "Client", icon: "🖥", group: "node" },
        { type: "apiGateway", label: "Gateway", icon: "⬡", group: "node" },
        { type: "service", label: "Service", icon: "▭", group: "node" },
        { type: "database", label: "Database", icon: "🗄", group: "node" },
        { type: "cache", label: "Cache", icon: "⚡", group: "node" },
        { type: "queue", label: "Queue", icon: "▱", group: "node" },
        { type: "stickyNote", label: "Note", icon: "📝", group: "node" },
        { type: "eraser", label: "Eraser", icon: "⌫", group: "util" },
    ]

// Default neutral color for all nodes
export const NODE_DEFAULT_BG = "#ffffff"
export const NODE_DEFAULT_BORDER = "#d1d5db"

// Accent color per type — used only for the left accent bar, NOT fill
export const NODE_ACCENT: Record<ArchNodeType, string> = {
    client: "#6366f1",
    apiGateway: "#f59e0b",
    service: "#10b981",
    database: "#3b82f6",
    cache: "#ef4444",
    queue: "#8b5cf6",
    stickyNote: "#fbbf24",
}

// Label per type
export const NODE_TYPE_LABEL: Record<ArchNodeType, string> = {
    client: "Client",
    apiGateway: "API Gateway",
    service: "Service",
    database: "Database",
    cache: "Cache",
    queue: "Queue",
    stickyNote: "Note",
}