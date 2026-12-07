import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { subscriptionsAPI, type Subscription, type SubscriptionFrequency } from '../api/subscriptions'
import { useAuthStore } from '../store/authStore'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { getMonthlyEquivalent, getNextBillingSubscription } from '../utils/subscriptionMetrics'

const CATEGORY_ICONS: Record<string, string> = {
  entertainment: '🎬',
  productivity: '💼',
  health: '🏥',
  education: '📚',
  music: '🎵',
  storage: '☁️',
  gaming: '🎮',
  other: '📦',
}

const CATEGORY_COLORS: Record<string, { text: string; chart: string }> = {
  entertainment: { text: 'text-purple-400', chart: '#a855f7' },
  productivity: { text: 'text-blue-400', chart: '#3b82f6' },
  health: { text: 'text-red-400', chart: '#ef4444' },
  education: { text: 'text-yellow-400', chart: '#eab308' },
  music: { text: 'text-pink-400', chart: '#ec4899' },
  storage: { text: 'text-cyan-400', chart: '#06b6d4' },
  gaming: { text: 'text-green-400', chart: '#22c55e' },
  other: { text: 'text-gray-400', chart: '#6b7280' },
}

const createEmptyForm = () => ({
  name: '',
  amount: '',
  category: 'entertainment',
  frequency: 'monthly' as SubscriptionFrequency,
  nextBillingDate: getDateInputValue(new Date()),
})

function getDateInputValue(date: Date) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return localDate.toISOString().slice(0, 10)
}

function getSafeDateInputValue(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? getDateInputValue(new Date()) : getDateInputValue(date)
}

function formatCurrency(value: number) {
  return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
}

function formatBillingDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function SubscriptionsPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [monthly, setMonthly] = useState(0)
  const [yearly, setYearly] = useState(0)
  const [form, setForm] = useState(createEmptyForm)
  const [formError, setFormError] = useState('')
  const [pageError, setPageError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const loadSubscriptions = useCallback(async () => {
    try {
      setLoading(true)
      const res = await subscriptionsAPI.getAll()
      setSubscriptions(res.subscriptions)
      setMonthly(res.monthlyCost)
      setYearly(res.yearlyCost)
      setPageError('')
    } catch (error) {
      console.error('Failed to load subscriptions:', error)
      setPageError('We couldn’t load your subscriptions. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    void loadSubscriptions()
  }, [isAuthenticated, loadSubscriptions, navigate])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormError('')

    const amount = Number(form.amount)
    if (!form.name.trim()) {
      setFormError('Enter the name of the service.')
      return
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError('Enter an amount greater than ₹0.')
      return
    }

    const billingDate = new Date(`${form.nextBillingDate}T12:00:00`)
    if (!form.nextBillingDate || Number.isNaN(billingDate.getTime())) {
      setFormError('Choose a valid next billing date.')
      return
    }

    try {
      setIsSaving(true)
      const subscriptionData = {
        name: form.name.trim(),
        amount,
        category: form.category,
        frequency: form.frequency,
        nextBillingDate: billingDate.toISOString(),
      }

      if (editingId) {
        await subscriptionsAPI.update(editingId, subscriptionData)
      } else {
        await subscriptionsAPI.create(subscriptionData)
      }

      setForm(createEmptyForm())
      setEditingId(null)
      setShowForm(false)
      setFormError('')
      await loadSubscriptions()
    } catch (error) {
      console.error('Failed to save subscription:', error)
      setFormError(error instanceof Error ? error.message : 'Couldn’t save this subscription. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Cancel this subscription? It will be removed from your active list.')) return

    try {
      setDeletingId(id)
      setPageError('')
      await subscriptionsAPI.cancel(id)
      await loadSubscriptions()
    } catch (error) {
      console.error('Failed to cancel subscription:', error)
      setPageError('Couldn’t cancel this subscription. Please try again.')
    } finally {
      setDeletingId(null)
    }
  }

  const handleEdit = (sub: Subscription) => {
    setForm({
      name: sub.name,
      amount: sub.amount.toString(),
      category: sub.category,
      frequency: sub.frequency,
      nextBillingDate: getSafeDateInputValue(sub.nextBillingDate),
    })
    setFormError('')
    setEditingId(sub._id)
    setShowForm(true)
  }

  const handleCancel = () => {
    setForm(createEmptyForm())
    setEditingId(null)
    setShowForm(false)
    setFormError('')
  }

  const categories = Object.keys(CATEGORY_ICONS)

  const totalSubscriptions = subscriptions.length
  const nextBilling = getNextBillingSubscription(subscriptions)

  const categoryData = useMemo(() => {
    const monthlyByCategory = subscriptions.reduce<Record<string, number>>((totals, sub) => {
      totals[sub.category] = (totals[sub.category] || 0) + getMonthlyEquivalent(sub)
      return totals
    }, {})

    return Object.entries(monthlyByCategory).map(([category, amount]) => ({
      name: category.charAt(0).toUpperCase() + category.slice(1),
      value: amount,
      color: CATEGORY_COLORS[category]?.chart || '#6b7280',
    }))
  }, [subscriptions])

  const summaryCards = [
    {
      icon: '📅',
      label: 'Monthly cost',
      value: loading || pageError ? '—' : formatCurrency(monthly),
      detail: 'Normalized across billing cycles',
      style: 'border-purple-400/20 from-purple-500/15 to-slate-900/70',
    },
    {
      icon: '📊',
      label: 'Yearly cost',
      value: loading || pageError ? '—' : formatCurrency(yearly),
      detail: 'Projected annual spend',
      style: 'border-cyan-400/20 from-cyan-500/15 to-slate-900/70',
    },
    {
      icon: '📦',
      label: 'Active subscriptions',
      value: loading || pageError ? '—' : totalSubscriptions.toString(),
      detail: 'Currently being tracked',
      style: 'border-blue-400/20 from-blue-500/15 to-slate-900/70',
    },
    {
      icon: '🗓️',
      label: 'Next billing',
      value: loading || pageError ? '—' : nextBilling ? formatBillingDate(nextBilling.nextBillingDate) : 'None scheduled',
      detail: loading || pageError ? '' : nextBilling?.name || 'Add a subscription to see renewals',
      style: 'border-emerald-400/20 from-emerald-500/15 to-slate-900/70',
    },
  ]

  return (
    <div className="flex min-h-screen bg-[#0a0e27] md:h-screen md:overflow-hidden">
      <Sidebar />
      <div className="min-w-0 flex-1 md:ml-[220px] md:overflow-y-auto">
        <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-900/95 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-purple-300">Recurring payments</p>
              <h1 className="text-2xl font-black text-white sm:text-3xl">Manage subscriptions</h1>
              <p className="mt-1 text-sm text-slate-400">Know what renews next and how much it costs.</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
            >
              ← Back to dashboard
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] space-y-6 px-4 pb-10 pt-6 sm:px-6 lg:px-8">
          {pageError && (
            <div role="alert" className="flex flex-col gap-3 rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-100 sm:flex-row sm:items-center sm:justify-between">
              <p>{pageError}</p>
              <button
                type="button"
                onClick={() => void loadSubscriptions()}
                className="min-h-10 rounded-lg border border-red-300/30 px-4 font-semibold text-white transition-colors hover:bg-red-400/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300"
              >
                Try again
              </button>
            </div>
          )}

          <section aria-label="Subscription overview" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {summaryCards.map((card) => (
              <article
                key={card.label}
                className={`min-w-0 rounded-2xl border bg-gradient-to-br p-5 shadow-lg shadow-black/10 ${card.style}`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-300">{card.label}</p>
                  <span aria-hidden="true" className="text-2xl">{card.icon}</span>
                </div>
                <p className="break-words text-2xl font-bold text-white sm:text-3xl">{card.value}</p>
                <p className="mt-2 truncate text-xs text-slate-400">{card.detail || ' '}</p>
              </article>
            ))}
          </section>

          <section aria-label="Manage subscriptions" className="space-y-4">
            <button
              type="button"
              onClick={() => {
                if (showForm) handleCancel()
                else setShowForm(true)
              }}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 px-5 py-3 font-bold text-white shadow-lg shadow-purple-900/30 transition hover:from-purple-500 hover:to-violet-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300"
            >
              {showForm ? '✕ Close form' : '＋ Add subscription'}
            </button>

            {showForm && (
              <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 shadow-xl shadow-black/10 sm:p-6">
                <div className="mb-5">
                  <h2 className="text-xl font-bold text-white">
                    {editingId ? 'Edit subscription' : 'Add a subscription'}
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">Enter the billing amount and your next renewal date.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label htmlFor="subscription-name" className="block text-sm font-medium text-slate-200">Service name</label>
                      <input
                        id="subscription-name"
                        type="text"
                        maxLength={100}
                        placeholder="e.g. Netflix, Spotify, Adobe"
                        value={form.name}
                        onChange={(event) => setForm({ ...form, name: event.target.value })}
                        className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-white placeholder:text-slate-500 focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-400/20"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="subscription-amount" className="block text-sm font-medium text-slate-200">Amount per billing period</label>
                      <div className="relative">
                        <span aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">₹</span>
                        <input
                          id="subscription-amount"
                          type="number"
                          min="0.01"
                          step="0.01"
                          inputMode="decimal"
                          placeholder="0.00"
                          value={form.amount}
                          onChange={(event) => setForm({ ...form, amount: event.target.value })}
                          className="w-full rounded-xl border border-white/10 bg-slate-800 py-3 pl-9 pr-4 text-white placeholder:text-slate-500 focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-400/20"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="subscription-category" className="block text-sm font-medium text-slate-200">Category</label>
                      <select
                        id="subscription-category"
                        value={form.category}
                        onChange={(event) => setForm({ ...form, category: event.target.value })}
                        className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-white focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-400/20"
                      >
                        {categories.map((category) => (
                          <option key={category} value={category}>
                            {CATEGORY_ICONS[category]} {category.charAt(0).toUpperCase() + category.slice(1)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="subscription-frequency" className="block text-sm font-medium text-slate-200">Billing frequency</label>
                      <select
                        id="subscription-frequency"
                        value={form.frequency}
                        onChange={(event) => setForm({ ...form, frequency: event.target.value as SubscriptionFrequency })}
                        className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-white focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-400/20"
                      >
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                        <option value="yearly">Yearly</option>
                      </select>
                    </div>

                    <div className="space-y-2 sm:col-span-2">
                      <label htmlFor="subscription-next-billing" className="block text-sm font-medium text-slate-200">Next billing date</label>
                      <input
                        id="subscription-next-billing"
                        type="date"
                        value={form.nextBillingDate}
                        onChange={(event) => setForm({ ...form, nextBillingDate: event.target.value })}
                        className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-white focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-400/20 sm:max-w-sm"
                        required
                      />
                    </div>
                  </div>

                  {formError && (
                    <p role="alert" className="rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                      {formError}
                    </p>
                  )}

                  <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={isSaving}
                      className="min-h-11 rounded-xl border border-white/15 bg-slate-800 px-5 py-2.5 font-semibold text-slate-200 transition-colors hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-300 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="min-h-11 rounded-xl border border-purple-300/20 bg-gradient-to-r from-purple-600 to-violet-600 px-5 py-2.5 font-bold text-white shadow-lg shadow-purple-900/30 transition hover:from-purple-500 hover:to-violet-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSaving ? 'Saving…' : editingId ? 'Save changes' : 'Add subscription'}
                    </button>
                  </div>
                </form>
              </section>
            )}
          </section>

          <section aria-labelledby="subscription-list-title" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 id="subscription-list-title" className="text-xl font-bold text-white sm:text-2xl">Your subscriptions</h2>
                <p className="mt-1 text-sm text-slate-400">Manage services and review upcoming charges.</p>
              </div>
              {!loading && !pageError && subscriptions.length > 0 && (
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
                  {totalSubscriptions} active
                </span>
              )}
            </div>

            {loading ? (
              <div role="status" className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-white/10 bg-slate-900/50 p-8 text-center">
                <div className="mb-3 h-9 w-9 animate-spin rounded-full border-4 border-purple-400/20 border-t-purple-400" />
                <p className="text-sm text-slate-400">Loading your subscriptions…</p>
              </div>
            ) : !pageError && subscriptions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/40 px-5 py-10 text-center sm:px-8">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/10 text-3xl">🔁</div>
                <h3 className="text-lg font-bold text-white">Nothing renewing yet</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                  Add services like streaming, music, or storage to see your recurring costs and renewal dates in one place.
                </p>
                {!showForm && (
                  <button
                    type="button"
                    onClick={() => setShowForm(true)}
                    className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl border border-purple-300/20 bg-purple-600 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300"
                  >
                    Add your first subscription
                  </button>
                )}
              </div>
            ) : !pageError && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
                {subscriptions.map((sub) => {
                  const colors = CATEGORY_COLORS[sub.category] || CATEGORY_COLORS.other
                  const icon = CATEGORY_ICONS[sub.category] || CATEGORY_ICONS.other

                  return (
                    <article
                      key={sub._id}
                      className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800/70 to-slate-900/70 p-5 shadow-lg shadow-black/10 transition-colors hover:border-white/20"
                    >
                      <div className="mb-5 flex items-start gap-3">
                        <div aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/5 text-2xl">{icon}</div>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-bold text-white">{sub.name}</h3>
                          <p className="mt-1 text-xs capitalize text-slate-400">{sub.category} · {sub.frequency}</p>
                        </div>
                      </div>

                      <div className="border-b border-white/10 pb-4">
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Billing amount</p>
                        <p className={`mt-1 text-2xl font-bold ${colors.text}`}>{formatCurrency(sub.amount)}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          {formatCurrency(getMonthlyEquivalent(sub))} equivalent per month
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 py-4">
                        <div>
                          <p className="text-xs text-slate-400">Next billing</p>
                          <p className="mt-1 text-sm font-semibold text-slate-100">{formatBillingDate(sub.nextBillingDate)}</p>
                        </div>
                        <span className="rounded-full bg-white/5 px-3 py-1 text-xs capitalize text-slate-300">
                          {sub.frequency === 'yearly' ? 'Annual' : sub.frequency}
                        </span>
                      </div>

                      <div className="flex gap-2 border-t border-white/10 pt-4">
                        <button
                          type="button"
                          onClick={() => handleEdit(sub)}
                          aria-label={`Edit ${sub.name}`}
                          className="min-h-10 flex-1 rounded-lg border border-blue-300/20 bg-blue-500/10 px-3 py-2 text-sm font-semibold text-blue-200 transition-colors hover:bg-blue-500/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
                        >
                          ✏️ Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(sub._id)}
                          disabled={deletingId === sub._id}
                          aria-label={`Cancel ${sub.name}`}
                          className="min-h-10 flex-1 rounded-lg border border-red-300/20 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-200 transition-colors hover:bg-red-500/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {deletingId === sub._id ? 'Cancelling…' : 'Cancel'}
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          {!loading && !pageError && categoryData.length > 0 && (
            <section aria-labelledby="subscription-breakdown-title" className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 sm:p-6">
              <div>
                <h2 id="subscription-breakdown-title" className="text-lg font-bold text-white">Monthly cost by category</h2>
                <p className="mt-1 text-sm text-slate-400">Weekly and yearly plans are converted to monthly equivalents.</p>
              </div>
              <div className="mt-4 grid grid-cols-1 items-center gap-4 md:grid-cols-[minmax(0,1fr)_minmax(220px,0.7fr)]">
                <div className="h-64 min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={62}
                        outerRadius={96}
                        paddingAngle={3}
                        dataKey="value"
                        nameKey="name"
                        aria-label="Subscription costs by category"
                      >
                        {categoryData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          border: '1px solid rgba(255,255,255,0.12)',
                          borderRadius: '12px',
                          color: '#f8fafc',
                        }}
                        formatter={(value) => formatCurrency(Number(value))}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-1">
                  {categoryData.map((category) => (
                    <li key={category.name} className="flex items-center justify-between gap-3 rounded-lg bg-white/[0.03] px-3 py-2.5">
                      <span className="flex min-w-0 items-center gap-2 text-sm text-slate-300">
                        <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: category.color }} />
                        <span className="truncate">{category.name}</span>
                      </span>
                      <span className="shrink-0 text-sm font-semibold text-white">{formatCurrency(category.value)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}
