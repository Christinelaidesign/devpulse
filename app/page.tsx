"use client"

import { AIAdoptionCard } from "@/components/dashboard/ai-adoption-card"
import { CommitsComparisonChart } from "@/components/dashboard/commits-comparison-chart"
import { TeamLeaderboard } from "@/components/dashboard/team-leaderboard"
import { InsightCard } from "@/components/dashboard/insight-card"
import { StatCard } from "@/components/dashboard/stat-card"
import { 
  GitCommit, 
  Clock, 
  Users, 
  Zap,
  ChevronDown,
  Calendar
} from "lucide-react"
import { Button } from "@/components/ui/button"

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <Zap className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-semibold text-foreground">DevPulse</span>
            </div>
            
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" className="text-muted-foreground">
                <Calendar className="h-4 w-4 mr-2" />
                Last week (Apr 26 - May 2, 2026)
                <ChevronDown className="h-3.5 w-3.5 ml-2" />
              </Button>
              <Button variant="outline" size="sm" className="text-muted-foreground">
                Platform Team
                <ChevronDown className="h-3.5 w-3.5 ml-2" />
              </Button>
              
              {/* Active Engineers - small entry point */}
              <div className="flex items-center gap-2 pl-4 border-l border-border">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">7</span>
                <span className="text-xs text-muted-foreground">/ 8 active</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-foreground">Engineering Productivity</h1>
          <p className="text-sm text-muted-foreground mt-1">Track AI adoption and developer efficiency across your team</p>
        </div>

        {/* Top Row - KPIs + Insight */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <AIAdoptionCard rate={70} change={8} previousRate={62} />
          
          <StatCard 
            title="Total Commits"
            value="1,203"
            change={12}
            icon={GitCommit}
            subtitle="this week"
          />
          
          <StatCard 
            title="Avg. Time Saved"
            value="4.2h"
            change={18}
            icon={Clock}
            subtitle="per engineer / week"
          />
          
          <InsightCard 
            title="Ana Santos shows highest AI adoption growth"
            description="22% increase this week. Consider having her share best practices."
            compact
          />
        </div>

        {/* Charts Section */}
        <div className="mb-6">
          <CommitsComparisonChart />
        </div>

        {/* Team Leaderboard */}
        <div className="mb-6">
          <TeamLeaderboard />
        </div>
      </main>
    </div>
  )
}
