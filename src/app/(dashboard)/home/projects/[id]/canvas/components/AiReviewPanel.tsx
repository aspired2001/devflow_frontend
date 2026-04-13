"use client"

import { memo, useState, useEffect, useRef } from "react"
import {
    Cpu, Loader2, AlertTriangle, CheckCircle2,
    RotateCcw, Info, Lightbulb, BookMarked, GitBranch,
    ChevronDown, ChevronUp,
} from "lucide-react"
import { Button }     from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator }  from "@/components/ui/separator"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"

import {
    useTriggerAnalysisMutation,
    usePollStatusQuery,
} from "@/lib/rtk-queries/ai-rtk/aiApi"
import type {
    AnalyzeResult,
    AiPatterns,
    AiInsight,
    Severity,
} from "@/lib/rtk-queries/ai-rtk/aiApi"
import { IssueCard, SeverityBadge, SEVERITY } from "./IssueCard"
import { AdrCard } from "./AdrCard"

// ─────────────────────────────────────────────────────────────────────────────
// Panel state machine
// triggering → POST in-flight
// polling    → job queued, GET /status/:jobId running every 2 s
// done       → result in hand
// error      → terminal failure
// ─────────────────────────────────────────────────────────────────────────────

type PanelStatus = "idle" | "triggering" | "polling" | "done" | "error"

// ─────────────────────────────────────────────────────────────────────────────
// Polling island — isolated component so RTK's pollingInterval doesn't cause
// the whole panel to re-render on every tick
// ─────────────────────────────────────────────────────────────────────────────

function StatusPoller({
    jobId,
    onDone,
    onError,
}: {
    jobId:   string
    onDone:  (result: AnalyzeResult) => void
    onError: () => void
}) {
    const { data } = usePollStatusQuery(jobId, { pollingInterval: 2000 })
    const settledRef = useRef(false)

    useEffect(() => {
        if (!data || settledRef.current) return

        if (data.status === "completed" && data.result) {
            settledRef.current = true
            onDone(data.result)
        }

        if (data.status === "failed") {
            settledRef.current = true
            onError()
        }
    }, [data, onDone, onError])

    return null  // purely behavioural
}

// ─────────────────────────────────────────────────────────────────────────────
// Pure sub-components
// ─────────────────────────────────────────────────────────────────────────────

function Section({
    icon: Icon,
    title,
    count,
    defaultOpen = true,
    children,
}: {
    icon:        React.ElementType
    title:       string
    count?:      number
    defaultOpen?: boolean
    children:    React.ReactNode
}) {
    const [open, setOpen] = useState(defaultOpen)
    return (
        <div>
            <button
                onClick={() => setOpen((v) => !v)}
                className="flex items-center gap-1.5 w-full text-left border-0 bg-transparent cursor-pointer pb-2"
            >
                <Icon className="size-3 text-indigo-500 shrink-0" />
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wide flex-1">
                    {title}
                </span>
                {count !== undefined && (
                    <span className="text-[10px] bg-muted text-muted-foreground rounded-full px-1.5">
                        {count}
                    </span>
                )}
                {open
                    ? <ChevronUp   className="size-3 text-muted-foreground" />
                    : <ChevronDown className="size-3 text-muted-foreground" />
                }
            </button>
            {open && children}
        </div>
    )
}

const StatBar = memo(function StatBar({ data }: { data: AnalyzeResult }) {
    // Always default to [] — backend may return null arrays on empty canvas
    const insights = data.insights ?? []
    const nodes    = data.graph?.nodes ?? []

    const counts = {
        High:   insights.filter((i) => i.severity === "high").length,
        Medium: insights.filter((i) => i.severity === "medium").length,
        Low:    insights.filter((i) => i.severity === "low").length,
        Nodes:  nodes.length,
    }
    const palette = {
        High:   { active: "#dc2626", bg: "#fee2e2" },
        Medium: { active: "#d97706", bg: "#fef3c7" },
        Low:    { active: "#0f9b75", bg: "#d1fae5" },
        Nodes:  { active: "#6366f1", bg: "#eef2ff" },
    }

    return (
        <div className="flex gap-1.5 bg-muted/40 border border-border rounded-xl p-2.5">
            {(Object.keys(counts) as (keyof typeof counts)[]).map((label) => {
                const count = counts[label]
                const { active, bg } = palette[label]
                return (
                    <div
                        key={label}
                        className="flex-1 text-center rounded-lg py-1.5"
                        style={{ background: count > 0 ? bg : "transparent" }}
                    >
                        <p className="text-xl font-bold leading-none m-0"
                            style={{ color: count > 0 ? active : "#d1d5db" }}>
                            {count}
                        </p>
                        <p className="text-[10px] mt-0.5 m-0"
                            style={{ color: count > 0 ? active : "#9ca3af" }}>
                            {label}
                        </p>
                    </div>
                )
            })}
        </div>
    )
})

