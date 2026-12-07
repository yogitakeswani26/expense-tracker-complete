import { describe, expect, it } from 'vitest'
import {
  getHealthRecommendations,
  getHealthScoreStatus,
  getWeakestHealthMetric,
} from './healthScoreInsights'

describe('health score insights', () => {
  it('uses a cautious label for a middling score', () => {
    expect(getHealthScoreStatus(63).label).toBe('Fair')
  })

  it('prioritizes low saving and budget scores with relevant next steps', () => {
    const score = {
      score: 63,
      savingRate: 2,
      budgetDiscipline: 53,
      spendingBehaviour: 95,
      debtStatus: 100,
    }

    expect(getWeakestHealthMetric(score)).toEqual({ label: 'Saving rate', value: 2 })
    expect(getHealthRecommendations(score).map(({ id }) => id)).toEqual([
      'saving-rate',
      'budget-discipline',
    ])
  })
})
