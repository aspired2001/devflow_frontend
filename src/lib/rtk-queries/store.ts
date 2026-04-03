import { configureStore } from "@reduxjs/toolkit"
import { authApi } from "./auth-rtk/authApi"
import { projectsApi } from "./projects-rtk/projectsApi"
import { diagramsApi } from "./diagrams-rtk/diagramsApi"

export const store = configureStore({
    reducer: {
        [authApi.reducerPath]: authApi.reducer,
        [projectsApi.reducerPath]: projectsApi.reducer,
        [diagramsApi.reducerPath]: diagramsApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware()
            .concat(authApi.middleware)
            .concat(projectsApi.middleware)
            .concat(diagramsApi.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch