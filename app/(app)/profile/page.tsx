'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  User, Phone, Building2, IndianRupee, LogOut, ChevronRight,
  Download, Shield, Clock, Dumbbell,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog'
import { TopBar } from '@/components/layout/TopBar'
import { getSettings, saveSettings, setAuthenticated, getMembers, getPayments } from '@/lib/store'
import { GymSettings, Duration } from '@/lib/types'

export default function ProfilePage() {
  const router = useRouter()
  const [settings, setSettings] = useState<GymSettings>({
    gymName: 'VR GYM',
    adminName: 'Admin',
    adminPhone: '',
    defaultFee: 800,
    defaultDuration: 1,
  })
  const [form, setForm] = useState<GymSettings>(settings)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    async function loadData() {
      const s = await getSettings()
      setSettings(s)
      setForm(s)
    }
    loadData()
  }, [])

  const handleSave = async () => {
    await saveSettings(form)
    setSettings(form)
    setEditing(false)
    toast.success('Settings updated!')
  }

  const handleLogout = () => {
    setAuthenticated(false)
    router.replace('/login')
  }

  const handleExport = async () => {
    const allMembers = await getMembers()
    const allPayments = await getPayments()
    
    const data = {
      exportedAt: new Date().toISOString(),
      members: allMembers,
      payments: allPayments,
      settings,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `vrgym-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Data exported!')
  }

  const set = (k: keyof GymSettings, v: string | number) =>
    setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="flex flex-col min-h-full">
      <TopBar
        title="Profile & Settings"
        rightSlot={
          <button
            onClick={() => (editing ? handleSave() : setEditing(true))}
            className="text-xs font-semibold text-primary px-2 py-1 rounded-md hover:bg-primary/10 transition-colors"
          >
            {editing ? 'Save' : 'Edit'}
          </button>
        }
      />

      <div className="px-4 py-4 space-y-4 pb-10">
        {/* Avatar / Gym header */}
        <div className="flex flex-col items-center gap-3 py-4">
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-black border-2 border-white/10 shadow-2xl">
            <Dumbbell size={56} className="text-white" strokeWidth={2} />
          </div>
          <div className="text-center">
            <h2 className="text-xl font-bold">{settings.gymName}</h2>
            <p className="text-sm text-muted-foreground">{settings.adminName}</p>
          </div>
        </div>

        {/* Gym Info */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Building2 size={14} />
              Gym Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1.5">
              <Label>Gym Name</Label>
              {editing ? (
                <Input value={settings.gymName} onChange={e => set('gymName', e.target.value)} className="h-11" />
              ) : (
                <p className="text-sm font-medium py-2.5">{settings.gymName}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Admin Name</Label>
              {editing ? (
                <Input value={settings.adminName} onChange={e => set('adminName', e.target.value)} className="h-11" />
              ) : (
                <p className="text-sm font-medium py-2.5">{settings.adminName}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Admin Phone</Label>
              {editing ? (
                <Input type="tel" value={settings.adminPhone} onChange={e => set('adminPhone', e.target.value)} className="h-11" />
              ) : (
                <p className="text-sm font-medium py-2.5">{settings.adminPhone || '—'}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Default Membership */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <IndianRupee size={14} />
              Default Membership
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1.5">
              <Label>Default Fee (₹)</Label>
              <p className="text-xs text-muted-foreground -mt-0.5">Used as pre-fill when adding members</p>
              {editing ? (
                <Input type="number" min="0" value={settings.defaultFee}
                  onChange={e => set('defaultFee', Number(e.target.value))} className="h-11" />
              ) : (
                <p className="text-sm font-medium py-2.5">₹{settings.defaultFee.toLocaleString('en-IN')}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Default Duration</Label>
              {editing ? (
                <Select
                  value={String(settings.defaultDuration)}
                  onValueChange={v => set('defaultDuration', Number(v) as Duration)}
                >
                  <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 Month</SelectItem>
                    <SelectItem value="3">3 Months</SelectItem>
                    <SelectItem value="6">6 Months</SelectItem>
                    <SelectItem value="12">12 Months</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <p className="text-sm font-medium py-2.5">{settings.defaultDuration} month{settings.defaultDuration > 1 ? 's' : ''}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Credentials info */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Shield size={14} />
              Admin Credentials
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Username</span>
              <span className="font-mono font-medium">admin</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Password</span>
              <span className="font-mono font-medium">admin@123</span>
            </div>
          </CardContent>
        </Card>

        <Separator />

        {/* Actions */}
        <div className="space-y-2">
          <button
            onClick={handleExport}
            className="w-full flex items-center justify-between rounded-xl border border-border p-4 text-left hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Download size={18} className="text-blue-400" />
              <div>
                <p className="text-sm font-medium">Export Data</p>
                <p className="text-xs text-muted-foreground">Download all data as JSON backup</p>
              </div>
            </div>
            <ChevronRight size={16} className="text-muted-foreground" />
          </button>
        </div>

        <Button
          variant="destructive"
          className="w-full h-12 gap-2 font-semibold"
          onClick={() => setLogoutOpen(true)}
        >
          <LogOut size={16} />
          Logout
        </Button>

        <p className="text-center text-xs text-muted-foreground pb-2">VR GYM Admin · v1.0</p>
      </div>

      <Dialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <DialogContent className="w-[90vw] max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle>Logout?</DialogTitle>
            <DialogDescription>You will be returned to the login screen.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setLogoutOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleLogout}>Logout</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
