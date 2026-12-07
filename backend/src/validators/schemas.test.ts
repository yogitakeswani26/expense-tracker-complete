import { describe, expect, it } from '@jest/globals'
import { CreateExpenseSchema, CreateUdhaarSchema, SettleUdhaarSchema } from './schemas'

describe('Expense request schemas', () => {
  it('accepts a category/subcategory expense with no family ID', () => {
    expect(CreateExpenseSchema.parse({
      description: 'beauty',
      amount: 8000,
      category: 'personal',
      main_category: 'Personal Care',
      sub_category: 'Hair Salon & Cuts',
      date: '2026-12-07T00:00:00.000Z',
    })).toMatchObject({
      description: 'beauty',
      amount: 8000,
      main_category: 'Personal Care',
      sub_category: 'Hair Salon & Cuts',
    })
  })

  it('rejects a null family ID instead of treating it as absent', () => {
    expect(CreateExpenseSchema.safeParse({
      description: 'beauty',
      amount: 8000,
      category: 'personal',
      main_category: 'Personal Care',
      sub_category: 'Hair Salon & Cuts',
      familyId: null,
    }).success).toBe(false)
  })
})

describe('Udhaar request schemas', () => {
  it('accepts and trims a free-text counterparty name', () => {
    expect(CreateUdhaarSchema.parse({
      type: 'owe',
      personName: '  Asha  ',
      amount: 250,
      description: 'Dinner',
    })).toEqual({
      type: 'owe',
      personName: 'Asha',
      amount: 250,
      description: 'Dinner',
    })
  })

  it('rejects invalid directions, blank names, and non-positive amounts', () => {
    expect(CreateUdhaarSchema.safeParse({
      type: 'borrowed',
      personName: ' ',
      amount: 0,
      description: 'Dinner',
    }).success).toBe(false)
  })

  it('allows settlement without a payment method and rejects unsupported methods', () => {
    expect(SettleUdhaarSchema.parse({})).toEqual({})
    expect(SettleUdhaarSchema.safeParse({ method: 'settled' }).success).toBe(false)
  })
})
