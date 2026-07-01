'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { TopBar } from '@/components/layout/TopBar'
import {
  getMemberById, saveMember, savePayment, generateId, calcExpiryDate, calcMemberStatus, getTodayCollection, saveDailyCollection
} from '@/lib/store'
import { Member, Duration } from '@/lib/types'

const DURATIONS: { value: Duration; label: string }[] = [
  { value: 1, label: '1 Month' },
  { value: 3, label: '3 Months' },
  { value: 6, label: '6 Months' },
  { value: 12, label: '12 Months' },
]

export default function RenewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [member, setMember] = useState<Member | null>(null)
  const [duration, setDuration] = useState<Duration>(1)
  const [fee, setFee] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    async function load() {
      const m = await getMemberById(id)
      if (!m) { router.back(); return }
      setMember(m)
      setFee(String(m.fee))
      setDuration(m.duration)
    }
    load()
  }, [id, router])

  if (!member) return null

  // Renew from today or from expiry (whichever is later)
  const renewFrom = new Date() > new Date(member.expiryDate)
    ? new Date().toISOString().split('T')[0]
    : member.expiryDate
  const newExpiry = calcExpiryDate(renewFrom, duration)

  const handleRenew = async () => {
    if (!fee) { toast.error('Fee is required'); return }

    const amount = Number(fee)
    const updated: Member = {
      ...member,
      fee: amount,
      duration,
      expiryDate: newExpiry,
      status: calcMemberStatus(newExpiry),
      updatedAt: new Date().toISOString(),
    }

    await saveMember(updated)
    
    const paymentDate = new Date().toISOString()
    await savePayment({
      id: generateId(),
      memberId: id,
      memberName: member.name,
      amount,
      method: 'cash',
      date: paymentDate,
      notes: notes || 'Renewal',
      type: 'renewal',
      duration,
    })
    
    // Update Daily Collection
    const collDate = paymentDate.split('T')[0]
    const coll = await getTodayCollection()
    await saveDailyCollection({
      ...coll,
      date: collDate,
      total: coll.total + amount,
      cash: coll.cash + amount,
    })

    toast.success(`${member.name}'s membership renewed!`)
    router.replace(`/members/${id}`)
  }

  return (
    <div className="flex flex-col min-h-full">
      <TopBar title="Renew Membership" showBack />

      <div className="px-4 py-4 space-y-4 pb-8">
        {/* Member info */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex items-center gap-3 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-primary font-bold">
              {member.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold">{member.name}</p>
              <p className="text-xs text-muted-foreground">
                Current expiry: {new Date(member.expiryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Renewal form */}
        <Card>
          <CardContent className="pt-4 space-y-4">
            <div className="space-y-1.5">
              <Label>Renewal Duration</Label>
              <Select
                value={String(duration)}
                onValueChange={v => setDuration(Number(v) as Duration)}
              >
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DURATIONS.map(d => (
                    <SelectItem key={d.value} value={String(d.value)}>{d.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="renewFee" className="text-primary font-semibold">
                Renewal Fee (₹) *
              </Label>
              <p className="text-xs text-muted-foreground -mt-1">
                Adjust for offers, relatives or special rates
              </p>
              <Input
                id="renewFee"
                type="number"
                min="0"
                placeholder="800"
                value={fee}
                onChange={e => setFee(e.target.value)}
                className="h-11 text-lg font-bold"
              />
            </div>



            <div className="space-y-1.5">
              <Label htmlFor="renewNotes">Notes (optional)</Label>
              <Input
                id="renewNotes"
                placeholder="e.g. Renewal offer applied"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="h-11"
              />
            </div>

            <Separator />

            {/* New expiry preview */}
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 space-y-1">
              <p className="text-xs text-emerald-400 font-semibold">After Renewal</p>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">New Expiry</span>
                <span className="font-bold text-emerald-400">
                  {new Date(newExpiry).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Fee</span>
                <span className="font-bold text-primary">₹{(Number(fee) || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Button onClick={handleRenew} className="w-full h-12 text-base font-semibold">
          Renew Membership
        </Button>
      </div>
    </div>
  )
}
