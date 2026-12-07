export type ExpenseClassification = 'need' | 'want' | 'unclassified'

const needCategories = new Set([
  'food',
  'transport',
  'utilities',
  'housing',
  'health',
  'insurance',
  'education',
])

const wantCategories = new Set(['entertainment', 'shopping', 'personal', 'gifts'])

export function classifyExpenseCategory(categoryId: string): ExpenseClassification {
  const normalizedCategory = categoryId.trim().toLowerCase()
  if (needCategories.has(normalizedCategory)) return 'need'
  if (wantCategories.has(normalizedCategory)) return 'want'
  return 'unclassified'
}
