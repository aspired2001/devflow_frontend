import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"

interface AuthRequest {
    email: string
    password: string
}

interface AuthResponse {
    token: string
}

export const authApi = createApi({
    reducerPath: "authApi",
    baseQuery: fetchBaseQuery({
        baseUrl: `${process.env.NEXT_PUBLIC_API_URL}/api` || "http://localhost:5000/api",
    }),
    endpoints: (builder) => ({
        signup: builder.mutation<AuthResponse, AuthRequest>({
            query: (body) => ({
                url: "/auth/signup",
                method: "POST",
                body,
            }),
        }),
        login: builder.mutation<AuthResponse, AuthRequest>({
            query: (body) => ({
                url: "/auth/login",
                method: "POST",
                body,
            }),
        }),
    }),
})

export const { useSignupMutation, useLoginMutation } = authApi