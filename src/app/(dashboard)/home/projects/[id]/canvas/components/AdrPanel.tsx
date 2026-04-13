"use client"

import { useState } from "react"
import { BookMarked, Plus, ChevronDown, ChevronUp, X, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import {
    useGetProjectAdrsQuery,
    useCreateAdrMutation,
    useUpdateAdrMutation,
    type Adr,
    type AdrStatus,
    type CreateAdrPayload,
} from "@/lib/rtk-queries/adr-rtk/adrApi"

// ── Status badge config ───────────────────────────────────────────────────────

const STATUS_CONFIG: Record<
    AdrStatus,
    { label: string; className: string }
> = {
    proposed:   { label: "Proposed",   className: "bg-amber-100 text-amber-800 border-amber-200" },
    accepted:   { label: "Accepted",   className: "bg-teal-100 text-teal-800 border-teal-200" },
    deprecated: { label: "Deprecated", className: "bg-gray-100 text-gray-600 border-gray-200" },
    superseded: { label: "Superseded", className: "bg-red-100 text-red-700 border-red-200" },
}

const STATUS_OPTIONS: AdrStatus[] = ["proposed", "accepted", "deprecated", "superseded"]

// ── Empty form state ──────────────────────────────────────────────────────────

const EMPTY_FORM: CreateAdrPayload = {
    title:        "",
    decision:     "",
    reason:       "",
    consequences: "",
    status:       "proposed",
}

// ── Sub-components ────────────────────────────────────────────────────────────

function StatusBadge({
    status,
    onChange,
}: {
    status: AdrStatus
    onChange: (s: AdrStatus) => void
}) {
    const cfg = STATUS_CONFIG[status]
    return (
        <Select value={status} onValueChange={(v) => onChange(v as AdrStatus)}>
            <SelectTrigger className="h-6 w-auto border-0 p-0 shadow-none focus:ring-0">
                <Badge
                    variant="outline"
                    className={`text-[11px] font-medium px-2 py-0.5 cursor-pointer ${cfg.className}`}
                >
                    {cfg.label}
                </Badge>
            </SelectTrigger>
            <SelectContent>
                {STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s} className="text-xs">
                        <span className={`font-medium ${STATUS_CONFIG[s].className.split(" ").find(c => c.startsWith("text-"))}`}>
                            {STATUS_CONFIG[s].label}
                        </span>
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    )
}

function AdrCard({
    adr,
    projectId,
}: {
    adr: Adr
    projectId: string
}) {
    const [expanded, setExpanded] = useState(false)
    const [updateAdr, { isLoading }] = useUpdateAdrMutation()

    const handleStatusChange = (status: AdrStatus) => {
        updateAdr({ id: adr.id, projectId, body: { status } })
    }

    const date = new Date(adr.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day:   "numeric",
        year:  "numeric",
    })

    return (
        <div
            style={{
                background:   "#ffffff",
                border:       "1px solid #e5e7eb",
                borderRadius: 10,
                padding:      "12px 14px",
                cursor:       "default",
            }}
        >
            {/* Header row */}
            <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 6 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                        style={{
                            fontSize:   13,
                            fontWeight: 600,
                            color:      "#111827",
                            lineHeight: 1.4,
                            marginBottom: 4,
                        }}
                    >
                        {adr.title}
                    </p>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <StatusBadge
                            status={adr.status as AdrStatus}
                            onChange={handleStatusChange}
                        />
                        {isLoading && (
                            <Loader2 style={{ width: 12, height: 12, color: "#6b7280", animation: "spin 1s linear infinite" }} />
                        )}
                        <span style={{ fontSize: 11, color: "#9ca3af" }}>{date}</span>
                    </div>
                </div>
                <button
                    onClick={() => setExpanded((v) => !v)}
                    title={expanded ? "Collapse details" : "Expand details"}
                    className="bg-none border-none cursor-pointer p-1 text-gray-500 rounded flex-shrink-0"
                >
                    {expanded
                        ? <ChevronUp className="w-3.5 h-3.5" />
                        : <ChevronDown className="w-3.5 h-3.5" />
                    }
                </button>
            </div>

            {/* Expanded detail */}
            {expanded && (
                <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                    <Separator />
                    <div>
                        <p style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 3 }}>
                            Decision
                        </p>
                        <p style={{ fontSize: 12, color: "#374151", lineHeight: 1.5 }}>{adr.decision}</p>
                    </div>
                    <div>
                        <p style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 3 }}>
                            Reason
                        </p>
                        <p style={{ fontSize: 12, color: "#374151", lineHeight: 1.5 }}>{adr.reason}</p>
                    </div>
                    {adr.consequences && (
                        <div>
                            <p style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 3 }}>
                                Consequences
                            </p>
                            <p style={{ fontSize: 12, color: "#374151", lineHeight: 1.5 }}>{adr.consequences}</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

