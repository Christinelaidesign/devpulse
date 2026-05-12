"use client"

import * as React from "react"
import { Card } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Calendar,
  Clock,
  FolderKanban,
  ChevronDown,
  Bot,
  Wrench,
  Info,
  Zap,
} from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

type ProjectStatus = "active" | "complete"
type SearchStatusFilter = "all" | "active" | "complete"
type WorkType = "full_time" | "on_call" | "part_time" | "on_leave" | "new_hire"

interface TeamMember {
  id: number
  name: string
  role: string
  totalCommits: number
  aiCommits: number
  manualCommits: number
  workType: WorkType
  activeThisWeek: boolean
}

interface ProjectContribution {
  hoursNeeded: number
  aiHoursScope: number
  manualHoursScope: number
  aiHoursDone: number
  manualHoursDone: number
  linesTouchedAI: number
  commitsTaggedAI: number
  toolUsageEvents: number
  prsWithCopilot: number
  aiCommits: number
  manualCommits: number
  modeledTimeSavedHours: number
  measuredTimeSavedHours: number | null
  aiWorkSummary: string
  manualWorkSummary: string
}

interface SharedProject {
  id: string
  name: string
  status: ProjectStatus
  description: string
  goalSummary: string
  startedOn: string
  targetEndOn: string
  completedOn: string | null
  engineerIds: number[]
  contributions: Record<number, ProjectContribution>
}

const ADOPTION_INFO =
  "AI adoption includes lines touched by AI-assisted edits, commits tagged as AI-assisted, AI tool usage events, and PRs created with copilot/agent assistance."
const IMPACT_INFO =
  "Impact is averaged across this engineer's projects: (time saved ratio to time needed). Time saved blends modeled estimates and measured outcomes where instrumentation exists."
const LAST_WEEK_LABEL = "Last week: Apr 26 – May 2, 2026"

/** “As of” date for project calendar progress (aligned with reporting week end). */
const REPORT_ANCHOR_MS = new Date(2026, 4, 2, 12, 0, 0, 0).getTime()

function parseProjectDate(s: string): number {
  const t = Date.parse(s)
  return Number.isFinite(t) ? t : REPORT_ANCHOR_MS
}

/** Calendar timeline progress for a project — same for every engineer on that project. */
function projectTimeProgressPercent(p: SharedProject): number {
  if (p.status === "complete") return 100
  const start = parseProjectDate(p.startedOn)
  const end = parseProjectDate(p.targetEndOn)
  const total = end - start
  if (total <= 0) return 100
  const elapsed = REPORT_ANCHOR_MS - start
  return Math.max(0, Math.min(100, (elapsed / total) * 100))
}

/** Past this share of elapsed project time, scope under 70% is treated as at-risk (warning). */
const SCOPE_WARN_TIME_PROGRESS = 55
/** Past this share, still under 70% completion is treated as critical vs the deadline. */
const SCOPE_CRITICAL_TIME_PROGRESS = 85

/**
 * Scope fulfillment fill: primary tones for completion (not timeline neutrals).
 * Warning/destructive only when completion is under 70% and the calendar has moved
 * past the early phase — low completion early in the project stays on-track coloring.
 */
function fulfillmentFillClass(scopePct: number, project: Pick<SharedProject, "status">, timeProgressPercent: number): string {
  if (project.status === "complete") {
    if (scopePct >= 100) return "bg-primary"
    if (scopePct >= 70) return "bg-primary/90"
    return "bg-primary/75"
  }
  const t = timeProgressPercent
  const pastEarlyPhase = t >= SCOPE_WARN_TIME_PROGRESS
  const nearDeadline = t >= SCOPE_CRITICAL_TIME_PROGRESS
  if (scopePct < 70 && pastEarlyPhase) {
    if (nearDeadline) return "bg-destructive"
    return "bg-warning"
  }
  if (scopePct >= 100) return "bg-primary"
  if (scopePct >= 70) return "bg-primary/90"
  if (scopePct >= 40) return "bg-primary/75"
  return "bg-primary/60"
}

const teamData: TeamMember[] = [
  { id: 1, name: "Sarah Kim", role: "Senior Engineer", totalCommits: 60, aiCommits: 53, manualCommits: 7, workType: "full_time", activeThisWeek: true },
  { id: 2, name: "Mike Roberts", role: "Staff Engineer", totalCommits: 57, aiCommits: 45, manualCommits: 12, workType: "on_call", activeThisWeek: true },
  { id: 3, name: "Emma Liu", role: "Senior Engineer", totalCommits: 44, aiCommits: 32, manualCommits: 12, workType: "part_time", activeThisWeek: true },
  { id: 4, name: "James Chen", role: "Engineer II", totalCommits: 38, aiCommits: 24, manualCommits: 14, workType: "full_time", activeThisWeek: true },
  { id: 5, name: "Lisa Martinez", role: "Engineer II", totalCommits: 22, aiCommits: 10, manualCommits: 12, workType: "new_hire", activeThisWeek: true },
  { id: 6, name: "David Park", role: "Engineer I", totalCommits: 0, aiCommits: 0, manualCommits: 0, workType: "on_leave", activeThisWeek: false },
  { id: 7, name: "Ana Santos", role: "Engineer I", totalCommits: 15, aiCommits: 8, manualCommits: 7, workType: "full_time", activeThisWeek: true },
]

