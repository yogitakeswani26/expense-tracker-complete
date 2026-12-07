import type { Subscription } from '../api/subscriptions'

export function getMonthlyEquivalent(subscription: Pick<Subscription, 'amount' | 'frequency'>) {
  switch (subscription.frequency) {
    case 'weekly':
      return subscription.amount * 52 / 12
    case 'yearly':
      return subscription.amount / 12
    default:
      return subscription.amount
  }
}

export function getNextBillingSubscription<T extends Pick<Subscription, 'nextBillingDate'>>(
  subscriptions: readonly T[],
): T | null {
  return subscriptions.reduce<T | null>((earliest, subscription) => {
    const date = Date.parse(subscription.nextBillingDate)
    if (!Number.isFinite(date)) return earliest

    if (!earliest || date < Date.parse(earliest.nextBillingDate)) return subscription
    return earliest
  }, null)
}
