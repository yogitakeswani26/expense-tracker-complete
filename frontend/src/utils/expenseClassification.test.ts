import { describe, expect, it } from 'vitest'
import { classifyExpenseCategory } from './expenseClassification'

describe('expense classification', () => {
  it('classifies known needs and wants while leaving unknown categories unclassified', () => {
    expect(classifyExpenseCategory('housing')).toBe('need')
    expect(classifyExpenseCategory('shopping')).toBe('want')
    expect(classifyExpenseCategory('other')).toBe('unclassified')
    expect(classifyExpenseCategory('custom-category')).toBe('unclassified')
  })
})
