import { RecentCampaignsView } from "@/components/recent-campaigns-view"

export default function RecentCampaignsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Recent Campaigns</h1>
        <p className="text-muted-foreground">View and manage your recent campaign activities</p>
      </div>
      <RecentCampaignsView />
    </div>
  )
}
