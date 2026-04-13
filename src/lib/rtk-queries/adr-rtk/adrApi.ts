import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"

// ── Types ─────────────────────────────────────────────────────────────────────

export type AdrStatus = "proposed" | "accepted" | "deprecated" | "superseded"

export interface Adr {
    id: string
    projectId: string
    title: string
    decision: string
    reason: string
    consequences: string | null
    status: AdrStatus
    createdById: string
    createdAt: string
}

export interface CreateAdrPayload {
    title: string
    decision: string
    reason: string
    consequences?: string
    status: AdrStatus
}

export interface UpdateAdrPayload {
    title?: string
    decision?: string
    reason?: string
    consequences?: string
    status?: AdrStatus
}

// ── API ───────────────────────────────────────────────────────────────────────

export const adrApi = createApi({
    reducerPath: "adrApi",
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
    tagTypes: ["Adr"],
    endpoints: (builder) => ({

        // GET /adr/:projectId
        getProjectAdrs: builder.query<Adr[], string>({
            query: (projectId) => `/adr/${projectId}`,
            providesTags: (result, _err, projectId) =>
                result
                    ? [
                        ...result.map(({ id }) => ({ type: "Adr" as const, id })),
                        { type: "Adr", id: `LIST-${projectId}` },
                    ]
                    : [{ type: "Adr", id: `LIST-${projectId}` }],
        }),

        // POST /adr/:projectId
        createAdr: builder.mutation<Adr, { projectId: string; body: CreateAdrPayload }>({
            query: ({ projectId, body }) => ({
                url: `/adr/${projectId}`,
                method: "POST",
                body,
            }),
            invalidatesTags: (_result, _err, { projectId }) => [
                { type: "Adr", id: `LIST-${projectId}` },
            ],
        }),

        // PATCH /adr/:id
        updateAdr: builder.mutation<Adr, { id: string; projectId: string; body: UpdateAdrPayload }>({
            query: ({ id, body }) => ({
                url: `/adr/${id}`,
                method: "PATCH",
                body,
            }),
            invalidatesTags: (_result, _err, { id, projectId }) => [
                { type: "Adr", id },
                { type: "Adr", id: `LIST-${projectId}` },
            ],
        }),
    }),
})

export const {
    useGetProjectAdrsQuery,
    useCreateAdrMutation,
    useUpdateAdrMutation,
} = adrApi