function NewAdrForm({
    projectId,
    onClose,
}: {
    projectId: string
    onClose: () => void
}) {
    const [form, setForm] = useState<CreateAdrPayload>(EMPTY_FORM)
    const [createAdr, { isLoading }] = useCreateAdrMutation()

    const set = (key: keyof CreateAdrPayload, value: string) =>
        setForm((prev) => ({ ...prev, [key]: value }))

    const isValid = form.title.trim() && form.decision.trim() && form.reason.trim()

    const handleSubmit = async () => {
        if (!isValid) return
        try {
            await createAdr({ projectId, body: form }).unwrap()
            setForm(EMPTY_FORM)
            onClose()
        } catch {
            // error handled silently — toast can be added later
        }
    }

    return (
        <div
            style={{
                background:   "#f9fafb",
                border:       "1px solid #e5e7eb",
                borderRadius: 10,
                padding:      "14px",
                display:      "flex",
                flexDirection:"column",
                gap:          10,
            }}
        >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: "#374151" }}>New decision record</p>
               <button
  type="button"
  aria-label="Close form"
  onClick={onClose}
  className="p-1 text-gray-500 hover:text-gray-700 transition-colors"
>
  <X className="w-3.5 h-3.5" />
</button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <Label htmlFor="adr-title" className="text-xs text-muted-foreground">Title</Label>
                <Input
                    id="adr-title"
                    placeholder="e.g. Use Redis for session cache"
                    value={form.title}
                    onChange={(e) => set("title", e.target.value)}
                    className="h-8 text-xs"
                />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <Label htmlFor="adr-status" className="text-xs text-muted-foreground">Status</Label>
                <Select value={form.status} onValueChange={(v) => set("status", v)}>
                    <SelectTrigger id="adr-status" className="h-8 text-xs">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {STATUS_OPTIONS.map((s) => (
                            <SelectItem key={s} value={s} className="text-xs">
                                {STATUS_CONFIG[s].label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <Label htmlFor="adr-decision" className="text-xs text-muted-foreground">Decision</Label>
                <Textarea
                    id="adr-decision"
                    placeholder="What was decided?"
                    value={form.decision}
                    onChange={(e) => set("decision", e.target.value)}
                    className="text-xs resize-none"
                    rows={2}
                />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <Label htmlFor="adr-reason" className="text-xs text-muted-foreground">Reason</Label>
                <Textarea
                    id="adr-reason"
                    placeholder="Why was this decision made?"
                    value={form.reason}
                    onChange={(e) => set("reason", e.target.value)}
                    className="text-xs resize-none"
                    rows={2}
                />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <Label htmlFor="adr-consequences" className="text-xs text-muted-foreground">
                    Consequences <span style={{ color: "#9ca3af" }}>(optional)</span>
                </Label>
                <Textarea
                    id="adr-consequences"
                    placeholder="Trade-offs, implications, risks..."
                    value={form.consequences}
                    onChange={(e) => set("consequences", e.target.value)}
                    className="text-xs resize-none"
                    rows={2}
                />
            </div>

            <Button
                size="sm"
                onClick={handleSubmit}
                disabled={!isValid || isLoading}
                className="w-full h-8 text-xs"
            >
                {isLoading ? (
                    <>
                        <Loader2 className="size-3 mr-1.5 animate-spin" />
                        Saving...
                    </>
                ) : (
                    "Save decision"
                )}
            </Button>
        </div>
    )
}

// ── Main panel ────────────────────────────────────────────────────────────────

interface AdrPanelProps {
    projectId: string
    open: boolean
    onClose: () => void
}

export function AdrPanel({ projectId, open, onClose }: AdrPanelProps) {
    const [showForm, setShowForm] = useState(false)

    const { data: adrs = [], isLoading, isFetching } = useGetProjectAdrsQuery(projectId, {
        skip: !open,
    })

    const statusGroups: Record<AdrStatus, Adr[]> = {
        proposed:   adrs.filter((a) => a.status === "proposed"),
        accepted:   adrs.filter((a) => a.status === "accepted"),
        deprecated: adrs.filter((a) => a.status === "deprecated"),
        superseded: adrs.filter((a) => a.status === "superseded"),
    }

    // Show groups in a meaningful order — active first
    const orderedStatuses: AdrStatus[] = ["proposed", "accepted", "deprecated", "superseded"]

    return (
        <Sheet open={open} onOpenChange={(v) => { if (!v) onClose() }}>
            <SheetContent
                side="right"
                style={{ width: 360, padding: 0, display: "flex", flexDirection: "column" }}
            >
                <SheetHeader style={{ padding: "16px 20px 0", flexShrink: 0 }}>
                    <SheetTitle style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}>
                        <BookMarked style={{ width: 16, height: 16, color: "#6366f1" }} />
                        Decision Log
                        {isFetching && !isLoading && (
                            <Loader2 style={{ width: 12, height: 12, color: "#9ca3af", animation: "spin 1s linear infinite", marginLeft: "auto" }} />
                        )}
                        <span style={{ marginLeft: "auto", fontSize: 11, fontWeight: 400, color: "#9ca3af" }}>
                            {adrs.length} record{adrs.length !== 1 ? "s" : ""}
                        </span>
                    </SheetTitle>
                </SheetHeader>

                <div style={{ padding: "12px 20px", flexShrink: 0 }}>
                    <p style={{ fontSize: 11, color: "#9ca3af", lineHeight: 1.5, marginBottom: 10 }}>
                        Record architectural decisions made for this project. Each decision captures what was chosen, why, and its consequences.
                    </p>
                    {!showForm && (
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setShowForm(true)}
                            className="w-full h-8 text-xs gap-1.5"
                        >
                            <Plus className="size-3" />
                            New decision record
                        </Button>
                    )}
                </div>

                <ScrollArea style={{ flex: 1, paddingBottom: 20 }}>
                    <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 12 }}>

                        {/* New ADR form */}
                        {showForm && (
                            <NewAdrForm
                                projectId={projectId}
                                onClose={() => setShowForm(false)}
                            />
                        )}

                        {/* Loading skeleton */}
                        {isLoading && (
                            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                                {[1, 2, 3].map((i) => (
                                    <div
                                        key={i}
                                        style={{
                                            height:       72,
                                            background:   "#f3f4f6",
                                            borderRadius: 10,
                                            animation:    "pulse 1.5s ease-in-out infinite",
                                        }}
                                    />
                                ))}
                            </div>
                        )}

                        {/* Empty state */}
                        {!isLoading && adrs.length === 0 && !showForm && (
                            <div
                                style={{
                                    textAlign:   "center",
                                    padding:     "32px 0",
                                    color:       "#9ca3af",
                                    display:     "flex",
                                    flexDirection: "column",
                                    alignItems:  "center",
                                    gap:         8,
                                }}
                            >
                                <BookMarked style={{ width: 28, height: 28, opacity: 0.3 }} />
                                <p style={{ fontSize: 12 }}>No decisions recorded yet.</p>
                                <p style={{ fontSize: 11 }}>Record your first architectural decision above.</p>
                            </div>
                        )}

                        {/* Grouped ADR cards */}
                        {!isLoading && adrs.length > 0 && orderedStatuses.map((status) => {
                            const group = statusGroups[status]
                            if (group.length === 0) return null
                            return (
                                <div key={status} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                        <span
                                            style={{
                                                fontSize:      10,
                                                fontWeight:    700,
                                                color:         "#9ca3af",
                                                textTransform: "uppercase",
                                                letterSpacing: "0.06em",
                                            }}
                                        >
                                            {STATUS_CONFIG[status].label}
                                        </span>
                                        <span
                                            style={{
                                                fontSize:     10,
                                                color:        "#d1d5db",
                                                background:   "#f3f4f6",
                                                borderRadius: 10,
                                                padding:      "1px 6px",
                                            }}
                                        >
                                            {group.length}
                                        </span>
                                    </div>
                                    {group.map((adr) => (
                                        <AdrCard key={adr.id} adr={adr} projectId={projectId} />
                                    ))}
                                </div>
                            )
                        })}

                    </div>
                </ScrollArea>
            </SheetContent>
        </Sheet>
    )
}