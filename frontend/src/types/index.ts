export interface User {
  id: string
  email: string
  name: string
  avatar?: string
}

export interface Expense {
  id: string
  amount: number
  category: string
  description: string
  date: string
  userId: string
  familyId: string
}

export interface Family {
  id: string
  name: string
  owner: string
  members: string[]
  budget?: number
  currency: string
}

export interface Budget {
  id: string
  familyId: string
  category: string
  limit: number
  spent: number
}

export interface Settlement {
  id: string
  from: string
  to: string
  amount: number
  status: 'pending' | 'settled'
}
