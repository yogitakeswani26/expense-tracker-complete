import { describe, expect, it } from '@jest/globals'
import { normalizeIncomeSource } from './income.service'

describe('normalizeIncomeSource', () => {
  it.each([
    ['salary', 'Salary'],
    ['freelance', 'Business'],
    ['investment', 'Investments'],
    ['bonus', 'Other'],
    ['unknown-source', 'Other'],
  ] as const)('maps %s into a supported income type', (source, expected) => {
    expect(normalizeIncomeSource(source)).toBe(expected)
  })
})