const PatternsSummary = memo(function PatternsSummary({
    patterns,
}: {
    patterns: AiPatterns
}) {
    const PILLS = [
        { key: "hasClient",  label: "Client"     },
        { key: "hasAPI",     label: "API Gateway" },
        { key: "hasService", label: "Service"     },
        { key: "hasDB",      label: "Database"    },
        { key: "hasCache",   label: "Cache"       },
        { key: "hasQueue",   label: "Queue"       },
    ] as const

    return (
        <div className="flex flex-wrap gap-1.5">
            {PILLS.map(({ key, label }) => {
                const on = patterns?.[key] ?? false
                return (
                    <span
                        key={key}
                        className="flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md border"
                        style={{
                            background:  on ? "#eff6ff" : "#f9fafb",
                            color:       on ? "#1d4ed8" : "#9ca3af",
                            borderColor: on ? "#bfdbfe" : "#e5e7eb",
                        }}
                    >
                        <span className="inline-block w-1.5 h-1.5 rounded-full"
                            style={{ background: on ? "#3b82f6" : "#d1d5db" }} />
                        {label}
                    </span>
                )
            })}
            {/* async / sync pill */}
            <span
                className="flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md border"
                style={{
                    background:  patterns?.hasAsync ? "#f0fdf4" : "#fef9f0",
                    color:       patterns?.hasAsync ? "#166534" : "#92400e",
                    borderColor: patterns?.hasAsync ? "#bbf7d0" : "#fcd34d",
                }}
            >
                <span className="inline-block w-1.5 h-1.5 rounded-full"
                    style={{ background: patterns?.hasAsync ? "#22c55e" : "#f59e0b" }} />
                {patterns?.hasAsync ? "Has async" : "Fully sync"}
            </span>
        </div>
    )
})

const InsightRow = memo(function InsightRow({ insight }: { insight: AiInsight }) {
    const { dot } = SEVERITY[insight.severity]
    return (
        <div className="flex gap-2.5 px-3 py-2.5 bg-card border border-border rounded-lg">
            <span className="mt-1.5 shrink-0 inline-block w-1.5 h-1.5 rounded-full"
                style={{ background: dot }} />
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
                        {insight.type}
                    </span>
                    <SeverityBadge severity={insight.severity} />
                </div>
                <p className="text-[12px] text-foreground leading-relaxed m-0">
                    {insight.message}
                </p>
            </div>
        </div>
    )
})

const SuggestionCard = memo(function SuggestionCard({
    suggestion,
}: {
    suggestion: AnalyzeResult["ai"]["suggestions"][number]
}) {
    return (
        <div className="rounded-lg border border-border bg-card overflow-hidden">
            <div className="px-3 py-2 bg-muted/40 border-b border-border">
                <span className="text-[11px] font-semibold text-indigo-600">
                    {suggestion.target}
                </span>
            </div>
            <div className="px-3 py-2.5 flex flex-col gap-1.5">
                <p className="text-[12px] text-foreground leading-relaxed m-0">
                    <span className="font-medium">Action: </span>{suggestion.action}
                </p>
                <p className="text-[11px] text-muted-foreground leading-relaxed m-0">
                    <span className="font-medium">Benefit: </span>{suggestion.benefit}
                </p>
            </div>
        </div>
    )
})

// ─────────────────────────────────────────────────────────────────────────────
// Result renderer — only called when result is a confirmed AnalyzeResult
// All arrays defaulted to [] to guard against null returns from backend
// ─────────────────────────────────────────────────────────────────────────────

