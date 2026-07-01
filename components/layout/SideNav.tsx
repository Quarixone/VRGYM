'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Home, Users, CreditCard, BarChart3, Settings, Dumbbell, LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { setAuthenticated } from '@/lib/store'

const navItems = [
  { href: '/dashboard', icon: Home, label: 'Dashboard' },
  { href: '/members', icon: Users, label: 'Members' },
  { href: '/payments', icon: CreditCard, label: 'Payments' },
  { href: '/reports', icon: BarChart3, label: 'Reports' },
  { href: '/profile', icon: Settings, label: 'Settings' },
]

export function SideNav() {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = () => {
    setAuthenticated(false)
    router.replace('/login')
  }

  return (
    <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:flex-col lg:bg-zinc-950 lg:border-r lg:border-white/8 lg:z-50">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-white/8">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-black shadow-md">
          <Dumbbell size={24} className="text-white" strokeWidth={2.5} />
        </div>
        <span className="text-white font-bold text-lg tracking-widest uppercase">VR GYM</span>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                active
                  ? 'bg-white text-black'
                  : 'text-white/50 hover:text-white hover:bg-white/8'
              )}
            >
              <Icon size={18} strokeWidth={active ? 2.5 : 1.8} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 pb-6">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/40 hover:text-white hover:bg-white/8 transition-all"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  )
}
