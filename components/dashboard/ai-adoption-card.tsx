"use client"

import { Card } from "@/components/ui/card"
import { TrendingUp, Sparkles } from "lucide-react"

interface AIAdoptionCardProps {
  rate: number
  change: number
  previousRate: number
}

export function AIAdoptionCard({ rate, change, previousRate }: AIAdoptionCardProps) {
  const isPositive = change >= 0

  return (
    <Card className="p-5 bg-card border-border">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">Weekly AI Adoption Rate</p>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-semibold tracking-tight text-foreground">{rate}%</span>
            <span className={`text-sm font-medium flex items-center gap-0.5 ${isPositive ? "text-primary" : "text-destructive"}`}>
              <TrendingUp className={`h-3.5 w-3.5 ${!isPositive && "rotate-180"}`} />
              {isPositive ? "+" : ""}{change}%
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            vs {previousRate}% last week
          </p>
        </div>
        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Sparkles className="h-5 w-5 text-primary" />
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-border">
        <div className="w-full text-sm">
          <span className="block text-muted-foreground">AI-assisted commits</span>
          <span className="block font-medium text-foreground mt-2">847 / 1,203</span>
        </div>
        <div className="mt-2 h-2 bg-secondary rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: `${rate}%` }}
          />
        </div>
      </div>
    </Card>
  )
}