const sharedProjects: SharedProject[] = [
  {
    id: "proj-checkout",
    name: "Checkout modernization",
    status: "active",
    description: "Redesigning cart-to-purchase flow with dynamic shipping, tax preview, and one-tap retry for failed payments.",
    goalSummary: "Reduce purchase friction and stabilize payment retries before broad rollout.",
    startedOn: "Mar 12, 2026",
    targetEndOn: "Jun 2, 2026",
    completedOn: null,
    engineerIds: [1, 2, 4],
    contributions: {
      1: { hoursNeeded: 32, aiHoursScope: 20, manualHoursScope: 12, aiHoursDone: 16, manualHoursDone: 7, linesTouchedAI: 480, commitsTaggedAI: 14, toolUsageEvents: 31, prsWithCopilot: 5, aiCommits: 17, manualCommits: 6, modeledTimeSavedHours: 6.1, measuredTimeSavedHours: 5.2, aiWorkSummary: "Generated service scaffolding and checkout recovery handlers.", manualWorkSummary: "Defined fallback edge cases for tax, promos, and split shipments." },
      2: { hoursNeeded: 18, aiHoursScope: 9, manualHoursScope: 9, aiHoursDone: 7, manualHoursDone: 6, linesTouchedAI: 220, commitsTaggedAI: 9, toolUsageEvents: 18, prsWithCopilot: 2, aiCommits: 11, manualCommits: 8, modeledTimeSavedHours: 2.8, measuredTimeSavedHours: null, aiWorkSummary: "Drafted API contract updates and generated endpoint tests.", manualWorkSummary: "Led incident review for payment provider timeouts and retries." },
      4: { hoursNeeded: 20, aiHoursScope: 10, manualHoursScope: 10, aiHoursDone: 6, manualHoursDone: 7, linesTouchedAI: 160, commitsTaggedAI: 6, toolUsageEvents: 15, prsWithCopilot: 2, aiCommits: 8, manualCommits: 7, modeledTimeSavedHours: 2.1, measuredTimeSavedHours: 1.8, aiWorkSummary: "Used AI to build validation and order state machine tests.", manualWorkSummary: "Manually debugged checkout regressions on slower mobile devices." },
    },
  },
  {
    id: "proj-onboarding",
    name: "Onboarding funnel",
    status: "active",
    description: "Improving setup completion rates with contextual prompts and guided defaults.",
    goalSummary: "Increase activated users while keeping setup time under target.",
    startedOn: "Apr 2, 2026",
    targetEndOn: "May 28, 2026",
    completedOn: null,
    engineerIds: [1, 3],
    contributions: {
      1: { hoursNeeded: 16, aiHoursScope: 10, manualHoursScope: 6, aiHoursDone: 7, manualHoursDone: 4, linesTouchedAI: 210, commitsTaggedAI: 7, toolUsageEvents: 12, prsWithCopilot: 2, aiCommits: 9, manualCommits: 4, modeledTimeSavedHours: 2.4, measuredTimeSavedHours: 2.0, aiWorkSummary: "Built prompt variants and generated interaction instrumentation.", manualWorkSummary: "Coordinated copy review and legal constraints for onboarding prompts." },
      3: { hoursNeeded: 18, aiHoursScope: 9, manualHoursScope: 9, aiHoursDone: 6, manualHoursDone: 6, linesTouchedAI: 150, commitsTaggedAI: 5, toolUsageEvents: 10, prsWithCopilot: 1, aiCommits: 7, manualCommits: 7, modeledTimeSavedHours: 1.9, measuredTimeSavedHours: null, aiWorkSummary: "Generated experiment toggles and dashboard queries.", manualWorkSummary: "Triaged feedback from pilot cohort and refined success criteria." },
    },
  },
  {
    id: "proj-billing",
    name: "Billing portal",
    status: "active",
    description: "Self-service billing updates for invoicing, payment methods, and seat management.",
    goalSummary: "Reduce support tickets tied to billing changes by shipping self-serve controls.",
    startedOn: "Mar 22, 2026",
    targetEndOn: "Jun 10, 2026",
    completedOn: null,
    engineerIds: [2],
    contributions: {
      2: { hoursNeeded: 28, aiHoursScope: 16, manualHoursScope: 12, aiHoursDone: 10, manualHoursDone: 8, linesTouchedAI: 350, commitsTaggedAI: 12, toolUsageEvents: 22, prsWithCopilot: 3, aiCommits: 13, manualCommits: 9, modeledTimeSavedHours: 4.0, measuredTimeSavedHours: 3.1, aiWorkSummary: "Generated permission checks and billing API integration tests.", manualWorkSummary: "Resolved plan migration edge cases and coordinated launch support." },
    },
  },
  {
    id: "proj-mobile",
    name: "Mobile parity",
    status: "active",
    description: "Closing key feature gaps between web and mobile experiences.",
    goalSummary: "Reach feature parity on top workflows to reduce support escalations.",
    startedOn: "Apr 11, 2026",
    targetEndOn: "Jul 3, 2026",
    completedOn: null,
    engineerIds: [3, 7],
    contributions: {
      3: { hoursNeeded: 20, aiHoursScope: 10, manualHoursScope: 10, aiHoursDone: 7, manualHoursDone: 5, linesTouchedAI: 200, commitsTaggedAI: 6, toolUsageEvents: 11, prsWithCopilot: 2, aiCommits: 8, manualCommits: 7, modeledTimeSavedHours: 2.6, measuredTimeSavedHours: 2.0, aiWorkSummary: "Used AI to produce native bridge wrappers and tests.", manualWorkSummary: "Validated UX behavior against design specs on physical devices." },
      7: { hoursNeeded: 14, aiHoursScope: 7, manualHoursScope: 7, aiHoursDone: 4, manualHoursDone: 4, linesTouchedAI: 110, commitsTaggedAI: 4, toolUsageEvents: 7, prsWithCopilot: 1, aiCommits: 5, manualCommits: 5, modeledTimeSavedHours: 1.4, measuredTimeSavedHours: null, aiWorkSummary: "Generated Android-specific adapters and stubs.", manualWorkSummary: "Fixed runtime crashes and manually profiled startup bottlenecks." },
    },
  },
  {
    id: "proj-support",
    name: "Support tooling",
    status: "active",
    description: "Agent-facing tooling for faster issue triage and account diagnostics.",
    goalSummary: "Cut median support resolution time using guided automation.",
    startedOn: "Apr 5, 2026",
    targetEndOn: "Jun 14, 2026",
    completedOn: null,
    engineerIds: [4, 7],
    contributions: {
      4: { hoursNeeded: 16, aiHoursScope: 8, manualHoursScope: 8, aiHoursDone: 6, manualHoursDone: 5, linesTouchedAI: 130, commitsTaggedAI: 5, toolUsageEvents: 9, prsWithCopilot: 2, aiCommits: 7, manualCommits: 6, modeledTimeSavedHours: 2.0, measuredTimeSavedHours: 1.5, aiWorkSummary: "Generated issue classification prompts and fallback rules.", manualWorkSummary: "Aligned support SLA behavior and escalation policy logic." },
      7: { hoursNeeded: 12, aiHoursScope: 6, manualHoursScope: 6, aiHoursDone: 4, manualHoursDone: 3, linesTouchedAI: 95, commitsTaggedAI: 3, toolUsageEvents: 6, prsWithCopilot: 1, aiCommits: 4, manualCommits: 4, modeledTimeSavedHours: 1.2, measuredTimeSavedHours: null, aiWorkSummary: "Scaffolded support dashboard cards with AI-assisted boilerplate.", manualWorkSummary: "Manually mapped issue taxonomy and training examples." },
    },
  },
  {
    id: "proj-pricing",
    name: "Pricing engine",
    status: "active",
    description: "Rule engine for promotional pricing and enterprise contract overrides.",
    goalSummary: "Reduce manual pricing exceptions while preserving revenue guardrails.",
    startedOn: "Mar 29, 2026",
    targetEndOn: "Jun 20, 2026",
    completedOn: null,
    engineerIds: [1, 5],
    contributions: {
      1: { hoursNeeded: 14, aiHoursScope: 7, manualHoursScope: 7, aiHoursDone: 5, manualHoursDone: 4, linesTouchedAI: 120, commitsTaggedAI: 4, toolUsageEvents: 8, prsWithCopilot: 1, aiCommits: 6, manualCommits: 5, modeledTimeSavedHours: 1.8, measuredTimeSavedHours: 1.3, aiWorkSummary: "Generated promo-rule parser and fixture packs.", manualWorkSummary: "Reviewed legal restrictions and enterprise contract exceptions." },
      5: { hoursNeeded: 10, aiHoursScope: 5, manualHoursScope: 5, aiHoursDone: 3, manualHoursDone: 3, linesTouchedAI: 80, commitsTaggedAI: 3, toolUsageEvents: 5, prsWithCopilot: 1, aiCommits: 4, manualCommits: 3, modeledTimeSavedHours: 0.9, measuredTimeSavedHours: null, aiWorkSummary: "Used AI for starter validation hooks and docs.", manualWorkSummary: "Paired on review comments and manually patched edge logic." },
    },
  },
  {
    id: "proj-analytics",
    name: "Dashboard analytics",
    status: "complete",
    description: "Delivered analytics pipeline and new KPI cards for team-level visibility.",
    goalSummary: "Ensure reliable weekly snapshots and trend analysis for leadership reviews.",
    startedOn: "Jan 20, 2026",
    targetEndOn: "Mar 10, 2026",
    completedOn: "Mar 8, 2026",
    engineerIds: [1, 2, 3],
    contributions: {
      1: { hoursNeeded: 11, aiHoursScope: 7, manualHoursScope: 4, aiHoursDone: 7, manualHoursDone: 4, linesTouchedAI: 170, commitsTaggedAI: 6, toolUsageEvents: 9, prsWithCopilot: 2, aiCommits: 8, manualCommits: 4, modeledTimeSavedHours: 1.9, measuredTimeSavedHours: 1.6, aiWorkSummary: "Generated metric transforms and schema checks.", manualWorkSummary: "Validated KPI definitions with leadership and finance." },
      2: { hoursNeeded: 10, aiHoursScope: 6, manualHoursScope: 4, aiHoursDone: 6, manualHoursDone: 4, linesTouchedAI: 140, commitsTaggedAI: 4, toolUsageEvents: 8, prsWithCopilot: 1, aiCommits: 6, manualCommits: 4, modeledTimeSavedHours: 1.6, measuredTimeSavedHours: 1.1, aiWorkSummary: "Built dashboard query optimizations assisted by AI.", manualWorkSummary: "Manually tuned alert thresholds after QA feedback." },
      3: { hoursNeeded: 8, aiHoursScope: 4, manualHoursScope: 4, aiHoursDone: 4, manualHoursDone: 4, linesTouchedAI: 90, commitsTaggedAI: 3, toolUsageEvents: 5, prsWithCopilot: 1, aiCommits: 4, manualCommits: 4, modeledTimeSavedHours: 1.0, measuredTimeSavedHours: null, aiWorkSummary: "Generated chart wrappers and accessibility checks.", manualWorkSummary: "Polished interaction details for drill-down states." },
    },
  },
]

function engineerInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0] ?? "")
    .join("")
    .slice(0, 3)
    .toUpperCase()
}

function percent(value: number) {
  return `${Math.round(value)}%`
}

function adoptionFromContribution(c: ProjectContribution) {
  const weighted = (c.aiHoursDone / Math.max(1, c.aiHoursDone + c.manualHoursDone)) * 100
  return Math.max(0, Math.min(100, weighted))
}

function impactFromContribution(c: ProjectContribution) {
  const measured = c.measuredTimeSavedHours ?? c.modeledTimeSavedHours * 0.8
  return (measured / Math.max(1, c.hoursNeeded)) * 100
}

function memberProjects(memberId: number) {
  return sharedProjects.filter((p) => p.engineerIds.includes(memberId))
}

function memberActiveProjects(memberId: number) {
  return memberProjects(memberId).filter((p) => p.status === "active")
}

function memberImpact(memberId: number) {
  const active = memberActiveProjects(memberId)
  if (active.length === 0) return 0
  const avg = active.reduce((sum, p) => sum + impactFromContribution(p.contributions[memberId]), 0) / active.length
  return Math.max(0, Math.min(100, avg))
}

function memberAdoption(memberId: number) {
  const active = memberActiveProjects(memberId)
  if (active.length === 0) return 0
  const avg = active.reduce((sum, p) => sum + adoptionFromContribution(p.contributions[memberId]), 0) / active.length
  return Math.max(0, Math.min(100, avg))
}

