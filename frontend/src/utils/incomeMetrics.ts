import type { Income } from '../types'

export type RawIncomeRecord = Omit<Income, 'id'> & { id?: string }

export function normalizeIncomeRecord(record: RawIncomeRecord): Income {
  const id = record.id || record._id
  if (!id) throw new Error('Income response is missing its record ID')
  return { ...record, id }
}
