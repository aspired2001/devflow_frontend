import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"

export interface Project {
    id: string
    name: string
    ownerId: string
    createdAt: string
}

export const projectsApi = createApi({
    reducerPath: "projectsApi",
    baseQuery: fetchBaseQuery({
        baseUrl: `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"}/api`,
        prepareHeaders: (headers) => {
            // Must read inside prepareHeaders (called per-request), not at module level
            if (typeof window !== "undefined") {
                const token = localStorage.getItem("token")
                if (token) headers.set("Authorization", `Bearer ${token}`)
            }
            return headers
        },
    }),
    tagTypes: ["Project"],
    endpoints: (builder) => ({
        getProjects: builder.query<Project[], void>({
            query: () => "/projects",
            providesTags: ["Project"],
        }),
        createProject: builder.mutation<Project, { name: string }>({
            query: (body) => ({
                url: "/projects",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Project"],
        }),
        updateProject: builder.mutation<Project, { id: string; name: string }>({
            query: ({ id, name }) => ({
                url: `/projects/${id}`,
                method: "PATCH",
                body: { name },
            }),
            invalidatesTags: ["Project"],
        }),
        deleteProject: builder.mutation<void, string>({
            query: (id) => ({
                url: `/projects/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Project"],
        }),
    }),
})

export const {
    useGetProjectsQuery,
    useCreateProjectMutation,
    useUpdateProjectMutation,
    useDeleteProjectMutation,
} = projectsApi