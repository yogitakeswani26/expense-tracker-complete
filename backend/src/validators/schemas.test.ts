import { describe, expect, it } from '@jest/globals'
import { CreateUdhaarSchema, SettleUdhaarSchema } from './schemas'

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
