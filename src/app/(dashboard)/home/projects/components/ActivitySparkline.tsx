"use client"

import { useMemo } from "react"
import type { Project } from "@/lib/rtk-queries/projects-rtk/projectsApi"

interface ActivitySparklineProps {
    projects: Project[]
    days?: number
}

export function ActivitySparkline({ projects, days = 28 }: ActivitySparklineProps) {
    const { buckets, max, totalThisPeriod, trend } = useMemo(() => {
        const now = Date.now()
        const msPerDay = 86_400_000
        const buckets = Array.from({ length: days }, (_, i) => {
            const dayStart = now - (days - 1 - i) * msPerDay
            const dayEnd = dayStart + msPerDay
            return {
                count: projects.filter((p) => {
                    const t = new Date(p.createdAt).getTime()
                    return t >= dayStart && t < dayEnd
                }).length,
                label: new Date(dayStart).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                }),
            }
        })

        const max = Math.max(...buckets.map((b) => b.count), 1)
        const totalThisPeriod = buckets.reduce((s, b) => s + b.count, 0)

        // Compare first half vs second half for trend
        const half = Math.floor(days / 2)
        const firstHalf = buckets.slice(0, half).reduce((s, b) => s + b.count, 0)
        const secondHalf = buckets.slice(half).reduce((s, b) => s + b.count, 0)
        const trend: "up" | "flat" | "down" =
            secondHalf > firstHalf ? "up" : secondHalf < firstHalf ? "down" : "flat"

        return { buckets, max, totalThisPeriod, trend }
    }, [projects, days])

    const width = 220
    const height = 44
    const barWidth = (width - (days - 1) * 2) / days // gap of 2px between bars

    const trendColor =
        trend === "up"
            ? "text-emerald-500"
            : trend === "down"
            ? "text-rose-400"
            : "text-muted-foreground"

    const trendLabel =
        trend === "up" ? "↑ trending up" : trend === "down" ? "↓ trending down" : "→ steady"

    return (
        <div className="flex items-center gap-5">
            {/* Stat */}
            <div className="shrink-0 text-right hidden sm:block">
                <p className="text-[18px] font-semibold tabular-nums leading-none text-foreground">
                    {totalThisPeriod}
                </p>
                <p className="text-[10.5px] text-muted-foreground mt-0.5 whitespace-nowrap">
                    last {days}d
                </p>
                <p className={`text-[10px] font-medium mt-0.5 ${trendColor}`}>{trendLabel}</p>
            </div>

            {/* Sparkline */}
            <div className="relative" title="Projects created over the last 28 days">
                <svg
                    width={width}
                    height={height}
                    viewBox={`0 0 ${width} ${height}`}
                    className="overflow-visible"
                >
                    {buckets.map((bucket, i) => {
                        const barH = bucket.count === 0 ? 2 : Math.max(4, (bucket.count / max) * height)
                        const x = i * (barWidth + 2)
                        const y = height - barH
                        const isToday = i === days - 1
                        const isEmpty = bucket.count === 0

                        return (
                            <g key={i}>
                                <rect
                                    x={x}
                                    y={y}
                                    width={barWidth}
                                    height={barH}
                                    rx={barWidth < 4 ? 1 : 2}
                                    className={
                                        isToday && !isEmpty
                                            ? "fill-foreground/70"
                                            : isEmpty
                                            ? "fill-muted-foreground/[0.12]"
                                            : "fill-foreground/25"
                                    }
                                />
                                {/* Tooltip hover area */}
                                <title>
                                    {bucket.label}: {bucket.count} project{bucket.count !== 1 ? "s" : ""}
                                </title>
                                <rect
                                    x={x - 1}
                                    y={0}
                                    width={barWidth + 2}
                                    height={height}
                                    fill="transparent"
                                    className="cursor-default"
                                />
                            </g>
                        )
                    })}
                </svg>

                {/* x-axis labels: first and last */}
                <div className="flex justify-between mt-1">
                    <span className="text-[9.5px] text-muted-foreground/50">
                        {buckets[0].label}
                    </span>
                    <span className="text-[9.5px] text-muted-foreground/50">Today</span>
                </div>
            </div>
        </div>
    )
}