'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { TopBar } from '@/components/layout/TopBar'
import { getMemberById, saveMember, calcMemberStatus } from '@/lib/store'
import { Member, Sex, BloodGroup, Duration } from '@/lib/types'

const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
const DURATIONS: { value: Duration; label: string }[] = [
  { value: 1, label: '1 Month' },
  { value: 3, label: '3 Months' },
  { value: 6, label: '6 Months' },
  { value: 12, label: '12 Months' },
]

export default function EditMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [form, setForm] = useState<Partial<Member>>({})

  useEffect(() => {
    async function load() {
      const m = await getMemberById(id)
      if (!m) { router.back(); return }
      setForm(m)
    }
    load()
  }, [id, router])

  const set = (k: string, v: string | number) =>
    setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.name || !form.phone) {
      toast.error('Name and phone are required')
      return
    }
    const updated: Member = {
      ...form as Member,
      status: calcMemberStatus(form.expiryDate!),
      updatedAt: new Date().toISOString(),
    }
    await saveMember(updated)
    toast.success('Member updated!')
    router.replace(`/members/${id}`)
  }

  if (!form.name) return null

  return (
    <div className="flex flex-col min-h-full">
      <TopBar title="Edit Member" showBack />

      <div className="px-4 py-4 space-y-4 pb-8">
        <Card>
          <CardContent className="pt-4 space-y-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Personal Details</h3>

            <div className="space-y-1.5">
              <Label>Full Name *</Label>
              <Input value={form.name || ''} onChange={e => set('name', e.target.value)} className="h-11" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Age</Label>
                <Input type="number" value={form.age || ''} onChange={e => set('age', e.target.value)} className="h-11" />
              </div>
              <div className="space-y-1.5">
                <Label>Phone *</Label>
                <Input type="tel" value={form.phone || ''} onChange={e => set('phone', e.target.value)} className="h-11" />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Date of Birth</Label>
              <Input type="date" value={form.birthDate || ''} onChange={e => set('birthDate', e.target.value)} className="h-11" />
            </div>

            <div className="space-y-2">
              <Label>Sex</Label>
              <RadioGroup
                value={form.sex}
                onValueChange={v => set('sex', v as Sex)}
                className="flex gap-4"
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="male" id="em" />
                  <Label htmlFor="em" className="font-normal cursor-pointer">Male</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="female" id="ef" />
                  <Label htmlFor="ef" className="font-normal cursor-pointer">Female</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-1.5">
              <Label>Blood Group</Label>
              <Select value={form.bloodGroup} onValueChange={v => set('bloodGroup', v)}>
                <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {BLOOD_GROUPS.map(bg => <SelectItem key={bg} value={bg}>{bg}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Address</Label>
              <Textarea value={form.address || ''} onChange={e => set('address', e.target.value)} rows={2} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 space-y-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Membership</h3>

            <div className="space-y-1.5">
              <Label>Duration</Label>
              <Select
                value={String(form.duration)}
                onValueChange={v => set('duration', Number(v) as Duration)}
              >
                <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DURATIONS.map(d => <SelectItem key={d.value} value={String(d.value)}>{d.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-primary font-semibold">Fee (₹)</Label>
              <Input
                type="number"
                min="0"
                value={form.fee || ''}
                onChange={e => set('fee', e.target.value)}
                className="h-11 text-lg font-bold"
              />
            </div>
          </CardContent>
        </Card>

        <Button onClick={handleSave} className="w-full h-12 text-base font-semibold">
          Save Changes
        </Button>
      </div>
    </div>
  )
}
