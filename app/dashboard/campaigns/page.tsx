import { CampaignManager } from "@/components/campaign-manager"

export default function CampaignsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Campaign Management</h1>
        <p className="text-muted-foreground">Create, manage, and optimize your marketing campaigns</p>
      </div>
      <CampaignManager />
    </div>
  )
}