function memberGoal(memberId: number) {
  const active = memberActiveProjects(memberId)
  if (active.length === 0) return 0
  return (
    active.reduce((sum, p) => {
      const c = p.contributions[memberId]
      return sum + (c.aiHoursScope / Math.max(1, c.hoursNeeded)) * 100
    }, 0) / active.length
  )
}

function memberAvgTimeSaved(memberId: number) {
  const active = memberActiveProjects(memberId)
  if (active.length === 0) return 0
  return active.reduce((sum, p) => sum + (p.contributions[memberId].measuredTimeSavedHours ?? p.contributions[memberId].modeledTimeSavedHours), 0) / active.length
}

function workTypeWeight(type: WorkType) {
  if (type === "part_time") return 0.7
  if (type === "on_call") return 0.85
  return 1
}

function getRankLabel(
  member: TeamMember,
  rank: number | null,
  hasProjects: boolean,
) {
  if (member.workType === "on_leave") return "On leave"
  if (member.workType === "new_hire") return "New hire"
  if (!hasProjects && member.activeThisWeek) return "NA"
  if (rank === null) return "NA"
  if (member.workType === "on_call") return "On call"
  if (rank === 1) return "1st"
  if (rank === 2) return "2nd"
  if (rank === 3) return "3rd"
  return `${rank}th`
}

function rankTone(rank: number | null) {
  if (rank === 1) return "bg-gradient-to-br from-amber-200 via-yellow-300 to-amber-500 bg-clip-text text-transparent"
  if (rank === 2) return "bg-gradient-to-br from-slate-100 via-slate-200 to-slate-400 bg-clip-text text-transparent"
  if (rank === 3) return "bg-gradient-to-br from-amber-400 via-orange-500 to-orange-700 bg-clip-text text-transparent"
  return "text-foreground"
}

