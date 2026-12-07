export function getPercentageChange(previousAmount: number, currentAmount: number): number | null {
  if (previousAmount === 0) return currentAmount === 0 ? 0 : null
  return ((currentAmount - previousAmount) / previousAmount) * 100
}
