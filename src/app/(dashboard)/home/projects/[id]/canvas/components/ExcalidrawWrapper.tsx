"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import {
    Excalidraw,
    CaptureUpdateAction,
    MainMenu,
} from "@excalidraw/excalidraw"
import "@excalidraw/excalidraw/index.css"
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types"

import { ArchShapesPanel } from "./ArchShapesPanel"
import { CanvasHeaderLeft, CanvasHeaderRight } from "./CanvasHeader"
import {
    useGetDiagramQuery,
    useSaveDiagramMutation,
} from "@/lib/rtk-queries/diagrams-rtk/diagramsApi"
import { useGetProjectsQuery } from "@/lib/rtk-queries/projects-rtk/projectsApi"

interface ExcalidrawWrapperProps {
    projectId: string
}

interface PersistedAppState {
    viewBackgroundColor: string
    scrollX: number
    scrollY: number
    zoom: { value: number }
}

export function ExcalidrawWrapper({ projectId }: ExcalidrawWrapperProps) {
    const [excalidrawAPI, setExcalidrawAPI] = useState<ExcalidrawImperativeAPI | null>(null)
    const [isDirty, setIsDirty] = useState(false)
    const isRestoring = useRef(false)

    const { data: diagram, refetch: refetchDiagram } = useGetDiagramQuery(projectId, {
        skip: !projectId,
    })
    const { data: projects = [] } = useGetProjectsQuery()
    const [saveDiagram, { isLoading: isSaving }] = useSaveDiagramMutation()

    const project = projects.find((p) => p.id === projectId)

    // ── Restore ───────────────────────────────────────────────────────────────
    useEffect(() => {
        if (!excalidrawAPI || !diagram) return
        const latest = diagram.versions?.[0]
        if (!latest) return

        const saved = latest.data as {
            elements?: unknown[]
            appState?: Partial<PersistedAppState>
        }
        if (!saved?.elements) return

        isRestoring.current = true

        excalidrawAPI.updateScene({
            elements: saved.elements as any,
            appState: {
                viewBackgroundColor: saved.appState?.viewBackgroundColor ?? "#ffffff",
                scrollX: saved.appState?.scrollX ?? 0,
                scrollY: saved.appState?.scrollY ?? 0,
                zoom: { value: (saved.appState?.zoom?.value ?? 1) as any },
            },
            captureUpdate: CaptureUpdateAction.NEVER,
        })

        excalidrawAPI.history.clear()

        setTimeout(() => {
            isRestoring.current = false
            setIsDirty(false)
        }, 100)
    }, [diagram, excalidrawAPI])

    // ── Dirty tracking ────────────────────────────────────────────────────────
    const handleChange = useCallback(() => {
        if (!isRestoring.current) setIsDirty(true)
    }, [])

    // ── Save ──────────────────────────────────────────────────────────────────
    const handleSave = useCallback(async () => {
        if (!excalidrawAPI || !projectId) return
        const elements = excalidrawAPI.getSceneElements()
        const rawState = excalidrawAPI.getAppState()
        const appState: PersistedAppState = {
            viewBackgroundColor: rawState.viewBackgroundColor,
            scrollX: rawState.scrollX,
            scrollY: rawState.scrollY,
            zoom: rawState.zoom,
        }
        try {
            await saveDiagram({ projectId, data: { elements, appState } }).unwrap()
            setIsDirty(false)
        } catch {}
    }, [excalidrawAPI, projectId, saveDiagram])

    // ── Version restore ───────────────────────────────────────────────────────
    const handleVersionRestored = useCallback(async () => {
        await refetchDiagram()
    }, [refetchDiagram])

    return (
        /*
         * KEY FIX: position: relative + width/height: 100% instead of fixed inset:0
         *
         * The (dashboard) layout renders:
         *   <SidebarProvider>          ← manages sidebar open/closed state
         *     <AppSidebar />           ← the sidebar
         *     <SidebarInset>           ← flex-1, shrinks/grows with sidebar
         *       {children}             ← canvas/layout.tsx → page.tsx → here
         *     </SidebarInset>
         *   </SidebarProvider>
         *
         * SidebarInset is a flex child that automatically shrinks when the
         * sidebar expands and grows when it collapses. By filling it with
         * width/height 100% we get sidebar-aware full-screen canvas for free.
         *
         * canvas/layout.tsx returns <>{children}</> which strips the extra
         * dashboard chrome (DashboardHeader breadcrumb row) for this route only.
         */
        <div
            style={{
                position:   "relative",
                width:      "100%",
                height:     "100vh",
                overflow:   "hidden",
            }}
        >
            {/* Left overlay: back button + project name + unsaved badge */}
            <CanvasHeaderLeft
                projectId={projectId}
                projectName={project?.name ?? "Loading..."}
                isDirty={isDirty}
            />

            {/* Arch shapes palette — left-center floating */}
            <ArchShapesPanel excalidrawAPI={excalidrawAPI} />

            {/*
             * Excalidraw fills the full container.
             * We do NOT call refresh() manually — Excalidraw watches
             * ResizeObserver internally and recomputes when SidebarInset resizes.
             */}
            <Excalidraw
                excalidrawAPI={(api) => setExcalidrawAPI(api)}
                onChange={handleChange}
                theme="light"
                renderTopRightUI={() => (
                    <CanvasHeaderRight
                        projectId={projectId}
                        isDirty={isDirty}
                        isSaving={isSaving}
                        onSave={handleSave}
                        onVersionRestored={handleVersionRestored}
                    />
                )}
                UIOptions={{
                    canvasActions: {
                        loadScene: false,
                        saveToActiveFile: false,
                        export: false,
                        toggleTheme: false,
                    },
                    tools: { image: true },
                }}
            >
                <MainMenu>
                    <MainMenu.DefaultItems.ClearCanvas />
                    <MainMenu.DefaultItems.ChangeCanvasBackground />
                    <MainMenu.DefaultItems.Help />
                </MainMenu>
            </Excalidraw>
        </div>
    )
}