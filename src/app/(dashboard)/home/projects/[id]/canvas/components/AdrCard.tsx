import { memo, useState }  from "react"
import { ChevronDown, ChevronUp } from "lucide-react"
import { Badge }                  from "@/components/ui/badge"
import type { AiAdr }             from "@/lib/rtk-queries/ai-rtk/aiApi"

// ─────────────────────────────────────────────────────────────────────────────

const ADR_STATUS_STYLE: Record<string, string> = {
    Proposed:   "bg-amber-100 text-amber-800 border-amber-200",
    Accepted:   "bg-teal-100  text-teal-800  border-teal-200",
    Deprecated: "bg-gray-100  text-gray-600  border-gray-200",
}

const ADR_FIELDS: { label: string; key: keyof AiAdr }[] = [
    { label: "Context",      key: "context"      },
    { label: "Decision",     key: "decision"     },
    { label: "Consequences", key: "consequences" },
]

// ─────────────────────────────────────────────────────────────────────────────

interface AdrCardProps {
    adr: AiAdr
}

export const AdrCard = memo(function AdrCard({ adr }: AdrCardProps) {
    const [open, setOpen] = useState(false)

    const badgeClass =
        ADR_STATUS_STYLE[adr.status] ?? "bg-gray-100 text-gray-600 border-gray-200"

    return (
        <div className="rounded-lg border border-border bg-card">
            {/* Toggle header */}
            <button
                onClick={() => setOpen((v) => !v)}
                className="flex items-start gap-2 w-full text-left px-3 py-2.5 bg-transparent border-0 cursor-pointer"
            >
                <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-semibold text-foreground leading-snug mb-1">
                        {adr.title}
                    </p>
                    <Badge
                        variant="outline"
                        className={`text-[10px] font-medium px-1.5 py-0 ${badgeClass}`}
                    >
                        {adr.status}
                    </Badge>
                </div>
                {open
                    ? <ChevronUp  className="size-3.5 text-muted-foreground shrink-0 mt-0.5" />
                    : <ChevronDown className="size-3.5 text-muted-foreground shrink-0 mt-0.5" />
                }
            </button>

            {/* Expandable body */}
            {open && (
                <div className="border-t border-border px-3 py-2.5 flex flex-col gap-2.5">
                    {ADR_FIELDS.map(({ label, key }) => (
                        <div key={key}>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide mb-1">
                                {label}
                            </p>
                            <p className="text-[12px] text-foreground leading-relaxed m-0">
                                {adr[key]}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
})