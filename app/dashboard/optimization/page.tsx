import { AIOptimization } from "@/components/ai-optimization"

export default function OptimizationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Optimization</h1>
        <p className="text-muted-foreground">Multi-armed bandit and A/B testing optimization</p>
      </div>
      <AIOptimization />
    </div>
  )
}
