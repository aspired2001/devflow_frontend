import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"

// ─────────────────────────────────────────────────────────────────────────────
// Types — derived directly from the backend controller + service return shapes
// ─────────────────────────────────────────────────────────────────────────────

export type Severity = "low" | "medium" | "high"

export interface AiInsight {
    type: string
    message: string
    severity: Severity
}

export interface AiIssue {
    id: string
    severity: Severity
    component: string
    description: string
}

export interface AiSuggestion {
    target: string
    action: string
    benefit: string
}

export interface AiAdr {
    title: string
    status: string
    context: string
    decision: string
    consequences: string
}

export interface AiBlock {
    analysis: string
    issues: AiIssue[]
    suggestions: AiSuggestion[]
    adr: AiAdr[]
}

export interface AiPatterns {
    hasClient: boolean
    hasAPI: boolean
    hasService: boolean
    hasDB: boolean
    hasCache: boolean
    hasQueue: boolean
    isFullySync: boolean
    hasAsync: boolean
    syncEdges: number
    asyncEdges: number
    hasDirectApiCache: boolean
    serviceToDB: boolean
    hasLayeredFlow: boolean
}

export interface AnalyzeResult {
    graph: {
        nodes: { id: string; type: string; metadata?: { label?: string | null } }[]
        edges: { from: string; to: string; type?: string }[]
    }
    patterns: AiPatterns
    insights: AiInsight[]
    ai: AiBlock
    hash?: string
}

// ── POST /ai/:projectId ───────────────────────────────────────────────────────
// Two possible shapes from the controller:
//   Cache/DB hit  → { status: "completed", source: "cache"|"db", result: AnalyzeResult }
//   Job queued    → { status: "pending",   jobId: string }
export interface TriggerResponse {
    status: "completed" | "pending"
    jobId?: string
    source?: "cache" | "db"
    result?: AnalyzeResult
}

// ── GET /ai/status/:jobId ─────────────────────────────────────────────────────
// { status: "pending" | "completed" | "failed", result: AnalyzeResult | null }
export interface StatusResponse {
    status: "pending" | "completed" | "failed"
    result: AnalyzeResult | null
}

// ─────────────────────────────────────────────────────────────────────────────
// RTK API — exactly two endpoints, no extras
// ─────────────────────────────────────────────────────────────────────────────

export const aiApi = createApi({
    reducerPath: "aiApi",
    baseQuery: fetchBaseQuery({
        baseUrl: `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"}/api`,
        prepareHeaders: (headers) => {
            const token =
                typeof window !== "undefined" ? localStorage.getItem("token") : null
            if (token) headers.set("Authorization", `Bearer ${token}`)
            return headers
        },
    }),
    endpoints: (builder) => ({

        // Step 1 — POST /ai/:projectId
        triggerAnalysis: builder.mutation<TriggerResponse, string>({
            query: (projectId) => ({
                url: `/ai/${projectId}`,
                method: "POST",
            }),
        }),

        // Step 2 — GET /ai/status/:jobId   (polled at 2 s intervals)
        pollStatus: builder.query<StatusResponse, string>({
            query: (jobId) => `/ai/status/${jobId}`,
        }),

    }),
})

export const {
    useTriggerAnalysisMutation,
    usePollStatusQuery,
} = aiApi