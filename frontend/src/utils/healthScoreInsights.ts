export interface HealthScoreMetrics {
  score: number
  savingRate: number
  budgetDiscipline: number
  spendingBehaviour: number
  debtStatus: number
}

export interface HealthScoreHistoryPoint {
  date: string
  month?: string
  score: number
}

export interface HealthRecommendation {
  id: string
  title: string
  detail: string
  action: string
  path: string
  score: number
}

export function getHealthScoreStatus(score: number) {
  if (score >= 85) return { label: 'Excellent', color: '#4ade80', emoji: '✨' }
  if (score >= 70) return { label: 'Strong', color: '#4ade80', emoji: '👍' }
  if (score >= 50) return { label: 'Fair', color: '#fbbf24', emoji: '🧭' }
  return { label: 'Needs attention', color: '#f87171', emoji: '💪' }
}

export function getWeakestHealthMetric(score: HealthScoreMetrics) {
  return [
    { label: 'Saving rate', value: score.savingRate },
    { label: 'Budget discipline', value: score.budgetDiscipline },
    { label: 'Category variety', value: score.spendingBehaviour },
    { label: 'Debt status', value: score.debtStatus },
  ].reduce((weakest, metric) => metric.value < weakest.value ? metric : weakest)
}

export function getHealthRecommendations(score: HealthScoreMetrics): HealthRecommendation[] {
  const recommendations: HealthRecommendation[] = []

  if (score.savingRate < 20) {
    const targetRate = Math.min(100, Math.ceil(score.savingRate) + 1)
    recommendations.push({
      id: 'saving-rate',
      title: 'Build your savings gradually',
      detail: `Your recorded saving rate is ${Math.round(score.savingRate)}%. If it fits your budget, try aiming for ${targetRate}% next month and review flexible spending before cutting essentials.`,
      action: 'Review spending suggestions',
      path: '/needs-vs-wants',
      score: score.savingRate,
    })
  }

  if (score.budgetDiscipline < 70) {
    recommendations.push({
      id: 'budget-discipline',
      title: 'Make budgets easier to follow',
      detail: 'Compare your budget limits with recent spending, adjust unrealistic caps, and check progress once a week.',
      action: 'Review budgets',
      path: '/budgets',
      score: score.budgetDiscipline,
    })
  }

  if (score.debtStatus < 70) {
    recommendations.push({
      id: 'debt-status',
      title: 'Plan tracked debt payments',
      detail: 'Review the balances you have recorded and choose a manageable repayment amount that still leaves room for essentials.',
      action: 'Review debt tracker',
      path: '/udhaar-tracker',
      score: score.debtStatus,
    })
  }

  return recommendations.sort((a, b) => a.score - b.score).slice(0, 3)
}
