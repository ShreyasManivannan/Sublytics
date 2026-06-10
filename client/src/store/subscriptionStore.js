import { create } from 'zustand'
import api from '../api/axios'

const CURRENCY_RATES   = { USD: 1, INR: 83.5, EUR: 0.92, GBP: 0.79 }
const CURRENCY_SYMBOLS = { USD: '$', INR: '₹', EUR: '€', GBP: '£' }

const toMonthly = (s) => {
  const amt = s.split_count > 1 ? s.amount / s.split_count : s.amount
  const cyc = (s.cycle || s.billing_cycle || '').toLowerCase()
  if (cyc === 'yearly')  return amt / 12
  if (cyc === 'weekly')  return amt * 4.33
  return amt
}

const SAMPLE = [
  { id: 1,  name: 'Netflix',             amount: 649,   cycle: 'Monthly', category: 'Entertainment', renewalDate: '2026-06-15', autopay: true,  status: 'active',    currency: 'INR', payment_method: 'Visa ending 4832', split_count: 1, notes: '' },
  { id: 2,  name: 'Spotify',             amount: 119,   cycle: 'Monthly', category: 'Music',         renewalDate: '2026-06-08', autopay: true,  status: 'active',    currency: 'INR', payment_method: 'UPI payment',       split_count: 1, notes: '' },
  { id: 3,  name: 'GitHub',              amount: 4,     cycle: 'Monthly', category: 'Productivity',  renewalDate: '2026-06-22', autopay: false, status: 'active',    currency: 'USD', payment_method: 'Visa ending 4832',  split_count: 1, notes: '' },
  { id: 4,  name: 'Adobe Creative Cloud',amount: 59988, cycle: 'Yearly',  category: 'Productivity',  renewalDate: '2027-01-15', autopay: true,  status: 'active',    currency: 'INR', payment_method: 'Visa ending 4832',  split_count: 1, notes: '' },
  { id: 5,  name: 'Notion',              amount: 9600,  cycle: 'Yearly',  category: 'Productivity',  renewalDate: '2026-09-01', autopay: false, status: 'active',    currency: 'INR', payment_method: 'PayPal account',    split_count: 2, notes: 'Shared with team' },
  { id: 6,  name: 'iCloud',              amount: 75,    cycle: 'Monthly', category: 'Cloud Storage', renewalDate: '2026-06-05', autopay: true,  status: 'active',    currency: 'INR', payment_method: 'Apple Pay',         split_count: 1, notes: '' },
  { id: 7,  name: 'Figma',               amount: 15,    cycle: 'Monthly', category: 'Design',        renewalDate: '2026-07-01', autopay: true,  status: 'active',    currency: 'USD', payment_method: 'Visa ending 4832',  split_count: 1, notes: '' },
  { id: 8,  name: 'ChatGPT Plus',        amount: 20,    cycle: 'Monthly', category: 'Productivity',  renewalDate: '2026-06-18', autopay: true,  status: 'active',    currency: 'USD', payment_method: 'Visa ending 4832',  split_count: 1, notes: '' },
  { id: 9,  name: 'Amazon Prime',        amount: 1499,  cycle: 'Yearly',  category: 'Entertainment', renewalDate: '2026-11-20', autopay: false, status: 'active',    currency: 'INR', payment_method: 'UPI payment',       split_count: 1, notes: '' },
  { id: 10, name: 'Vercel Pro',          amount: 20,    cycle: 'Monthly', category: 'Productivity',  renewalDate: '2026-06-30', autopay: true,  status: 'active',    currency: 'USD', payment_method: 'Visa ending 4832',  split_count: 1, notes: '' },
  { id: 11, name: 'Canva Pro',           amount: 3999,  cycle: 'Yearly',  category: 'Design',        renewalDate: '2026-12-01', autopay: false, status: 'cancelled', currency: 'INR', payment_method: 'UPI payment',       split_count: 1, notes: '' },
  { id: 12, name: 'Discord Nitro',       amount: 179,   cycle: 'Monthly', category: 'Entertainment', renewalDate: '2026-05-01', autopay: false, status: 'expired',   currency: 'INR', payment_method: 'Mastercard ending 9110', split_count: 1, notes: '' },
]

