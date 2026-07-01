'use client'

import { useState, useEffect } from 'react'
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
import { Separator } from '@/components/ui/separator'
import { TopBar } from '@/components/layout/TopBar'
import { saveMember, savePayment, generateId, calcExpiryDate, getSettings, getTodayCollection, saveDailyCollection } from '@/lib/store'
import { Member, Payment, Sex, BloodGroup, Duration } from '@/lib/types'

const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
const DURATIONS: { value: Duration; label: string }[] = [
  { value: 1, label: '1 Month' },
  { value: 3, label: '3 Months' },
  { value: 6, label: '6 Months' },
  { value: 12, label: '12 Months' },
]

export default function AddMemberPage() {
  const router = useRouter()
  const today = new Date().toISOString().split('T')[0]

  const [form, setForm] = useState({
    name: '',
    age: '',
    dateOfJoining: today,
    address: '',
    birthDate: '',
    sex: 'male' as Sex,
    bloodGroup: 'O+' as BloodGroup,
    phone: '',
    fee: '',
    duration: 1 as Duration,
    notes: '',
  })

  useEffect(() => {
    async function load() {
      const s = await getSettings()
      setForm(f => ({ ...f, fee: String(s.defaultFee), duration: s.defaultDuration as Duration }))
    }
    load()
  }, [])

  const set = (k: string, v: string | number) =>
    setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!form.name || !form.phone || !form.fee) {
      toast.error('Name, phone and fee are required')
      return
    }

    const id = generateId()
    const expiryDate = calcExpiryDate(form.dateOfJoining, form.duration)
    const now = new Date().toISOString()

    const member: Member = {
      id,
      name: form.name.trim(),
      age: Number(form.age) || 0,
      dateOfJoining: form.dateOfJoining,
      address: form.address.trim(),
      birthDate: form.birthDate,
      sex: form.sex,
      bloodGroup: form.bloodGroup,
      phone: form.phone.trim(),
      fee: Number(form.fee),
      duration: form.duration,
      expiryDate,
      status: 'active',
      notes: form.notes.trim(),
      createdAt: now,
      updatedAt: now,
    }

    await saveMember(member)

    // Create initial payment record
    const amount = Number(form.fee)
    await savePayment({
      id: generateId(),
      memberId: id,
      memberName: form.name.trim(),
      amount,
      method: 'cash',
      date: new Date().toISOString(),
      notes: 'New membership',
      type: 'new',
      duration: form.duration,
    })

    // Update daily collection
    const collDate = now.split('T')[0]
    const coll = await getTodayCollection()
    await saveDailyCollection({
      ...coll,
      date: collDate,
      total: coll.total + amount,
      cash: coll.cash + amount,
    })

    toast.success(`${member.name} added successfully!`)
    router.back()
  }

  return (
    <div className="flex flex-col min-h-full">
      <TopBar title="Add Member" showBack />

      <form onSubmit={handleSubmit} className="px-4 py-4 space-y-4 pb-8">
        {/* Personal Details */}
        <Card>
          <CardContent className="pt-4 space-y-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Personal Details
            </h3>

            <div className="space-y-1.5">
              <Label htmlFor="name">Full Name *</Label>
              <Input id="name" placeholder="Gokulakrishnan" value={form.name}
                onChange={e => set('name', e.target.value)} required className="h-11" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="age">Age</Label>
                <Input id="age" type="number" min="5" max="100" placeholder="25"
                  value={form.age} onChange={e => set('age', e.target.value)} className="h-11" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone *</Label>
                <Input id="phone" type="tel" placeholder="9876543210"
                  value={form.phone} onChange={e => set('phone', e.target.value)}
                  required className="h-11" />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="birthDate">Date of Birth</Label>
              <Input id="birthDate" type="date" value={form.birthDate}
                onChange={e => set('birthDate', e.target.value)} className="h-11" />
            </div>

            <div className="space-y-2">
              <Label>Sex</Label>
              <RadioGroup
                value={form.sex}
                onValueChange={v => set('sex', v)}
                className="flex gap-4"
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="male" id="male" />
                  <Label htmlFor="male" className="font-normal cursor-pointer">Male</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="female" id="female" />
                  <Label htmlFor="female" className="font-normal cursor-pointer">Female</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-1.5">
              <Label>Blood Group</Label>
              <Select value={form.bloodGroup} onValueChange={v => set('bloodGroup', v)}>
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BLOOD_GROUPS.map(bg => (
                    <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address">Address</Label>
              <Textarea id="address" placeholder="Street, City, State"
                value={form.address} onChange={e => set('address', e.target.value)}
                rows={2} />
            </div>
          </CardContent>
        </Card>

        {/* Membership Details */}
        <Card>
          <CardContent className="pt-4 space-y-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Membership Details
            </h3>

            <div className="space-y-1.5">
              <Label htmlFor="doj">Date of Joining</Label>
              <Input id="doj" type="date" value={form.dateOfJoining}
                onChange={e => set('dateOfJoining', e.target.value)} className="h-11" />
            </div>

            <div className="space-y-1.5">
              <Label>Duration</Label>
              <Select
                value={String(form.duration)}
                onValueChange={v => set('duration', Number(v) as Duration)}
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

            <Separator />

            <div className="space-y-1.5">
              <Label htmlFor="fee" className="text-primary font-semibold">
                Fee Amount (₹) *
              </Label>
              <p className="text-xs text-muted-foreground -mt-1">
                Customise per person — offers, relatives, special rates
              </p>
              <Input
                id="fee"
                type="number"
                min="0"
                placeholder="800"
                value={form.fee}
                onChange={e => set('fee', e.target.value)}
                required
                className="h-11 text-lg font-bold"
              />
            </div>



            {form.dateOfJoining && (
              <div className="rounded-lg bg-muted p-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Expiry Date</span>
                  <span className="font-semibold text-primary">
                    {new Date(calcExpiryDate(form.dateOfJoining, form.duration)).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'long', year: 'numeric',
                    })}
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea id="notes" placeholder="e.g. Relative, special offer…"
                value={form.notes} onChange={e => set('notes', e.target.value)}
                rows={2} />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" className="w-full h-12 text-base font-semibold">
          Add Member
        </Button>
      </form>
    </div>
  )
}