export function TeamLeaderboard() {
  const [selectedMemberId, setSelectedMemberId] = React.useState<number | null>(null)
  const [projectQuery, setProjectQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<SearchStatusFilter>("active")
  const [expandedProjectId, setExpandedProjectId] = React.useState<string | null>(null)
  const expandedRowRefs = React.useRef<Record<string, HTMLLIElement | null>>({})
  const expandedContentRefs = React.useRef<Record<string, HTMLDivElement | null>>({})
  const scrollAreaRootRef = React.useRef<HTMLDivElement | null>(null)
  const [stickyProjectId, setStickyProjectId] = React.useState<string | null>(null)

  const memberStats = React.useMemo(() => {
    return teamData.map((m) => {
      const active = memberActiveProjects(m.id)
      const impact = memberImpact(m.id)
      const adoption = memberAdoption(m.id)
      const goal = memberGoal(m.id)
      const wow = impact - Math.max(0, impact - (4 + (m.id % 6)))
      const rankedEligible =
        m.workType !== "new_hire" &&
        m.workType !== "on_leave" &&
        (m.activeThisWeek ? active.length > 0 : false)
      const weightedImpact = impact * workTypeWeight(m.workType)
      const trend = [impact - 8, impact - 6, impact - 4, impact - 2, impact - 1, impact - 0.5, impact].map((v) => Math.max(0, Math.min(100, v)))
      return {
        ...m,
        activeCount: active.length,
        impact,
        adoption,
        goal,
        wow,
        weightedImpact,
        rankedEligible,
        avgTimeSaved: memberAvgTimeSaved(m.id),
      }
    })
  }, [])

  const ranked = React.useMemo(
    () => [...memberStats].filter((m) => m.rankedEligible).sort((a, b) => b.weightedImpact - a.weightedImpact),
    [memberStats],
  )

  const rankById = React.useMemo(() => {
    const r = new Map<number, number>()
    ranked.forEach((m, idx) => r.set(m.id, idx + 1))
    return r
  }, [ranked])

  const leaderboard = React.useMemo(() => {
    const rankedRows = memberStats.filter((m) => m.rankedEligible).sort((a, b) => (rankById.get(a.id) ?? 999) - (rankById.get(b.id) ?? 999))
    const unrankedRows = memberStats.filter((m) => !m.rankedEligible)
    return [...rankedRows, ...unrankedRows]
  }, [memberStats, rankById])

  const rankedCount = ranked.length
  const rankedNeedsHelp = ranked.filter((m) => m.impact <= 0 || m.adoption - m.goal < 0).length
  const atRisk = rankedCount > 0 && rankedNeedsHelp / rankedCount > 0.5
  const needsAttention = rankedNeedsHelp > 0
  const teamWorkLabel = atRisk ? "At risk" : needsAttention ? "Needs attention" : "On track"

  const selectedMember = selectedMemberId ? memberStats.find((m) => m.id === selectedMemberId) ?? null : null

  const selectedProjects = React.useMemo(() => {
    if (!selectedMember) return []
    return memberProjects(selectedMember.id)
  }, [selectedMember])

  const filteredProjects = React.useMemo(() => {
    if (!selectedMember) return []
    const q = projectQuery.trim().toLowerCase()
    return selectedProjects
      .filter((p) => {
        if (statusFilter !== "all" && p.status !== statusFilter) return false
        if (!q) return true
        const c = p.contributions[selectedMember.id]
        const searchable = `${p.name} ${p.description} ${p.goalSummary} ${c.aiWorkSummary} ${c.manualWorkSummary}`.toLowerCase()
        return searchable.includes(q)
      })
  }, [selectedMember, projectQuery, selectedProjects, statusFilter])

  React.useEffect(() => {
    if (!expandedProjectId) return
    const row = expandedRowRefs.current[expandedProjectId]
    if (row) {
      row.scrollIntoView({ block: "start", behavior: "smooth" })
    }
  }, [expandedProjectId, selectedMemberId])

  React.useEffect(() => {
    if (!expandedProjectId) {
      setStickyProjectId(null)
      return
    }
    const root = scrollAreaRootRef.current
    const viewport = root?.querySelector('[data-slot="scroll-area-viewport"]') as HTMLDivElement | null
    if (!viewport) return

    const handleScroll = () => {
      const row = expandedRowRefs.current[expandedProjectId]
      const body = expandedContentRefs.current[expandedProjectId]
      if (!row || !body) {
        setStickyProjectId(null)
        return
      }
      const viewportRect = viewport.getBoundingClientRect()
      const rowRect = row.getBoundingClientRect()
      const bodyRect = body.getBoundingClientRect()
      const hasScrolledPastHeader = rowRect.top < viewportRect.top
      const stillInFrame = bodyRect.bottom > viewportRect.top + viewportRect.height / 2
      setStickyProjectId(hasScrolledPastHeader && stillInFrame ? expandedProjectId : null)
    }

    handleScroll()
    viewport.addEventListener("scroll", handleScroll, { passive: true })
    window.addEventListener("resize", handleScroll)
    return () => {
      viewport.removeEventListener("scroll", handleScroll)
      window.removeEventListener("resize", handleScroll)
    }
  }, [expandedProjectId, filteredProjects])

  const progressPct = (done: number, scope: number) => {
    return Math.max(0, Math.min(100, (done / Math.max(1, scope)) * 100))
  }

  const focusProject = (projectId: string, memberId: number) => {
    setSelectedMemberId(memberId)
    setExpandedProjectId(projectId)
  }

  return (
    <>
      <Card className="p-6 bg-card border-border">
        <div className="flex items-start justify-between mb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-sm font-medium text-foreground">Team Leaderboard</h3>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {LAST_WEEK_LABEL}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">AI adoption and impact by engineer</p>
          </div>
          <div className="flex items-center gap-3 bg-secondary/50 rounded-lg px-4 py-2">
            <Zap className="h-4 w-4 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Team work</p>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-semibold text-foreground">{teamWorkLabel}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground pb-3 pr-4">Rank</th>
                <th className="text-left text-xs font-medium text-muted-foreground pb-3 pr-4">Engineer</th>
                <th className="text-left text-xs font-medium text-muted-foreground pb-3 pr-4">
                  <span className="inline-flex items-center gap-1">
                    AI Adoption
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-[280px] text-xs leading-relaxed">
                        {ADOPTION_INFO}
                      </TooltipContent>
                    </Tooltip>
                  </span>
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground pb-3 pr-4">
                  <span className="inline-flex items-center gap-1">
                    Impact
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-[280px] text-xs leading-relaxed">
                        {IMPACT_INFO}
                      </TooltipContent>
                    </Tooltip>
                  </span>
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground pb-3 pr-4">vs Goal</th>
                <th className="text-left text-xs font-medium text-muted-foreground pb-3 pr-4">Commits</th>
                <th className="text-left text-xs font-medium text-muted-foreground pb-3 pr-4">
                  <div className="flex items-center gap-1"><Clock className="h-3 w-3" />Time Saved</div>
                </th>
                <th className="text-right text-xs font-medium text-muted-foreground pb-3">WoW (impact)</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((member) => {
                const rank = rankById.get(member.id) ?? null
                const rankLabel = getRankLabel(member, rank, member.activeCount > 0)
                const gap = member.adoption - member.goal
                const rankedThisWeek = member.rankedEligible
                return (
                  <tr
                    key={member.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedMemberId(member.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        setSelectedMemberId(member.id)
                      }
                    }}
                    className="border-b border-border/50 last:border-0 hover:bg-secondary/30 transition-colors cursor-pointer focus-visible:bg-secondary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <td className="py-3 pr-4">
                      <span
                        className={cn(
                          "text-sm font-medium",
                          rank ? rankTone(rank) : "text-muted-foreground",
                        )}
                      >
                        {rankLabel}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8 border border-border">
                          <AvatarFallback className="bg-secondary text-xs font-medium text-foreground">{engineerInitials(member.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium text-foreground">{member.name}</p>
                          <p className="text-xs text-muted-foreground">{member.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div
                            className={cn("h-full rounded-full", rankedThisWeek ? "bg-primary" : "bg-muted-foreground/35")}
                            style={{ width: `${member.adoption}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-foreground">{percent(member.adoption)}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <span className={cn("text-sm font-medium", !rankedThisWeek ? "text-foreground" : member.impact > 0 ? "text-primary" : "text-destructive")}>{percent(member.impact)}</span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className={cn("text-xs font-medium", !rankedThisWeek ? "text-foreground" : gap >= 0 ? "text-primary" : "text-destructive")}>{gap >= 0 ? "+" : ""}{Math.round(gap)}%</span>
                    </td>
                    <td className="py-3 pr-4" title={`Impact ${percent(member.impact)}. Commits include AI-tagged and manual work.`}>
                      <span className="text-sm text-muted-foreground">{member.totalCommits}</span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="text-sm text-muted-foreground font-medium">{member.avgTimeSaved.toFixed(1)}h</span>
                    </td>
                    <td className="py-3 text-right">
                      <span className={cn("text-sm font-medium", !rankedThisWeek ? "text-muted-foreground" : member.wow >= 0 ? "text-primary" : "text-destructive")}>
                        {member.wow >= 0 ? "+" : ""}{Math.round(member.wow)}%
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Sheet
        open={selectedMember !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedMemberId(null)
            setExpandedProjectId(null)
            setStickyProjectId(null)
            setStatusFilter("active")
            setProjectQuery("")
          }
        }}
      >
        <SheetContent side="right" className="w-full sm:max-w-xl md:max-w-2xl flex flex-col h-full max-h-dvh gap-0 overflow-hidden p-0">
          {selectedMember && (
            <>
              <SheetHeader className="p-6 pb-4 space-y-1 border-b border-border shrink-0">
                <div className="flex items-start gap-4 pr-8">
                  <Avatar className="h-12 w-12 border border-border shrink-0">
                    <AvatarFallback className="bg-secondary text-sm font-medium text-foreground">{engineerInitials(selectedMember.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <SheetTitle className="text-lg leading-tight">{selectedMember.name}</SheetTitle>
                        <SheetDescription>{selectedMember.role}</SheetDescription>
                      </div>
                      <span className="text-[10px] uppercase tracking-wide text-muted-foreground border border-border rounded-md px-2 py-1">
                        {selectedMember.workType.replace("_", " ")}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1.5">
                      <Calendar className="h-3 w-3 shrink-0" />
                      {LAST_WEEK_LABEL} · {memberActiveProjects(selectedMember.id).length} active project{memberActiveProjects(selectedMember.id).length === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
              </SheetHeader>

              <div className="px-6 py-4 space-y-4 shrink-0">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-lg border border-border bg-secondary/30 px-3 py-2.5 flex flex-col justify-start">
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">Avg. time saved</p>
                    <p className="text-xl font-semibold text-foreground tabular-nums">{memberAvgTimeSaved(selectedMember.id).toFixed(1)}h</p>
                  </div>
                  <div className="rounded-lg border border-border bg-secondary/30 px-3 py-2.5 flex flex-col justify-start">
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium inline-flex items-center gap-1">
                      Impact
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-3 w-3 cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-[280px] text-xs leading-relaxed">
                          {IMPACT_INFO}
                        </TooltipContent>
                      </Tooltip>
                    </p>
                    <p className="text-xl font-semibold text-foreground tabular-nums">{percent(memberImpact(selectedMember.id))}</p>
                  </div>
                  <div className="rounded-lg border border-border bg-secondary/30 px-3 py-2.5 flex flex-col justify-start">
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium inline-flex items-center gap-1">
                      AI adoption
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-3 w-3 cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-[280px] text-xs leading-relaxed">
                          {ADOPTION_INFO}
                        </TooltipContent>
                      </Tooltip>
                    </p>
                    <p className="text-xl font-semibold text-foreground tabular-nums">{percent(memberAdoption(selectedMember.id))}</p>
                  </div>
                  <div className="rounded-lg border border-border bg-secondary/30 px-3 py-2.5 flex flex-col justify-start">
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">vs Goal</p>
                    <p className="text-xl font-semibold text-foreground tabular-nums">
                      {Math.round(memberAdoption(selectedMember.id) - memberGoal(selectedMember.id)) >= 0 ? "+" : ""}
                      {Math.round(memberAdoption(selectedMember.id) - memberGoal(selectedMember.id))}%
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-foreground flex items-center gap-1.5"><FolderKanban className="h-3.5 w-3.5 text-muted-foreground" />Projects</span>
                    <span className="text-xs text-muted-foreground tabular-nums">{filteredProjects.length} shown</span>
                  </div>
                  <Input placeholder="Search projects..." value={projectQuery} onChange={(e) => setProjectQuery(e.target.value)} className="h-9" aria-label="Search projects" />
                  <div className="flex rounded-md bg-background p-0.5 w-fit">
                    {([{ id: "all", label: "All" }, { id: "active", label: "Active" }, { id: "complete", label: "Complete" }] as const).map((opt) => (
                      <Button
                        key={opt.id}
                        type="button"
                        variant={statusFilter === opt.id ? "secondary" : "ghost"}
                        size="sm"
                        className="h-7 px-2.5 text-xs rounded-sm focus-visible:ring-0 focus-visible:border-transparent"
                        onClick={() => {
                          setStatusFilter(opt.id)
                          setExpandedProjectId(null)
                          setStickyProjectId(null)
                        }}
                      >
                        {opt.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              <Separator />

              <div className="flex-1 min-h-0 flex flex-col px-6 pb-6 pt-2">
                <div className="grid grid-cols-[minmax(0,1fr)_3.25rem_3.25rem_3.75rem_auto] gap-x-2 gap-y-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground px-1 pb-2 shrink-0 border-b border-border/80 items-center">
                  <span>Project</span>
                  <span className="text-right">Progress</span>
                  <span className="text-right flex items-center justify-end gap-0.5"><Bot className="h-3 w-3 shrink-0" />AI</span>
                  <span className="text-right">Δ goal</span>
                  <span className="w-6" aria-hidden />
                </div>
                <ScrollArea ref={scrollAreaRootRef} className="flex-1 min-h-[50vh] pr-3 -mr-1">
                  {stickyProjectId && selectedMember && (() => {
                    const stickyProject = filteredProjects.find((project) => project.id === stickyProjectId)
                    if (!stickyProject) return null
                    const stickyContribution = stickyProject.contributions[selectedMember.id]
                    const stickyAdoption = adoptionFromContribution(stickyContribution)
                    const stickyGap = stickyAdoption - (stickyContribution.aiHoursScope / Math.max(1, stickyContribution.hoursNeeded)) * 100
                    const stickyTimeProgress =
                      stickyProject.status === "complete" ? "Complete" : percent(projectTimeProgressPercent(stickyProject))
                    return (
                      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur mb-1">
                        <div className="grid grid-cols-[minmax(0,1fr)_3.25rem_3.25rem_3.75rem_auto] gap-x-2 items-center py-2 px-1 text-sm">
                          <span className="text-foreground truncate font-medium">{stickyProject.name}</span>
                          <span className="text-right tabular-nums text-muted-foreground">{stickyTimeProgress}</span>
                          <span className="text-right tabular-nums text-foreground">{percent(stickyAdoption)}</span>
                          <span className={cn("text-right tabular-nums text-xs font-medium", stickyGap >= 0 ? "text-primary" : "text-destructive")}>{stickyGap >= 0 ? "+" : ""}{Math.round(stickyGap)}%</span>
                          <span className="w-4" />
                        </div>
                      </div>
                    )
                  })()}
                  <ul className="divide-y divide-border/60">
                    {filteredProjects.length === 0 ? (
                      <li className="py-8 text-center text-sm text-muted-foreground">No projects match your filters.</li>
                    ) : (
                      filteredProjects.map((p) => {
                        const c = p.contributions[selectedMember.id]
                        const adoption = adoptionFromContribution(c)
                        const gap = adoption - (c.aiHoursScope / Math.max(1, c.hoursNeeded)) * 100
                        const expanded = expandedProjectId === p.id
                        const timeProgressValue = projectTimeProgressPercent(p)
                        const timeProgressLabel = p.status === "complete" ? "Complete" : percent(timeProgressValue)
                        const aiScopePct = progressPct(c.aiHoursDone, c.aiHoursScope)
                        const manualScopePct = progressPct(c.manualHoursDone, c.manualHoursScope)
                        return (
                          <li key={p.id} className="group" ref={(el) => { expandedRowRefs.current[p.id] = el }}>
                            <button
                              type="button"
                              onClick={() => setExpandedProjectId((prev) => (prev === p.id ? null : p.id))}
                              className={cn(
                                "w-full grid grid-cols-[minmax(0,1fr)_3.25rem_3.25rem_3.75rem_auto] gap-x-2 items-center py-2.5 px-1 text-sm text-left transition-colors",
                                "hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-0 focus-visible:border-transparent",
                                expanded && "bg-secondary/40",
                              )}
                            >
                              <span className="min-w-0 flex items-center gap-2">
                                <span className="text-foreground truncate font-medium">{p.name}</span>
                              </span>
                              <span className="text-right tabular-nums text-muted-foreground">
                                {timeProgressLabel}
                              </span>
                              <span className="text-right tabular-nums text-foreground">{percent(adoption)}</span>
                              <span className={cn("text-right tabular-nums text-xs font-medium", gap >= 0 ? "text-primary" : "text-destructive")}>{gap >= 0 ? "+" : ""}{Math.round(gap)}%</span>
                              <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform justify-self-end", expanded && "rotate-180")} />
                            </button>
                            {expanded && (
                              <div ref={(el) => { expandedContentRefs.current[p.id] = el }} className="px-2 pb-3 pt-0 text-xs text-muted-foreground border-t border-border/40 bg-secondary/20 rounded-b-md -mt-px">
                                <div className="pt-3 space-y-3">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-semibold uppercase tracking-wide text-foreground/80">Project details</span>
                                    <span className="text-[10px] uppercase tracking-wide border border-border rounded px-2 py-0.5 text-muted-foreground">{p.status === "active" ? "in progress" : "complete"}</span>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {p.engineerIds.map((id) => {
                                      const m = teamData.find((tm) => tm.id === id)
                                      if (!m) return null
                                      return (
                                        <button key={id} type="button" onClick={() => focusProject(p.id, id)} className={cn("h-7 px-2 rounded-md text-xs font-medium outline-none focus:outline-none focus-visible:outline-none ring-0 focus:ring-0 focus-visible:ring-0 focus-visible:border-transparent", id === selectedMember.id ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary/60")} title={`Switch to ${m.name}`}>
                                          {engineerInitials(m.name)}
                                        </button>
                                      )
                                    })}
                                  </div>
                                  <p className="text-sm text-foreground leading-snug">{p.description}</p>
                                  <p className="text-sm text-foreground leading-snug">{p.goalSummary}</p>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-0.5">Started</p>
                                      <p className="text-sm text-foreground tabular-nums">{p.startedOn}</p>
                                    </div>
                                    <div className="space-y-1 text-right">
                                      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-0.5">{p.status === "complete" ? "Completed" : "Target"}</p>
                                      <p className="text-sm text-foreground tabular-nums">{p.status === "complete" ? p.completedOn : p.targetEndOn}</p>
                                    </div>
                                  </div>
                                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                                    <div
                                      className="h-full bg-foreground/60 rounded-full"
                                      style={{
                                        width: `${Math.max(6, Math.min(100, p.status === "complete" ? 100 : timeProgressValue))}%`,
                                      }}
                                    />
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="rounded-md border border-border/80 bg-background/60 p-3">
                                      <p className="text-[10px] font-semibold uppercase tracking-wide text-foreground/80 mb-1">Scope fulfillment</p>
                                      <p className="text-sm text-muted-foreground mb-2">Hours needed: <span className="text-foreground font-medium">{c.hoursNeeded}h</span></p>
                                      <div className="space-y-2">
                                        <div className="space-y-1">
                                          <div className="flex items-center justify-between gap-2">
                                            <p className="text-sm text-foreground inline-flex items-center gap-1"><Bot className="h-3 w-3" />AI</p>
                                            <span className="text-sm text-foreground tabular-nums">{c.aiHoursDone}/{c.aiHoursScope} hours</span>
                                          </div>
                                          <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                                            <div
                                              className={cn("h-full rounded-full", fulfillmentFillClass(aiScopePct, p, timeProgressValue))}
                                              style={{ width: `${aiScopePct}%` }}
                                            />
                                          </div>
                                        </div>
                                        <div className="space-y-1">
                                          <div className="flex items-center justify-between gap-2">
                                            <p className="text-sm text-foreground inline-flex items-center gap-1"><Wrench className="h-3 w-3" />Manual</p>
                                            <span className="text-sm text-foreground tabular-nums">{c.manualHoursDone}/{c.manualHoursScope} hours</span>
                                          </div>
                                          <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                                            <div
                                              className={cn("h-full rounded-full", fulfillmentFillClass(manualScopePct, p, timeProgressValue))}
                                              style={{ width: `${manualScopePct}%` }}
                                            />
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                    <div className="rounded-md border border-border/80 bg-background/60 p-3">
                                      <p className="text-[10px] font-semibold uppercase tracking-wide text-foreground/80 mb-1 inline-flex items-center gap-1">
                                        Impact model
                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <Info className="h-3 w-3 cursor-help" />
                                          </TooltipTrigger>
                                          <TooltipContent side="top" className="max-w-[280px] text-xs leading-relaxed">
                                            {IMPACT_INFO}
                                          </TooltipContent>
                                        </Tooltip>
                                      </p>
                                      <button type="button" className="block w-full text-left text-sm text-foreground leading-snug rounded-sm hover:bg-secondary/60 transition-colors">
                                        Modeled saved: {c.modeledTimeSavedHours.toFixed(1)}h
                                      </button>
                                      <button type="button" className="block w-full text-left text-sm text-foreground leading-snug rounded-sm hover:bg-secondary/60 transition-colors">
                                        Measured saved: {c.measuredTimeSavedHours ? `${c.measuredTimeSavedHours.toFixed(1)}h` : "Not instrumented yet"}
                                      </button>
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="rounded-md border border-border/80 bg-background/60 p-3">
                                      <p className="text-[10px] font-semibold uppercase tracking-wide text-foreground/80 mb-1">AI fulfillment details</p>
                                      <p className="text-sm text-foreground leading-snug">{c.aiWorkSummary}</p>
                                      <div className="mt-2 space-y-1 text-xs">
                                        <button type="button" className="block w-full text-left text-muted-foreground hover:text-foreground transition-colors">AI commits: {c.aiCommits}</button>
                                        <button type="button" className="block w-full text-left text-muted-foreground hover:text-foreground transition-colors">Lines touched: {c.linesTouchedAI}</button>
                                        <button type="button" className="block w-full text-left text-muted-foreground hover:text-foreground transition-colors">Commits tagged: {c.commitsTaggedAI}</button>
                                        <button type="button" className="block w-full text-left text-muted-foreground hover:text-foreground transition-colors">Tool usage: {c.toolUsageEvents}</button>
                                        <button type="button" className="block w-full text-left text-muted-foreground hover:text-foreground transition-colors">PRs with copilot: {c.prsWithCopilot}</button>
                                      </div>
                                    </div>
                                    <div className="rounded-md border border-border/80 bg-background/60 p-3">
                                      <p className="text-[10px] font-semibold uppercase tracking-wide text-foreground/80 mb-1">Manual fulfillment details</p>
                                      <p className="text-sm text-foreground leading-snug">{c.manualWorkSummary}</p>
                                      <button type="button" className="mt-2 w-full text-left text-xs text-muted-foreground hover:text-foreground transition-colors">
                                        <p>Manual commits: {c.manualCommits}</p>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </li>
                        )
                      })
                    )}
                  </ul>
                </ScrollArea>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}
