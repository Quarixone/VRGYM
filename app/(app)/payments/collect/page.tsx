'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { TopBar } from '@/components/layout/TopBar'
import { getMembers, savePayment, saveDailyCollection, getTodayCollection, generateId } from '@/lib/store'
import { Member } from '@/lib/types'

function CollectForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const prefillMemberId = searchParams.get('memberId')

  const [members, setMembers] = useState<Member[]>([])
  const [search, setSearch] = useState('')
  const [selectedMember, setSelectedMember] = useState<Member | null>(null)
  const [amount, setAmount] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    async function load() {
      const allMembers = await getMembers()
      setMembers(allMembers)
      
      const preselectId = searchParams.get('memberId')
      if (preselectId) {
        const m = allMembers.find(m => m.id === preselectId)
        if (m) {
          setSelectedMember(m)
          setAmount(String(m.fee))
        }
      }
    }
    load()
  }, [searchParams])

  const filtered = members.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) || m.phone.includes(search)
  )

  const handleCollect = async () => {
    if (!selectedMember || !amount) { toast.error('Select a member and amount'); return }

    const amt = Number(amount)
    const paymentDate = new Date().toISOString()
    
    await savePayment({
      id: generateId(),
      memberId: selectedMember.id,
      memberName: selectedMember.name,
      amount: amt,
      method: 'cash',
      date: paymentDate,
      notes: notes || 'Payment collected',
      type: 'renewal',
      duration: 1,
    })

    const collDate = paymentDate.split('T')[0]
    const coll = await getTodayCollection()
    await saveDailyCollection({
      ...coll,
      date: collDate,
      total: coll.total + amt,
      cash: coll.cash + amt,
    })

    toast.success(`₹${amt.toLocaleString('en-IN')} collected from ${selectedMember.name}`)
    router.replace('/payments')
  }

  return (
    <div className="flex flex-col min-h-full">
      <TopBar title="Collect Payment" showBack />

      <div className="px-4 py-4 space-y-4 pb-8">
        {/* Member search */}
        <Card>
          <CardContent className="pt-4 space-y-3">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Select Member</h3>

            {selectedMember ? (
              <div className="flex items-center justify-between rounded-lg bg-primary/10 border border-primary/20 p-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/20 text-primary font-bold">
                    {selectedMember.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{selectedMember.name}</p>
                    <p className="text-xs text-muted-foreground">{selectedMember.phone}</p>
                  </div>
                </div>
                <Button size="sm" variant="ghost" onClick={() => { setSelectedMember(null); setSearch(''); }}>
                  Change
                </Button>
              </div>
            ) : (
              <>
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search member…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="pl-9 h-10"
                  />
                </div>
                {search && (
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {filtered.slice(0, 8).map(m => (
                      <button
                        key={m.id}
                        onClick={() => { setSelectedMember(m); setAmount(String(m.fee)); setSearch('') }}
                        className="w-full flex items-center gap-3 rounded-lg p-2.5 text-left hover:bg-muted transition-colors"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-primary text-sm font-bold">
                          {m.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{m.name}</p>
                          <p className="text-xs text-muted-foreground">{m.phone}</p>
                        </div>
                      </button>
                    ))}
                    {filtered.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-3">No members found</p>
                    )}
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Payment details */}
        <Card>
          <CardContent className="pt-4 space-y-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Payment Details</h3>

            <div className="space-y-1.5">
              <Label htmlFor="amount" className="text-primary font-semibold">Amount (₹) *</Label>
              <Input
                id="amount"
                type="number"
                min="0"
                placeholder="800"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className="h-11 text-lg font-bold"
              />
            </div>



            <div className="space-y-1.5">
              <Label htmlFor="cnotes">Notes (optional)</Label>
              <Input
                id="cnotes"
                placeholder="e.g. Monthly payment"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="h-11"
              />
            </div>
          </CardContent>
        </Card>

        <Button
          onClick={handleCollect}
          disabled={!selectedMember}
          className="w-full h-12 text-base font-semibold"
        >
          Collect ₹{(Number(amount) || 0).toLocaleString('en-IN')}
        </Button>
      </div>
    </div>
  )
}

export default function CollectPaymentPage() {
  return (
    <Suspense>
      <CollectForm />
    </Suspense>
  )
}
