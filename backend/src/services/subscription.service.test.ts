import { describe, expect, it } from '@jest/globals'
import { SubscriptionService } from './subscription.service'

describe('SubscriptionService.getMonthlyEquivalent', () => {
  it('returns the monthly amount for monthly subscriptions', () => {
    expect(SubscriptionService.getMonthlyEquivalent(199, 'monthly').toNumber()).toBe(199)
  })

  it('normalizes weekly, yearly, and daily billing frequencies', () => {
    expect(SubscriptionService.getMonthlyEquivalent(120, 'weekly').toNumber()).toBeCloseTo(520)
    expect(SubscriptionService.getMonthlyEquivalent(1200, 'yearly').toNumber()).toBe(100)
    expect(SubscriptionService.getMonthlyEquivalent(12, 'daily').toNumber()).toBeCloseTo(365)
  })
})
