"use client"

import { Card } from "@/components/ui/card"
import { Calendar } from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from "recharts"

// Data synced with leaderboard - using same goalRate values
// AI rate = aiAssisted / total * 100
const data = [
  { name: "Sarah K.", aiAssisted: 53, manual: 7, total: 60, goalRate: 85, aiRate: 88, rank: 1, timeSaved: 4.2, impact: 21 },
  { name: "Mike R.", aiAssisted: 49, manual: 11, total: 60, goalRate: 80, aiRate: 82, rank: 2, timeSaved: 3.8, impact: 17 },
  { name: "Emma L.", aiAssisted: 47, manual: 13, total: 60, goalRate: 80, aiRate: 78, rank: 3, timeSaved: 3.2, impact: 12 },
  { name: "James C.", aiAssisted: 41, manual: 19, total: 60, goalRate: 70, aiRate: 68, rank: 4, timeSaved: 2.9, impact: 9 },
  { name: "Lisa M.", aiAssisted: 31, manual: 19, total: 50, goalRate: 70, aiRate: 62, rank: 5, timeSaved: 2.6, impact: 5 },
  { name: "David P.", aiAssisted: 28, manual: 32, total: 60, goalRate: 60, aiRate: 47, rank: 6, timeSaved: 2.1, impact: 0 },
  { name: "Ana S.", aiAssisted: 25, manual: 15, total: 40, goalRate: 60, aiRate: 63, rank: 7, timeSaved: 2.4, impact: 7 },
]

// Add goal commits to each entry for reference line positioning
const dataWithGoal = data.map(d => ({
  ...d,
  goalCommits: Math.round((d.goalRate / 100) * d.total)
}))

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{
    payload: typeof dataWithGoal[0]
  }>
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null
  
  const engineer = payload[0].payload
  const vsGoal = engineer.aiRate - engineer.goalRate
  
  return (
    <div className="bg-[oklch(0.17_0_0)] border border-border rounded-lg p-3 shadow-xl min-w-[180px]">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-foreground">{engineer.name}</span>
        <span className="text-xs font-semibold text-amber-400">#{engineer.rank}</span>
      </div>
      <div className="space-y-1.5 text-xs">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Impact</span>
          <span className={engineer.impact > 0 ? "text-emerald-500 font-medium" : "text-destructive font-medium"}>{engineer.impact}%</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">AI-assisted</span>
          <span className="text-foreground font-medium">{engineer.aiAssisted} commits</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Manual</span>
          <span className="text-foreground">{engineer.manual} commits</span>
        </div>
        <div className="border-t border-border my-2" />
        <div className="flex justify-between">
          <span className="text-muted-foreground">AI Rate</span>
          <span className="text-foreground font-medium">{engineer.aiRate}%</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">vs Goal</span>
          <span className={vsGoal >= 0 ? "text-primary font-medium" : "text-destructive font-medium"}>
            {vsGoal >= 0 ? "+" : ""}{vsGoal}%
          </span>
        </div>
        <div className="border-t border-border my-2" />
        <div className="flex justify-between">
          <span className="text-muted-foreground">Avg. Time Saved</span>
          <span className="text-foreground font-medium">{engineer.timeSaved}h/wk</span>
        </div>
      </div>
    </div>
  )
}

// Custom bar shape with rounded ends
interface CustomBarProps {
  x?: number
  y?: number
  width?: number
  height?: number
  fill?: string
  payload?: typeof dataWithGoal[0]
}

// Goal marker color - white for clear visibility
const GOAL_MARKER_COLOR = "#ffffff"
const DOMAIN_MAX = 70

function AIBarWithGoal({ x = 0, y = 0, width = 0, height = 0, fill, payload }: CustomBarProps) {
  if (!payload || width <= 0) return null
  
  // Calculate goal position in the bar coordinate system
  // The X axis goes from 0 to DOMAIN_MAX (70)
  // We need to find where goalCommits falls on this scale relative to the bar
  const goalCommits = payload.goalCommits
  
  // Get the chart width for this bar (pixels per unit on the x-axis)
  // Since width represents aiAssisted commits, we can calculate scale
  const pixelsPerCommit = width / payload.aiAssisted
  
  // Position of goal marker from bar start
  const goalX = goalCommits * pixelsPerCommit
  
  // Always show goal marker on the bar
  const showMarker = goalX > 0
  
  return (
    <g>
      {/* Main AI bar with fully rounded right edge */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={fill}
        rx={height / 2}
        ry={height / 2}
      />
      {/* Square off the left edge */}
      <rect
        x={x}
        y={y}
        width={Math.min(height / 2, width)}
        height={height}
        fill={fill}
      />
      {/* Goal indicator - white dash on the AI bar */}
      {showMarker && (
        <rect
          x={x + goalX - 1}
          y={y}
          width={2}
          height={height}
          fill={GOAL_MARKER_COLOR}
          rx={1}
        />
      )}
    </g>
  )
}

function ManualBar({ x = 0, y = 0, width = 0, height = 0, fill }: CustomBarProps) {
  if (width <= 0) return null
  
  return (
    <g>
      {/* Main manual bar with fully rounded right edge */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={fill}
        rx={height / 2}
        ry={height / 2}
      />
      {/* Square off the left edge */}
      <rect
        x={x}
        y={y}
        width={Math.min(height / 2, width)}
        height={height}
        fill={fill}
      />
    </g>
  )
}

export function CommitsComparisonChart() {
  return (
    <Card className="p-6 bg-card border-border">
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sm font-medium text-foreground">Commits by Engineer</h3>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              Apr 24 – Apr 30, 2026
            </span>
          </div>
          <p className="text-xs text-muted-foreground">AI-assisted vs manual commits</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-primary" />
            <span className="text-muted-foreground">AI-assisted</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-[oklch(0.40_0.08_150)]" />
            <span className="text-muted-foreground">Manual</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-0.5 rounded-sm bg-white" />
            <span className="text-muted-foreground">Goal</span>
          </div>
        </div>
      </div>
      
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart 
            data={dataWithGoal} 
            layout="vertical" 
            margin={{ top: 0, right: 20, bottom: 0, left: 0 }}
            barGap={2}
          >
            <XAxis 
              type="number" 
              axisLine={false} 
              tickLine={false}
              tick={{ fill: "oklch(0.65 0 0)", fontSize: 11 }}
              tickMargin={8}
              domain={[0, DOMAIN_MAX]}
            />
            <YAxis 
              type="category" 
              dataKey="name" 
              axisLine={false} 
              tickLine={false}
              tick={{ fill: "oklch(0.85 0 0)", fontSize: 12 }}
              width={70}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: "oklch(0.22 0 0)" }}
            />
            <Bar 
              dataKey="aiAssisted" 
              name="AI-assisted"
              fill="oklch(0.75 0.18 150)" 
              barSize={12}
              shape={<AIBarWithGoal />}
            />
            <Bar 
              dataKey="manual" 
              name="Manual"
              fill="oklch(0.40 0.08 150)"
              barSize={12}
              shape={<ManualBar />}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
