'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  Users, UserCheck, UserX, AlertCircle,
  Pencil, ChevronRight, CalendarDays,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { TopBar } from '@/components/layout/TopBar'
import {
  getMembers, getTodayCollection, saveDailyCollection, isAuthenticated, getSettings,
} from '@/lib/store'
import { Member, DailyCollection } from '@/lib/types'
import { calcMemberStatus } from '@/lib/store'

function getGreeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Good Morning'
  if (h < 17) return 'Good Afternoon'
  return 'Good Evening'
}

export default function DashboardPage() {
  const router = useRouter()
  const [members, setMembers] = useState<Member[]>([])
  const [collection, setCollection] = useState<DailyCollection>({ date: '', total: 0, cash: 0 })
  const [editOpen, setEditOpen] = useState(false)
  const [draft, setDraft] = useState({ cash: '' })
  const [settings, setSettings] = useState({ gymName: 'VR GYM', adminName: 'Admin' })

  const loadData = useCallback(async () => {
    const fetchedMembers = await getMembers()
    const allMembers = fetchedMembers.map(m => ({ ...m, status: calcMemberStatus(m.expiryDate) }))
    setMembers(allMembers)
    
    const todayColl = await getTodayCollection()
    setCollection(todayColl)
    
    const s = await getSettings()
    setSettings({ gymName: s.gymName, adminName: s.adminName })
  }, [])

  useEffect(() => {
    if (!isAuthenticated()) { router.replace('/login'); return }
    loadData()
  }, [loadData, router])

  const totalMembers = members.length
  const activeMembers = members.filter(m => m.status === 'active').length
  const expiredMembers = members.filter(m => m.status === 'expired').length
  const dueMembers = members.filter(m => m.status === 'due').length
  const activePercent = totalMembers > 0 ? Math.round((activeMembers / totalMembers) * 100) : 0

  const openEdit = () => {
    setDraft({ cash: collection.cash ? String(collection.cash) : '' })
    setEditOpen(true)
  }

  const saveCollection = async () => {
    const cash = Number(draft.cash) || 0
    const updated: DailyCollection = { ...collection, cash, total: cash }
    await saveDailyCollection(updated)
    setCollection(updated)
    setEditOpen(false)
    toast.success('Collection updated!')
  }

  const today = new Date()
  const dateStr = today.toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  return (
    <div className="flex flex-col min-h-full bg-black">
      {/* Mobile top bar */}
      <TopBar
        title={settings.gymName}
        rightSlot={
          <button
            onClick={() => router.push('/profile')}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black text-sm font-bold"
            aria-label="Profile"
          >
            {settings.adminName.charAt(0).toUpperCase()}
          </button>
        }
      />

      {/* Desktop page header (visible only on lg+) */}
      <div className="hidden lg:flex items-center justify-between px-6 pt-8 pb-2">
        <div>
          <p className="text-white/40 text-xs uppercase tracking-widest mb-0.5">{dateStr}</p>
          <h1 className="text-white text-2xl font-bold">{getGreeting()}, {settings.adminName} 👋</h1>
        </div>
        <button
          onClick={() => router.push('/profile')}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black font-bold"
          aria-label="Profile"
        >
          {settings.adminName.charAt(0).toUpperCase()}
        </button>
      </div>

      <div className="flex-1 px-4 lg:px-6 py-4 lg:py-6 space-y-4 lg:space-y-6">

        {/* Mobile greeting */}
        <div className="lg:hidden">
          <p className="text-white/40 text-xs uppercase tracking-widest mb-0.5">{dateStr}</p>
          <h2 className="text-white text-xl font-bold">{getGreeting()}, {settings.adminName} 👋</h2>
        </div>

        {/* ── Today's Collection Hero Card ── */}
        <div
          className="relative overflow-hidden rounded-2xl bg-zinc-900 border border-white/10 p-5 lg:p-7 cursor-pointer active:scale-[0.98] transition-transform"
          onClick={openEdit}
        >
          <div className="flex items-start justify-between mb-2">
            <span className="text-white/50 text-xs font-semibold uppercase tracking-widest">
              Today&apos;s Collection
            </span>
            <div className="flex items-center gap-1 text-white/40 text-xs">
              <Pencil size={11} />
              <span>Edit</span>
            </div>
          </div>

          <div className="mt-1">
            <span className="text-white font-black tracking-tight leading-none text-5xl lg:text-7xl">
              {collection.total.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/60">
              <CalendarDays size={11} />
              Cash
            </span>
            <span className="text-white text-xs font-bold">
              {collection.cash.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* ── Stats Grid: 2-col on mobile, 4-col on lg ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
          <StatCard
            title="Total Members"
            value={totalMembers}
            icon={<Users size={16} className="lg:w-5 lg:h-5" />}
            onClick={() => router.push('/members')}
          />
          <StatCard
            title="Active"
            value={activeMembers}
            icon={<UserCheck size={16} className="lg:w-5 lg:h-5" />}
            onClick={() => router.push('/members')}
          />
          <StatCard
            title="Expired"
            value={expiredMembers}
            icon={<UserX size={16} className="lg:w-5 lg:h-5" />}
            onClick={() => router.push('/members/expired')}
          />
          <StatCard
            title="Due Soon"
            value={dueMembers}
            icon={<AlertCircle size={16} className="lg:w-5 lg:h-5" />}
            onClick={() => router.push('/members')}
          />
        </div>

        {/* ── Active Rate Bar ── */}
        {totalMembers > 0 && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 lg:p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-white/60 text-xs font-semibold uppercase tracking-widest">Active Rate</span>
              <span className="text-white text-sm lg:text-base font-black">{activePercent}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-white transition-all duration-700"
                style={{ width: `${activePercent}%` }}
              />
            </div>
            <p className="text-white/40 text-xs mt-2">
              {activeMembers} active · {expiredMembers} expired · {dueMembers} due
            </p>
          </div>
        )}

        {/* ── Quick Actions ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <QuickAction label="Add Member" onClick={() => router.push('/members/add')} />
          <QuickAction label="Collect Payment" onClick={() => router.push('/payments/collect')} />
          <QuickAction label="Members" onClick={() => router.push('/members')} className="hidden lg:flex" />
          <QuickAction label="Reports" onClick={() => router.push('/reports')} className="hidden lg:flex" />
        </div>

        {/* ── Empty State ── */}
        {totalMembers === 0 && (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/20 py-10 lg:py-16">
            <Users size={36} className="text-white/20 lg:w-12 lg:h-12" />
            <div className="text-center">
              <p className="text-white font-semibold text-sm lg:text-base">No members yet</p>
              <p className="text-white/40 text-xs mt-0.5">Add your first gym member to get started</p>
            </div>
            <button
              onClick={() => router.push('/members/add')}
              className="mt-1 rounded-full bg-white px-6 py-2.5 text-black text-sm font-bold"
            >
              Add Member
            </button>
          </div>
        )}
      </div>

      {/* ── Edit Collection Dialog ── */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="w-[90vw] max-w-sm rounded-2xl bg-zinc-900 border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white">Today&apos;s Collection</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <div className="flex flex-col gap-1.5">
              <Label className="text-white/60 text-xs uppercase tracking-widest">Cash (₹)</Label>
              <Input
                type="number"
                min="0"
                placeholder="0"
                value={draft.cash}
                onChange={e => setDraft(d => ({ ...d, cash: e.target.value }))}
                className="h-12 text-lg font-bold bg-white/5 border-white/10 text-white"
              />
            </div>
            <div className="flex items-center justify-between rounded-xl bg-white/5 border border-white/10 px-4 py-3">
              <span className="text-white/60 text-sm">Total</span>
              <span className="text-white text-xl font-black">
                ₹{(Number(draft.cash) || 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setEditOpen(false)} className="text-white/60 hover:text-white">
              Cancel
            </Button>
            <Button onClick={saveCollection} className="bg-white text-black font-bold hover:bg-white/90">
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function StatCard({
  title, value, icon, onClick,
}: {
  title: string; value: number; icon: React.ReactNode; onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-start gap-3 rounded-2xl bg-zinc-900 border border-white/10 p-4 lg:p-5 text-left active:scale-95 transition-transform w-full"
    >
      <div className="text-white/40">{icon}</div>
      <div>
        <p className="text-white text-4xl lg:text-5xl font-black leading-none">{value}</p>
        <p className="text-white/50 text-xs font-semibold mt-1.5 uppercase tracking-wide">{title}</p>
      </div>
    </button>
  )
}

function QuickAction({
  label, onClick, className = '',
}: {
  label: string; onClick: () => void; className?: string
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-between rounded-2xl bg-zinc-900 border border-white/10 px-4 py-3 lg:py-4 text-left hover:bg-white/8 active:scale-95 transition-all ${className}`}
    >
      <span className="text-white text-sm font-semibold">{label}</span>
      <ChevronRight size={16} className="text-white/40" />
    </button>
  )
}
