import { CohortBuilder } from "@/components/cohort-builder"

export default function CohortsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Cohort Builder</h1>
        <p className="text-muted-foreground">Build and manage audience cohorts with advanced filtering</p>
      </div>
      <CohortBuilder />
    </div>
  )
}
