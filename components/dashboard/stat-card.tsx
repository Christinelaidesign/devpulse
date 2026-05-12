"use client"

import { Card } from "@/components/ui/card"
import { LucideIcon } from "lucide-react"

interface StatCardProps {
  title: string
  value: string
  change?: number
  icon: LucideIcon
  subtitle?: string
}

export function StatCard({ title, value, change, icon: Icon, subtitle }: StatCardProps) {
  return (
    <Card className="p-5 bg-card border-border">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-semibold tracking-tight text-foreground">{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="h-9 w-9 rounded-lg bg-secondary flex items-center justify-center">
          <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
      </div>
      {change !== undefined && (
        <div className="mt-3 pt-3 border-t border-border">
          <span className={`text-xs font-medium ${change >= 0 ? "text-primary" : "text-destructive"}`}>
            {change >= 0 ? "+" : ""}{change}% from last week
          </span>
        </div>
      )}
    </Card>
  )
}
