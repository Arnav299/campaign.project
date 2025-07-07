import { AnalyticsDashboard } from "@/components/analytics-dashboard"

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics & Performance</h1>
        <p className="text-muted-foreground">Detailed performance analytics and insights</p>
      </div>
      <AnalyticsDashboard />
    </div>
  )
}