const ReviewResult = memo(function ReviewResult({ data }: { data: AnalyzeResult }) {
    const bySeverity = <T extends { severity: Severity }>(arr: T[]): T[] => [
        ...arr.filter((x) => x.severity === "high"),
        ...arr.filter((x) => x.severity === "medium"),
        ...arr.filter((x) => x.severity === "low"),
    ]

    const insights    = bySeverity(data.insights        ?? [])
    const issues      = bySeverity(data.ai?.issues      ?? [])
    const suggestions = data.ai?.suggestions             ?? []
    const adrs        = data.ai?.adr                     ?? []

    return (
        <div className="flex flex-col gap-5">

            <StatBar data={data} />

            {/* Analysis text */}
            {data.ai?.analysis && (
                <Section icon={Info} title="Analysis">
                    <div className="bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-3">
                        <p className="text-[12px] text-foreground leading-relaxed m-0">
                            {data.ai.analysis}
                        </p>
                    </div>
                </Section>
            )}

            <Separator />

            {/* Detected component patterns */}
            <Section icon={GitBranch} title="Detected components">
                <PatternsSummary patterns={data.patterns} />
            </Section>

            {/* Graph-level insights */}
            {insights.length > 0 && (
                <>
                    <Separator />
                    <Section icon={AlertTriangle} title="Insights" count={insights.length}>
                        <div className="flex flex-col gap-1.5">
                            {insights.map((insight, i) => (
                                <InsightRow key={i} insight={insight} />
                            ))}
                        </div>
                    </Section>
                </>
            )}

            {/* AI-identified issues */}
            {issues.length > 0 && (
                <>
                    <Separator />
                    <Section icon={AlertTriangle} title="Issues" count={issues.length}>
                        <div className="flex flex-col gap-1.5">
                            {issues.map((issue) => (
                                <IssueCard key={issue.id} issue={issue} />
                            ))}
                        </div>
                    </Section>
                </>
            )}

            {/* Suggestions */}
            {suggestions.length > 0 && (
                <>
                    <Separator />
                    <Section
                        icon={Lightbulb}
                        title="Suggestions"
                        count={suggestions.length}
                        defaultOpen={false}
                    >
                        <div className="flex flex-col gap-1.5">
                            {suggestions.map((s, i) => (
                                <SuggestionCard key={i} suggestion={s} />
                            ))}
                        </div>
                    </Section>
                </>
            )}

            {/* AI-suggested ADRs */}
            {adrs.length > 0 && (
                <>
                    <Separator />
                    <Section
                        icon={BookMarked}
                        title="Suggested decisions"
                        count={adrs.length}
                        defaultOpen={false}
                    >
                        <div className="flex flex-col gap-1.5">
                            {adrs.map((adr, i) => (
                                <AdrCard key={i} adr={adr} />
                            ))}
                        </div>
                    </Section>
                </>
            )}

        </div>
    )
})

// ─────────────────────────────────────────────────────────────────────────────
// AiReviewPanel — owns the full POST → poll → render flow
// ─────────────────────────────────────────────────────────────────────────────

interface AiReviewPanelProps {
    projectId: string
    open:      boolean
    onClose:   () => void
}

