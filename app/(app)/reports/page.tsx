'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Users, RotateCcw, IndianRupee } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { TopBar } from '@/components/layout/TopBar'
import {
  getPayments, getDailyCollections, getWeeklyCollections, getMonthlyCollections, getMembers,
} from '@/lib/store'
import { Payment, DailyCollection } from '@/lib/types'

function SummaryCard({
  title, value, sub, icon, color,
}: {
  title: string; value: string; sub?: string; icon: React.ReactNode; color: string
}) {
  return (
    <Card className={`border-${color}-500/20 bg-${color}-500/5`}>
      <CardContent className="pt-4 pb-3">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-muted-foreground">{title}</span>
          {icon}
        </div>
        <p className="text-2xl font-bold">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </CardContent>
    </Card>
  )
}

function CollectionSummary({ collections }: { collections: DailyCollection[] }) {
  const total = collections.reduce((s, c) => s + c.total, 0)
  const cash = collections.reduce((s, c) => s + c.cash, 0)
  const pctCash = total > 0 ? Math.round((cash / total) * 100) : 0

  if (total === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 text-muted-foreground">
        <IndianRupee size={36} className="opacity-30" />
        <p className="text-sm">No collections recorded</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <p className="text-xs text-muted-foreground">Total Revenue</p>
        <div className="flex items-center justify-center gap-1">
          <IndianRupee size={22} className="text-primary" strokeWidth={2.5} />
          <span className="text-4xl font-bold">{total.toLocaleString('en-IN')}</span>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-muted-foreground">Cash</span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-emerald-400">{pctCash}%</span>
              <span className="font-semibold">₹{cash.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${pctCash}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ReportsPage() {
  const [tab, setTab] = useState('daily')
  const [dailyCollections, setDailyCollections] = useState<DailyCollection[]>([])
  const [weeklyCollections, setWeeklyCollections] = useState<DailyCollection[]>([])
  const [monthlyCollections, setMonthlyCollections] = useState<DailyCollection[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [totalMembers, setTotalMembers] = useState(0)

  useEffect(() => {
    async function load() {
      const today = new Date().toISOString().split('T')[0]
      const allCollections = await getDailyCollections()
      setDailyCollections(allCollections.filter(c => c.date === today))

      const [weekly, monthly, allPayments, allMembers] = await Promise.all([
        getWeeklyCollections(),
        getMonthlyCollections(),
        getPayments(),
        getMembers()
      ])
      
      setWeeklyCollections(weekly)
      setMonthlyCollections(monthly)
      setPayments(allPayments)
      setTotalMembers(allMembers.length)
    }
    load()
  }, [])

  const getCollectionForTab = () => {
    if (tab === 'daily') return dailyCollections
    if (tab === 'weekly') return weeklyCollections
    return monthlyCollections
  }

  const tabPayments = (period: 'daily' | 'weekly' | 'monthly') => {
    const now = new Date()
    const cutoffs: Record<string, Date> = {
      daily: new Date(now.toISOString().split('T')[0]),
      weekly: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      monthly: new Date(now.getFullYear(), now.getMonth(), 1),
    }
    return payments.filter(p => new Date(p.date) >= cutoffs[period])
  }

  const currentPayments = tabPayments(tab as 'daily' | 'weekly' | 'monthly')
  const newMembers = currentPayments.filter(p => p.type === 'new').length
  const renewals = currentPayments.filter(p => p.type === 'renewal').length

  return (
    <div className="flex flex-col min-h-full">
      <TopBar title="Reports" />

      <div className="px-4 py-3 space-y-4">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="w-full grid grid-cols-3 h-9">
            <TabsTrigger value="daily" className="text-xs">Daily</TabsTrigger>
            <TabsTrigger value="weekly" className="text-xs">Weekly</TabsTrigger>
            <TabsTrigger value="monthly" className="text-xs">Monthly</TabsTrigger>
          </TabsList>

          {(['daily', 'weekly', 'monthly'] as const).map(period => (
            <TabsContent key={period} value={period} className="mt-3 space-y-3">
              {/* Collection breakdown */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <TrendingUp size={14} className="text-primary" />
                    Revenue Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CollectionSummary collections={getCollectionForTab()} />
                </CardContent>
              </Card>

              {/* Quick stats */}
              <div className="grid grid-cols-2 gap-3">
                <SummaryCard
                  title="New Members"
                  value={String(newMembers)}
                  icon={<Users size={16} className="text-blue-400" />}
                  color="blue"
                />
                <SummaryCard
                  title="Renewals"
                  value={String(renewals)}
                  icon={<RotateCcw size={16} className="text-emerald-400" />}
                  color="emerald"
                />
              </div>

              {/* Total members */}
              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Total Transactions</span>
                    <span className="text-sm font-bold">{currentPayments.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total Members</span>
                    <span className="text-sm font-bold">{totalMembers}</span>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  )
}
