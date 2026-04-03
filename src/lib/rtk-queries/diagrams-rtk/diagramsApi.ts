import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"

export interface DiagramVersion {
    id: string
    diagramId: string
    version: number
    data: unknown
    createdAt: string
}

export interface Diagram {
    id: string
    projectId: string
    createdAt: string
    versions: DiagramVersion[]
}

export const diagramsApi = createApi({
    reducerPath: "diagramsApi",
    baseQuery: fetchBaseQuery({
        baseUrl: `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"}/api`,
        prepareHeaders: (headers) => {
            if (typeof window !== "undefined") {
                const token = localStorage.getItem("token")
                if (token) headers.set("Authorization", `Bearer ${token}`)
            }
            return headers
        },
    }),
    tagTypes: ["Diagram", "Version"],
    endpoints: (builder) => ({
        getDiagram: builder.query<Diagram | null, string>({
            query: (projectId) => `/diagrams/${projectId}`,
            providesTags: ["Diagram"],
        }),
        getVersions: builder.query<DiagramVersion[], string>({
            query: (projectId) => `/diagrams/${projectId}/versions`,
            providesTags: ["Version"],
        }),
        saveDiagram: builder.mutation<DiagramVersion, { projectId: string; data: unknown }>({
            query: ({ projectId, data }) => ({
                url: `/diagrams/${projectId}/save`,
                method: "POST",
                body: { data },
            }),
            invalidatesTags: ["Diagram", "Version"],
        }),
        restoreVersion: builder.mutation<DiagramVersion, string>({
            query: (versionId) => ({
                url: `/diagrams/restore/${versionId}`,
                method: "POST",
            }),
            invalidatesTags: ["Diagram", "Version"],
        }),

        getStats: builder.query<{ totalProjects: number; totalVersions: number }, void>({
            query: () => `/diagrams/stats`,
        }),
    }),
})

export const {
    useGetDiagramQuery,
    useGetVersionsQuery,
    useSaveDiagramMutation,
    useRestoreVersionMutation,
    useGetStatsQuery, // ✅ ADD THIS
} = diagramsApi