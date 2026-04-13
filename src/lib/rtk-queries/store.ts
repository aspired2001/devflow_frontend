import { configureStore } from "@reduxjs/toolkit"
import { authApi } from "./auth-rtk/authApi"
import { projectsApi } from "./projects-rtk/projectsApi"
import { diagramsApi } from "./diagrams-rtk/diagramsApi"
import { adrApi } from "./adr-rtk/adrApi"
import { aiApi } from "./ai-rtk/aiApi"

export const store = configureStore({
    reducer: {
        [authApi.reducerPath]: authApi.reducer,
        [projectsApi.reducerPath]: projectsApi.reducer,
        [diagramsApi.reducerPath]: diagramsApi.reducer,
        [adrApi.reducerPath]: adrApi.reducer,
        [aiApi.reducerPath]: aiApi.reducer,
        // aiSlice removed — RTK Query cache drives all AI state now
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware()
            .concat(authApi.middleware)
            .concat(projectsApi.middleware)
            .concat(diagramsApi.middleware)
            .concat(adrApi.middleware)
            .concat(aiApi.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch