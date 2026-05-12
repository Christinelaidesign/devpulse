"use client"

import { Card } from "@/components/ui/card"
import { Lightbulb, ArrowRight, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"

interface InsightCardProps {
  title: string
  description: string
  metric?: string
  metricLabel?: string
  actionLabel?: string
  compact?: boolean
}

export function InsightCard({ 
  title, 
  description, 
  metric, 
  metricLabel,
  actionLabel = "View Details",
  compact = false
}: InsightCardProps) {
  if (compact) {
    return (
      <Card className="p-5 bg-primary/5 border-primary/20 relative overflow-hidden h-full flex flex-col">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-6 w-6 rounded-md bg-primary/20 flex items-center justify-center shrink-0">
              <TrendingUp className="h-3 w-3 text-primary" />
            </div>
            <p className="text-[10px] font-medium text-primary uppercase tracking-wider">Top Insight</p>
          </div>
          <h3 className="text-sm font-medium text-foreground leading-snug text-balance">{title}</h3>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed text-pretty">{description}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="mt-4 h-7 px-2 text-xs text-primary hover:text-primary hover:bg-primary/10 self-center focus-visible:ring-0 focus-visible:border-transparent"
        >
          {actionLabel}
          <ArrowRight className="h-3 w-3 ml-1" />
        </Button>
      </Card>
    )
  }

  return (
    <Card className="p-5 bg-primary/5 border-primary/20 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute top-0 right-0 size-32 max-w-[50%] bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      </div>

      <div className="relative min-w-0">
        <div className="flex items-start gap-3">
          <div className="h-8 w-8 rounded-lg bg-primary/20 flex items-center justify-center shrink-0">
            <Lightbulb className="h-4 w-4 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-primary uppercase tracking-wider mb-1">Top Insight</p>
            <h3 className="text-sm font-semibold text-foreground mb-2 text-balance">{title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed text-pretty">{description}</p>

            {metric && (
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-primary">{metric}</span>
                {metricLabel && <span className="text-xs text-muted-foreground">{metricLabel}</span>}
              </div>
            )}

            <Button
              variant="ghost"
              size="sm"
              className="mt-4 h-8 px-2 text-primary hover:text-primary hover:bg-primary/10 self-start focus-visible:ring-0 focus-visible:border-transparent"
            >
              {actionLabel}
              <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}
