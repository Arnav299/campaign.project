import { OverviewCharts } from "@/components/overview-charts"
import { RecentCampaigns } from "@/components/recent-campaigns"
import { PerformanceMetrics } from "@/components/performance-metrics"

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your campaigns and cohort performance</p>
      </div>

      <PerformanceMetrics />
      <OverviewCharts />
      <RecentCampaigns />
    </div>
  )
}