export function AiReviewPanel({ projectId, open, onClose }: AiReviewPanelProps) {
    const [panelStatus, setPanelStatus] = useState<PanelStatus>("idle")
    const [jobId,       setJobId]       = useState<string | null>(null)
    const [result,      setResult]      = useState<AnalyzeResult | null>(null)

    const [trigger] = useTriggerAnalysisMutation()

    const handleRun = async () => {
        setPanelStatus("triggering")
        setResult(null)
        setJobId(null)

        try {
            const res = await trigger(projectId).unwrap()

            // ── Case 1: cache / DB hit — result returned immediately ──────────
            if (res.status === "completed" && res.result) {
                setResult(res.result)
                setPanelStatus("done")
                return
            }

            // ── Case 2: job queued — start polling ────────────────────────────
            if (res.status === "pending" && res.jobId) {
                setJobId(res.jobId)
                setPanelStatus("polling")
                return
            }

            // ── Unexpected shape ──────────────────────────────────────────────
            setPanelStatus("error")

        } catch {
            setPanelStatus("error")
        }
    }

    const handleDone  = (r: AnalyzeResult) => { setResult(r); setPanelStatus("done") }
    const handleError = ()                  => setPanelStatus("error")

    const isLoading = panelStatus === "triggering" || panelStatus === "polling"
    const isDone    = panelStatus === "done"
    const isError   = panelStatus === "error"
    const isIdle    = panelStatus === "idle"

    const statusLabel =
        panelStatus === "triggering" ? "Starting..." :
        panelStatus === "polling"    ? "Analysing..." : ""

    return (
        <Sheet open={open} onOpenChange={(v) => { if (!v) onClose() }}>
            <SheetContent side="right" className="flex flex-col p-0" style={{ width: 400 }}>

                {/* Polling island — mounts only while polling, unmounts on done/error */}
                {panelStatus === "polling" && jobId && (
                    <StatusPoller
                        jobId={jobId}
                        onDone={handleDone}
                        onError={handleError}
                    />
                )}

                {/* ── Header ── */}
                <SheetHeader className="px-5 pt-4 pb-0 shrink-0">
                    <SheetTitle className="flex items-center gap-2 text-sm">
                        <Cpu className="size-4 text-indigo-500" />
                        AI Architecture Review
                        {isLoading && (
                            <span className="ml-auto flex items-center gap-1.5 text-indigo-500">
                                <Loader2 className="size-3 animate-spin" />
                                <span className="text-[11px] font-normal">{statusLabel}</span>
                            </span>
                        )}
                        {isDone && (
                            <CheckCircle2 className="ml-auto size-3.5 text-teal-500" />
                        )}
                    </SheetTitle>
                </SheetHeader>

                {/* ── Controls ── */}
                <div className="px-5 py-3 shrink-0">
                    <p className="text-[11px] text-muted-foreground leading-relaxed mb-2.5">
                        Analyses your canvas using graph detection and Gemini AI to surface
                        issues, patterns, and architectural suggestions.
                    </p>

                    <Button
                        size="sm"
                        onClick={handleRun}
                        disabled={isLoading}
                        className="w-full h-8 text-xs gap-1.5"
                    >
                        {isLoading ? (
                            <><Loader2 className="size-3 animate-spin" />{statusLabel}</>
                        ) : isDone ? (
                            <><RotateCcw className="size-3" />Re-analyse</>
                        ) : (
                            <><Cpu className="size-3" />Run AI Review</>
                        )}
                    </Button>

                    {isLoading && (
                        <div className="mt-2 h-0.5 rounded-full bg-muted overflow-hidden">
                            <div className="h-full w-2/5 bg-indigo-500 rounded-full animate-[ai-sweep_1.4s_ease-in-out_infinite]" />
                        </div>
                    )}
                </div>

                <Separator className="shrink-0" />

                {/* ── Body ── */}
                <ScrollArea className="flex-1 min-h-0">
                    <div className="px-5 py-4 pb-7">

                        {/* Idle */}
                        {isIdle && (
                            <div className="flex flex-col items-center gap-2.5 py-10 text-muted-foreground text-center">
                                <Cpu className="size-9 opacity-20" />
                                <p className="text-[12px] m-0">Click "Run AI Review" to begin.</p>
                                <p className="text-[11px] m-0">
                                    Unchanged canvases return cached results instantly.
                                </p>
                            </div>
                        )}

                        {/* Loading skeleton */}
                        {isLoading && (
                            <div className="flex flex-col gap-2">
                                {[90, 70, 85, 55, 75].map((w, i) => (
                                    <div
                                        key={i}
                                        className="h-11 rounded-lg bg-muted animate-pulse"
                                        style={{ width: `${w}%`, animationDelay: `${i * 100}ms` }}
                                    />
                                ))}
                                <p className="text-[11px] text-muted-foreground text-center mt-1.5">
                                    Building graph · detecting patterns · calling Gemini...
                                </p>
                            </div>
                        )}

                        {/* Error */}
                        {isError && (
                            <div className="flex flex-col items-center gap-2 py-8 text-center">
                                <AlertTriangle className="size-7 text-destructive opacity-60" />
                                <p className="text-[12px] font-medium text-foreground m-0">
                                    Analysis failed
                                </p>
                                <p className="text-[11px] text-muted-foreground m-0">
                                    Make sure the diagram has been saved and has components on the canvas.
                                </p>
                            </div>
                        )}

                        {/* Result */}
                        {isDone && result && (
                            <ReviewResult data={result} />
                        )}

                    </div>
                </ScrollArea>

            </SheetContent>
        </Sheet>
    )
}