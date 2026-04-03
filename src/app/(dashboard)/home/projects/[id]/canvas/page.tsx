"use client"

import dynamic from "next/dynamic"
import { useParams } from "next/navigation"

// Excalidraw cannot run on the server — must be dynamically imported with ssr: false.
// The wrapper is imported at module level here so Next.js knows to code-split it.
const ExcalidrawWrapper = dynamic(
    async () => {
        const mod = await import("./components/ExcalidrawWrapper")
        return mod.ExcalidrawWrapper
    },
    {
        ssr: false,
        loading: () => (
            <div
                style={{
                    position:       "fixed",
                    inset:          0,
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
        ),
    }
)

export default function CanvasPage() {
    const params = useParams()
    const projectId = Array.isArray(params.id) ? params.id[0] : (params.id as string)

    if (!projectId) return null

    return <ExcalidrawWrapper projectId={projectId} />
}