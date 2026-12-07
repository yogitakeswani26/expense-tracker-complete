import { describe, expect, it } from 'vitest'
import { getMonthlyEquivalent, getNextBillingSubscription } from './subscriptionMetrics'

describe('subscription metrics', () => {
  it('normalizes weekly and yearly prices to monthly equivalents', () => {
    expect(getMonthlyEquivalent({ amount: 120, frequency: 'weekly' })).toBe(520)
    expect(getMonthlyEquivalent({ amount: 1200, frequency: 'yearly' })).toBe(100)
    expect(getMonthlyEquivalent({ amount: 450, frequency: 'monthly' })).toBe(450)
  })

  it('finds the earliest valid billing date and ignores invalid dates', () => {
    const subscriptions = [
      { name: 'Later', nextBillingDate: '2026-12-20T12:00:00.000Z' },
      { name: 'Invalid', nextBillingDate: 'not-a-date' },
      { name: 'Sooner', nextBillingDate: '2026-12-10T12:00:00.000Z' },
    ]

    expect(getNextBillingSubscription(subscriptions)?.name).toBe('Sooner')
    expect(getNextBillingSubscription([{ nextBillingDate: 'not-a-date' }])).toBeNull()
  })
})
