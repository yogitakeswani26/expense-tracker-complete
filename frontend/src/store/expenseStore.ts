import { create } from 'zustand'
import type { Expense } from '../types'

interface ExpenseState {
  expenses: Expense[]
  setExpenses: (expenses: Expense[]) => void
  addExpense: (expense: Expense) => void
  removeExpense: (id: string) => void
  updateExpense: (id: string, expense: Partial<Expense>) => void
}

export const useExpenseStore = create<ExpenseState>((set) => ({
  expenses: [],

  setExpenses: (expenses) => set({ expenses }),

  addExpense: (expense) => set((state) => ({
    expenses: [...state.expenses, expense],
  })),

  removeExpense: (id) => set((state) => ({
    expenses: state.expenses.filter((e) => e.id !== id),
  })),

  updateExpense: (id, expense) => set((state) => ({
    expenses: state.expenses.map((e) => (e.id === id ? { ...e, ...expense } : e)),
  })),
}))
