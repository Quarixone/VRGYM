import { Member, Payment, DailyCollection, GymSettings, Duration, MemberStatus } from './types'
import { supabase } from './supabase'

const KEYS = {
  AUTH: 'vrgym_auth',
} as const

function getItem<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : defaultValue
  } catch {
    return defaultValue
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(value))
}

// ─── Members ─────────────────────────────────────────────────────────────────
export async function getMembers(): Promise<Member[]> {
  const { data, error } = await supabase.from('members').select('*').order('created_at', { ascending: false })
  if (error) {
    console.error('getMembers error:', error)
    return []
  }
  return data as Member[]
}

export async function saveMember(member: Member): Promise<void> {
  const { error } = await supabase.from('members').upsert(member)
  if (error) console.error('saveMember error:', error)
}

export async function deleteMember(id: string): Promise<void> {
  const { error } = await supabase.from('members').delete().eq('id', id)
  if (error) console.error('deleteMember error:', error)
}

export async function getMemberById(id: string): Promise<Member | undefined> {
  const { data, error } = await supabase.from('members').select('*').eq('id', id).single()
  if (error) return undefined
  return data as Member
}

// ─── Payments ─────────────────────────────────────────────────────────────────
export async function getPayments(): Promise<Payment[]> {
  const { data, error } = await supabase.from('payments').select('*').order('created_at', { ascending: false })
  if (error) {
    console.error('getPayments error:', error)
    return []
  }
  return data as Payment[]
}

export async function savePayment(payment: Payment): Promise<void> {
  const { error } = await supabase.from('payments').insert(payment)
  if (error) console.error('savePayment error:', error)
}

export async function getPaymentsByMember(memberId: string): Promise<Payment[]> {
  const { data, error } = await supabase.from('payments').select('*').eq('memberId', memberId).order('created_at', { ascending: false })
  if (error) return []
  return data as Payment[]
}

export async function getTodayPayments(): Promise<Payment[]> {
  const today = new Date().toISOString().split('T')[0]
  const { data, error } = await supabase.from('payments').select('*').like('date', `${today}%`).order('created_at', { ascending: false })
  if (error) return []
  return data as Payment[]
}

// ─── Daily Collections ────────────────────────────────────────────────────────
export async function getDailyCollections(): Promise<DailyCollection[]> {
  const { data, error } = await supabase.from('daily_collections').select('*').order('date', { ascending: false })
  if (error) return []
  return data as DailyCollection[]
}

export async function getTodayCollection(): Promise<DailyCollection> {
  const today = new Date().toISOString().split('T')[0]
  const { data, error } = await supabase.from('daily_collections').select('*').eq('date', today).single()
  if (error || !data) {
    return { date: today, total: 0, cash: 0 }
  }
  return data as DailyCollection
}

export async function saveDailyCollection(collection: DailyCollection): Promise<void> {
  const { error } = await supabase.from('daily_collections').upsert(collection)
  if (error) console.error('saveDailyCollection error:', error)
}

// ─── Settings ─────────────────────────────────────────────────────────────────
export async function getSettings(): Promise<GymSettings> {
  const { data, error } = await supabase.from('settings').select('*').eq('id', 1).single()
  if (error || !data) {
    return {
      gymName: 'VR GYM',
      adminName: 'Admin',
      adminPhone: '',
      defaultFee: 800,
      defaultDuration: 1,
    }
  }
  return data as GymSettings
}

export async function saveSettings(settings: GymSettings): Promise<void> {
  const { error } = await supabase.from('settings').upsert({ id: 1, ...settings })
  if (error) console.error('saveSettings error:', error)
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export function isAuthenticated(): boolean {
  return getItem<boolean>(KEYS.AUTH, false)
}

export function setAuthenticated(value: boolean): void {
  setItem(KEYS.AUTH, value)
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
export function generateId(): string {
  // Use crypto.randomUUID if available, else fallback
  if (typeof window !== 'undefined' && window.crypto && window.crypto.randomUUID) {
    return window.crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

export function calcExpiryDate(joiningDate: string, duration: Duration): string {
  const date = new Date(joiningDate)
  date.setMonth(date.getMonth() + duration)
  return date.toISOString().split('T')[0]
}

export function calcMemberStatus(expiryDate: string): MemberStatus {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const expiry = new Date(expiryDate)
  expiry.setHours(0, 0, 0, 0)
  const diff = Math.floor((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  if (diff < 0) return 'expired'
  if (diff <= 7) return 'due'
  return 'active'
}

export async function getWeeklyCollections(): Promise<DailyCollection[]> {
  const collections = await getDailyCollections()
  const now = new Date()
  const cutoff = new Date(now)
  cutoff.setDate(cutoff.getDate() - 7)
  return collections.filter(c => new Date(c.date) >= cutoff)
}

export async function getMonthlyCollections(): Promise<DailyCollection[]> {
  const collections = await getDailyCollections()
  const now = new Date()
  const month = now.getMonth()
  const year = now.getFullYear()
  return collections.filter(c => {
    const d = new Date(c.date)
    return d.getMonth() === month && d.getFullYear() === year
  })
}
