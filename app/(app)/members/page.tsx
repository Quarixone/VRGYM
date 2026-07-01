'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Search, UserPlus, ChevronRight, Phone, CalendarDays } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TopBar } from '@/components/layout/TopBar'
import { getMembers, calcMemberStatus } from '@/lib/store'
import { Member } from '@/lib/types'

function StatusBadge({ status }: { status: Member['status'] }) {
  const map = {
    active: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    expired: 'bg-red-500/15 text-red-400 border-red-500/30',
    due: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  }
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${map[status]}`}>
      {status === 'due' ? 'Due Soon' : status}
    </span>
  )
}

function MemberCard({ member, onClick }: { member: Member; onClick: () => void }) {
  return (
    <Card
      className="cursor-pointer active:scale-[0.98] transition-transform border-border/50"
      onClick={onClick}
    >
      <CardContent className="flex items-center gap-3 py-3 px-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary font-bold text-sm">
          {member.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-semibold text-sm truncate">{member.name}</p>
            <StatusBadge status={member.status} />
          </div>
          <div className="flex items-center gap-3 mt-0.5">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Phone size={10} />
              {member.phone}
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <CalendarDays size={10} />
              Exp: {new Date(member.expiryDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className="text-xs font-medium text-primary">₹{member.fee}</span>
          <ChevronRight size={14} className="text-muted-foreground" />
        </div>
      </CardContent>
    </Card>
  )
}

export default function MembersPage() {
  const router = useRouter()
  const [members, setMembers] = useState<Member[]>([])
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('all')

  useEffect(() => {
    async function loadMembers() {
      const all = await getMembers()
      const withStatus = all.map(m => ({ ...m, status: calcMemberStatus(m.expiryDate) }))
      setMembers(withStatus)
    }
    loadMembers()
  }, [])

  const filtered = members.filter(m => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.phone.includes(search)
    const matchesTab =
      tab === 'all' ||
      (tab === 'active' && m.status === 'active') ||
      (tab === 'expired' && m.status === 'expired') ||
      (tab === 'due' && m.status === 'due')
    return matchesSearch && matchesTab
  })

  return (
    <div className="flex flex-col min-h-full">
      <TopBar
        title="Members"
        rightSlot={
          <Button
            size="sm"
            onClick={() => router.push('/members/add')}
            className="h-8 gap-1 text-xs"
          >
            <UserPlus size={14} />
            Add
          </Button>
        }
      />

      <div className="px-4 py-3 space-y-3">
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name or phone…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 h-10"
          />
        </div>

        {/* Filter tabs */}
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="w-full grid grid-cols-4 h-9">
            <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
            <TabsTrigger value="active" className="text-xs">Active</TabsTrigger>
            <TabsTrigger value="due" className="text-xs">Due</TabsTrigger>
            <TabsTrigger value="expired" className="text-xs">Expired</TabsTrigger>
          </TabsList>

          <TabsContent value={tab} className="mt-3 space-y-2">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
                <Search size={36} className="opacity-30" />
                <p className="text-sm">No members found</p>
              </div>
            ) : (
              filtered.map(m => (
                <MemberCard
                  key={m.id}
                  member={m}
                  onClick={() => router.push(`/members/${m.id}`)}
                />
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
