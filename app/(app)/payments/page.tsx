'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { IndianRupee } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TopBar } from '@/components/layout/TopBar'
import { Button } from '@/components/ui/button'
import { getPayments, getTodayPayments } from '@/lib/store'
import { Payment } from '@/lib/types'

function PaymentRow({ payment }: { payment: Payment }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-border/40 last:border-0">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-lg">
          💵
        </div>
        <div>
          <p className="text-sm font-medium">{payment.memberName}</p>
          <p className="text-xs text-muted-foreground capitalize">
            {payment.type} · {new Date(payment.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-emerald-500/15 text-emerald-400">
          CASH
        </span>
        <span className="text-sm font-bold text-primary">₹{payment.amount.toLocaleString('en-IN')}</span>
      </div>
    </div>
  )
}

export default function PaymentsPage() {
  const router = useRouter()
  const [allPayments, setAllPayments] = useState<Payment[]>([])
  const [todayPayments, setTodayPayments] = useState<Payment[]>([])
  const [tab, setTab] = useState('today')

  useEffect(() => {
    async function load() {
      const all = await getPayments()
      setAllPayments(all)
      
      const today = await getTodayPayments()
      setTodayPayments(today)
    }
    load()
  }, [])

  const todayTotal = todayPayments.reduce((s, p) => s + p.amount, 0)

  return (
    <div className="flex flex-col min-h-full">
      <TopBar
        title="Payments"
        rightSlot={
          <Button
            size="sm"
            onClick={() => router.push('/payments/collect')}
            className="h-8 gap-1 text-xs"
          >
            <IndianRupee size={13} />
            Collect
          </Button>
        }
      />

      <div className="px-4 lg:px-6 py-3 lg:py-5 space-y-3">
        {/* Today summary — cash only */}
        <div className="rounded-2xl bg-zinc-900 border border-white/10 p-5">
          <p className="text-white/50 text-xs uppercase tracking-widest mb-1">Today&apos;s Collections</p>
          <div className="flex items-baseline gap-1">
            <span className="text-white text-5xl font-black tracking-tight leading-none">
              {todayTotal.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/60">
              💵 Cash
            </span>
            <span className="text-white text-xs font-bold">
              {todayTotal.toLocaleString('en-IN')}
            </span>
          </div>
          <p className="text-white/30 text-xs mt-2">{todayPayments.length} transaction{todayPayments.length !== 1 ? 's' : ''} today</p>
        </div>

        {/* Payment tabs */}
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="w-full grid grid-cols-2 h-9">
            <TabsTrigger value="today" className="text-xs">Today ({todayPayments.length})</TabsTrigger>
            <TabsTrigger value="all" className="text-xs">All History</TabsTrigger>
          </TabsList>

          <TabsContent value="today" className="mt-3">
            <Card>
              <CardContent className="pt-3 px-4 pb-1">
                {todayPayments.length === 0 ? (
                  <p className="text-center text-sm text-muted-foreground py-8">No payments today</p>
                ) : (
                  todayPayments.map(p => <PaymentRow key={p.id} payment={p} />)
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="all" className="mt-3">
            <Card>
              <CardContent className="pt-3 px-4 pb-1">
                {allPayments.length === 0 ? (
                  <p className="text-center text-sm text-muted-foreground py-8">No payment history</p>
                ) : (
                  allPayments.map(p => <PaymentRow key={p.id} payment={p} />)
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