const useSubscriptionStore = create((set, get) => ({
  subscriptions: SAMPLE,
  analytics: null,
  analyticsLoading: false,
  isLoading: false,
  error: null,
  currency: 'INR',
  monthlyBudget: 5000,
  filters: { search: '', category: 'all', cycle: 'all', status: 'all', sort: 'nearest_renewal' },
  notifications: [
    { id: 1, title: 'iCloud renews in 2 days', message: 'iCloud storage renews Jun 5 — ₹75/mo', time: 'Just now', read: false },
    { id: 2, title: 'Spotify renews soon',     message: 'Spotify Premium renews Jun 8 — ₹119/mo', time: '1h ago', read: false },
  ],

  // ── Currency
  setCurrency: (currency) => set({ currency }),
  setMonthlyBudget: (budget) => set({ monthlyBudget: budget }),

  formatAmount: (amount, subCurrency) => {
    const { currency } = get()
    const from = subCurrency || currency
    const rate = (CURRENCY_RATES[currency] || 1) / (CURRENCY_RATES[from] || 1)
    const converted = amount * rate
    const sym = CURRENCY_SYMBOLS[currency] || '$'
    return `${sym}${converted.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
  },

  formatCurrencyValue: (amount) => get().formatAmount(amount, 'USD'),
  formatLocalValue:    (amount, subCurrency) => get().formatAmount(amount, subCurrency),

  // ── Filters
  setFilters: (partial) => set((s) => ({ filters: { ...s.filters, ...partial } })),

  getFilteredSubscriptions: () => {
    const { subscriptions, filters } = get()
    const q = filters.search.toLowerCase()
    let result = subscriptions.filter((s) => {
      if (q && !s.name.toLowerCase().includes(q) && !s.category.toLowerCase().includes(q)) return false
      if (filters.category !== 'all' && s.category !== filters.category) return false
      if (filters.cycle !== 'all' && (s.cycle || '').toLowerCase() !== filters.cycle) return false
      if (filters.status !== 'all' && s.status !== filters.status) return false
      return true
    })
    const days = (d) => Math.ceil((new Date(d) - new Date()) / 86400000)
    if (filters.sort === 'nearest_renewal') result.sort((a, b) => days(a.renewalDate) - days(b.renewalDate))
    else if (filters.sort === 'highest_cost') result.sort((a, b) => toMonthly(b) - toMonthly(a))
    else if (filters.sort === 'inactive') result.sort((a) => (a.status !== 'active' ? -1 : 1))
    else if (filters.sort === 'autopay') result.sort((a) => (a.autopay ? -1 : 1))
    return result
  },

  // ── API: fetch subscriptions
  fetchSubscriptions: async () => {
    set({ isLoading: true })
    try {
      const { data } = await api.get('/subscriptions')
      if (data.subscriptions?.length) {
        const mapped = data.subscriptions.map((s) => ({
          ...s,
          name: s.service_name || s.name,
          cycle: s.billing_cycle || s.cycle,
          renewalDate: s.renewal_date || s.renewalDate,
          split_count: s.split_count || 1,
        }))
        set({ subscriptions: mapped, isLoading: false })
      } else {
        set({ isLoading: false })
      }
    } catch {
      set({ isLoading: false })
    }
  },

  // ── API: fetch analytics
  fetchAnalytics: async () => {
    set({ analyticsLoading: true })
    try {
      const [trends, categories, yearly] = await Promise.all([
        api.get('/analytics/trends'),
        api.get('/analytics/categories'),
        api.get('/analytics/yearly'),
      ])
      set({
        analytics: {
          trends: trends.data.trends || [],
          categories: categories.data.categoryBreakdown || [],
          yearly: yearly.data || {},
        },
        analyticsLoading: false,
      })
    } catch {
      set({ analyticsLoading: false })
    }
  },

  // ── CRUD
  addSubscription: async (sub) => {
    const optimistic = { id: Date.now(), status: 'active', split_count: 1, ...sub }
    set((s) => ({ subscriptions: [optimistic, ...s.subscriptions] }))
    try {
      const payload = {
        service_name:   sub.name,
        amount:         sub.amount,
        billing_cycle:  sub.cycle,
        category:       sub.category,
        renewal_date:   sub.renewalDate,
        autopay:        sub.autopay,
        notes:          sub.notes,
        currency:       sub.currency,
        payment_method: sub.payment_method,
        split_count:    sub.split_count || 1,
        status:         sub.status || 'active',
      }
      const { data } = await api.post('/subscriptions', payload)
      const saved = {
        ...data.subscription,
        name: data.subscription.service_name,
        cycle: data.subscription.billing_cycle,
        renewalDate: data.subscription.renewal_date,
      }
      set((s) => ({ subscriptions: s.subscriptions.map((x) => (x.id === optimistic.id ? saved : x)) }))
    } catch {}
  },

  updateSubscription: async (id, updates) => {
    set((s) => ({ subscriptions: s.subscriptions.map((x) => (x.id === id ? { ...x, ...updates } : x)) }))
    try {
      const sub = get().subscriptions.find((s) => s.id === id)
      if (!sub) return
      await api.put(`/subscriptions/${id}`, {
        service_name:   updates.name   || sub.name,
        amount:         updates.amount !== undefined ? updates.amount : sub.amount,
        billing_cycle:  updates.cycle  || sub.cycle,
        category:       updates.category || sub.category,
        renewal_date:   updates.renewalDate || sub.renewalDate,
        autopay:        updates.autopay !== undefined ? updates.autopay : sub.autopay,
        status:         updates.status || sub.status,
        notes:          updates.notes || sub.notes,
        currency:       updates.currency || sub.currency,
        payment_method: updates.payment_method || sub.payment_method,
        split_count:    updates.split_count || sub.split_count,
      })
    } catch {}
  },

  deleteSubscription: async (id) => {
    set((s) => ({ subscriptions: s.subscriptions.filter((x) => x.id !== id) }))
    try { await api.delete(`/subscriptions/${id}`) } catch {}
  },

  // ── Notifications
  markAllNotificationsRead: () =>
    set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
  clearNotification: (id) =>
    set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),
}))

export default useSubscriptionStore