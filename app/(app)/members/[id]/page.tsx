'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  Phone, MapPin, Droplets, CalendarDays, BadgeCheck,
  Pencil, RotateCcw, Trash2, CreditCard, History,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogFooter, DialogDescription,
} from '@/components/ui/dialog'
import { TopBar } from '@/components/layout/TopBar'
import { getMemberById, deleteMember, getPaymentsByMember, calcMemberStatus } from '@/lib/store'
import { Member, Payment } from '@/lib/types'

export default function MemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [member, setMember] = useState<Member | null>(null)
  const [payments, setPayments] = useState<Payment[]>([])
  const [deleteOpen, setDeleteOpen] = useState(false)

  useEffect(() => {
    async function load() {
      const m = await getMemberById(id)
      if (!m) { router.back(); return }
      setMember({ ...m, status: calcMemberStatus(m.expiryDate) })
      
      const p = await getPaymentsByMember(id)
      setPayments(p) // Already sorted by created_at DESC in store.ts
    }
    load()
  }, [id, router])

  if (!member) return null

  const handleDelete = async () => {
    await deleteMember(id)
    toast.success('Member deleted')
    router.replace('/members')
  }

  const daysLeft = Math.floor(
    (new Date(member.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  )

  const statusStyle = {
    active: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    expired: 'bg-red-500/15 text-red-400 border-red-500/30',
    due: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  }[member.status]

  return (
    <div className="flex flex-col min-h-full">
      <TopBar
        title="Member Details"
        showBack
        rightSlot={
          <button
            onClick={() => router.push(`/members/${id}/edit`)}
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-muted transition-colors"
            aria-label="Edit"
          >
            <Pencil size={16} />
          </button>
        }
      />

      <div className="px-4 py-4 space-y-4 pb-8">
        {/* Profile Header */}
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary/20 text-primary font-bold text-2xl">
                {member.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold truncate">{member.name}</h2>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${statusStyle}`}>
                    {member.status === 'due' ? 'Due Soon' : member.status}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-muted-foreground capitalize">
                    {member.sex}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                    {member.bloodGroup}
                  </span>
                </div>
              </div>
            </div>

            <Separator className="my-3" />

            <div className="grid grid-cols-2 gap-3 text-sm">
              <InfoRow icon={<Phone size={14} />} label="Phone" value={member.phone} />
              {member.age > 0 && <InfoRow icon={<BadgeCheck size={14} />} label="Age" value={`${member.age} yrs`} />}
              {member.birthDate && (
                <InfoRow icon={<CalendarDays size={14} />} label="Birthday"
                  value={new Date(member.birthDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} />
              )}
              <InfoRow icon={<Droplets size={14} />} label="Blood" value={member.bloodGroup} />
              {member.address && (
                <div className="col-span-2">
                  <InfoRow icon={<MapPin size={14} />} label="Address" value={member.address} />
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Membership Card */}
        <Card className="bg-gradient-to-br from-primary/15 to-card border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Membership</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Joined</span>
              <span>{new Date(member.dateOfJoining).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Expires</span>
              <span className={member.status === 'expired' ? 'text-red-400' : member.status === 'due' ? 'text-amber-400' : ''}>
                {new Date(member.expiryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Duration</span>
              <span>{member.duration} month{member.duration > 1 ? 's' : ''}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Fee</span>
              <span className="font-bold text-primary text-base">₹{member.fee.toLocaleString('en-IN')}</span>
            </div>
            {daysLeft >= 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Days Left</span>
                <span className={daysLeft <= 7 ? 'text-amber-400 font-semibold' : ''}>{daysLeft} days</span>
              </div>
            )}
            {daysLeft < 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Expired</span>
                <span className="text-red-400 font-semibold">{Math.abs(daysLeft)} days ago</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            onClick={() => router.push(`/members/${id}/renew`)}
            className="gap-2 h-11"
          >
            <RotateCcw size={15} />
            Renew
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push(`/payments/collect?memberId=${id}`)}
            className="gap-2 h-11"
          >
            <CreditCard size={15} />
            Collect
          </Button>
        </div>

        {/* Payment History */}
        {payments.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <History size={14} />
                Payment History
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {payments.map(p => (
                <div key={p.id} className="flex items-center justify-between py-1.5">
                  <div>
                    <p className="text-xs font-medium capitalize">{p.type} · {p.method}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(p.date).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-primary">₹{p.amount.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Danger zone */}
        <Button
          variant="destructive"
          className="w-full gap-2 h-11"
          onClick={() => setDeleteOpen(true)}
        >
          <Trash2 size={15} />
          Delete Member
        </Button>
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="w-[90vw] max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle>Delete Member?</DialogTitle>
            <DialogDescription>
              This will permanently remove {member.name} and all their records. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2 text-sm">
      <span className="mt-0.5 text-muted-foreground">{icon}</span>
      <div>
        <p className="text-[10px] text-muted-foreground">{label}</p>
        <p className="font-medium leading-tight">{value}</p>
      </div>
    </div>
  )
}
