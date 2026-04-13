import { memo }           from "react"
import { AlertTriangle }  from "lucide-react"
import { Badge }          from "@/components/ui/badge"
import type { AiIssue, Severity } from "@/lib/rtk-queries/ai-rtk/aiApi"

// ─────────────────────────────────────────────────────────────────────────────
// Severity styling — single source of truth shared across all AI components
// ─────────────────────────────────────────────────────────────────────────────

export const SEVERITY: Record<Severity, { badge: string; icon: string; dot: string }> = {
    high:   { badge: "bg-red-100 text-red-800 border-red-200",       icon: "#dc2626", dot: "#dc2626" },
    medium: { badge: "bg-amber-100 text-amber-800 border-amber-200", icon: "#d97706", dot: "#d97706" },
    low:    { badge: "bg-teal-100 text-teal-800 border-teal-200",    icon: "#0f9b75", dot: "#0f9b75" },
}

export function SeverityBadge({ severity }: { severity: Severity }) {
    return (
        <Badge
            variant="outline"
            className={`text-[10px] font-medium px-1.5 py-0 capitalize ${SEVERITY[severity].badge}`}
        >
            {severity}
        </Badge>
    )
}

// ─────────────────────────────────────────────────────────────────────────────

interface IssueCardProps {
    issue: AiIssue
}

export const IssueCard = memo(function IssueCard({ issue }: IssueCardProps) {
    const { icon } = SEVERITY[issue.severity]

    return (
        <div className="rounded-lg border border-border overflow-hidden bg-card">
            {/* Header row */}
            <div className="flex items-center gap-2 px-3 py-2 bg-muted/40 border-b border-border">
                <AlertTriangle
                    style={{ width: 12, height: 12, color: icon, flexShrink: 0 }}
                />
                <span className="text-[11px] font-semibold text-foreground flex-1">
                    {issue.component}
                </span>
                <SeverityBadge severity={issue.severity} />
                <span className="text-[10px] text-muted-foreground font-mono">
                    {issue.id}
                </span>
            </div>

            {/* Body */}
            <p className="text-[12px] text-muted-foreground leading-relaxed m-0 px-3 py-2.5">
                {issue.description}
            </p>
        </div>
    )
})