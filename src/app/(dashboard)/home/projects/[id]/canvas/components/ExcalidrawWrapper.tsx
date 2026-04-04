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

interface SavedData {
    elements?: unknown[]
    appState?: Partial<PersistedAppState>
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

    // ── Derive initial data from the latest version ───────────────────────────
    // This is computed BEFORE Excalidraw mounts so it can be passed as initialData.
    // initialData is the correct API for seeding — processed during initialization,
    // not after. updateScene after mount causes the blink because Excalidraw's own
    // mount sequence runs after the API callback and resets to empty.
    const latestVersion = diagram?.versions?.[0]
    const savedData = latestVersion?.data as SavedData | undefined

    const initialData = savedData?.elements?.length
        ? {
              elements: savedData.elements as any,
              appState: {
                  viewBackgroundColor: savedData.appState?.viewBackgroundColor ?? "#ffffff",
                  scrollX: savedData.appState?.scrollX ?? 0,
                  scrollY: savedData.appState?.scrollY ?? 0,
                  zoom: { value: (savedData.appState?.zoom?.value ?? 1) as any },
              },
              scrollToContent: true,
          }
        : undefined

    // ── Version restore (user triggered from VersionHistoryPanel) ─────────────
    // For version restores AFTER initial mount, we still use updateScene —
    // but now it's intentional and controlled, not racing with mount.
    const handleVersionRestored = useCallback(async () => {
        isRestoring.current = true
        await refetchDiagram()
    }, [refetchDiagram])

    // When diagram changes due to a version restore, push it into the live canvas
    const prevDiagramRef = useRef(diagram)
    useEffect(() => {
        // Only run when diagram changes AFTER initial mount (version restore flow)
        // Skip the very first render — initialData handles that
        if (diagram === prevDiagramRef.current) return
        prevDiagramRef.current = diagram

        if (!excalidrawAPI || !diagram) return

        const latest = diagram.versions?.[0]
        if (!latest) return

        const saved = latest.data as SavedData
        if (!saved?.elements?.length) return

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
        }, 150)
    }, [diagram, excalidrawAPI])

    // ── Dirty tracking ────────────────────────────────────────────────────────
    // Excalidraw fires onChange on mount too — ignore that first fire
    const mountedRef = useRef(false)
    const handleChange = useCallback(() => {
        if (!mountedRef.current) {
            mountedRef.current = true
            return
        }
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

    // ── Wait for diagram before rendering Excalidraw ─────────────────────────
    // This is the other half of the fix: don't render <Excalidraw> until we
    // have the diagram data. This ensures initialData is populated on first mount
    // rather than Excalidraw mounting empty and updateScene being called later.
    if (!diagram) {
        return (
            <div
                style={{
                    position:       "relative",
                    width:          "100%",
                    height:         "100vh",
                    display:        "flex",
                    alignItems:     "center",
                    justifyContent: "center",
                    background:     "#f9fafb",
                    flexDirection:  "column",
                    gap:            12,
                }}
            >
                <div
                    style={{
                        width:        36,
                        height:       36,
                        border:       "3px solid #e5e7eb",
                        borderTop:    "3px solid #6366f1",
                        borderRadius: "50%",
                        animation:    "spin 0.8s linear infinite",
                    }}
                />
                <p style={{ fontSize: 13, color: "#6b7280", fontWeight: 500 }}>
                    Loading canvas...
                </p>
                <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
            </div>
        )
    }

    return (
        <div
            style={{
                position: "relative",
                width:    "100%",
                height:   "100vh",
                overflow: "hidden",
            }}
        >
            <CanvasHeaderLeft
                projectId={projectId}
                projectName={project?.name ?? "Loading..."}
                isDirty={isDirty}
            />

            <ArchShapesPanel excalidrawAPI={excalidrawAPI} />

            {/*
             * initialData seeds the canvas during Excalidraw's own initialization.
             * It is only read once on mount — subsequent version restores go through
             * updateScene in the useEffect above.
             */}
            <Excalidraw
                key={projectId}
                initialData={initialData}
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