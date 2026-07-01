'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Users, CreditCard, BarChart3 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FAB } from './FAB'

const navItems = [
  { href: '/dashboard', icon: Home, label: 'Home' },
  { href: '/members', icon: Users, label: 'Members' },
  { href: '/payments', icon: CreditCard, label: 'Payments' },
  { href: '/reports', icon: BarChart3, label: 'Reports' },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    /* z-49 so the FAB backdrop (z-48) sits below the nav bar itself */
    <div className="fixed bottom-0 left-0 right-0 z-49 lg:hidden" style={{ zIndex: 49 }}>
      {/* Safe-area padding for iOS home indicator */}
      <nav
        className="border-t border-white/8"
        style={{
          background: 'rgba(9,9,11,0.92)',
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          willChange: 'transform',
        }}
      >
        <div className="flex items-end justify-around px-2">

          {/* Left 2 nav items */}
          {navItems.slice(0, 2).map(({ href, icon: Icon, label }) => {
            const active = pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                className="flex flex-col items-center gap-0.5 px-4 py-3 min-w-[60px]"
                style={{
                  color: active ? '#ffffff' : 'rgba(255,255,255,0.35)',
                  transition: 'color 150ms ease',
                  willChange: 'color',
                }}
              >
                <div
                  style={{
                    transform: active ? 'scale(1.08)' : 'scale(1)',
                    transition: 'transform 200ms cubic-bezier(0.34,1.56,0.64,1)',
                    willChange: 'transform',
                  }}
                >
                  <Icon size={22} strokeWidth={active ? 2.5 : 1.8} />
                </div>
                <span
                  className="text-[10px] font-semibold tracking-wide"
                  style={{ opacity: active ? 1 : 0.6 }}
                >
                  {label}
                </span>
              </Link>
            )
          })}

          {/* ── FAB center slot ── */}
          <div className="flex flex-col items-center justify-center px-2 pb-2">
            <FAB />
          </div>

          {/* Right 2 nav items */}
          {navItems.slice(2).map(({ href, icon: Icon, label }) => {
            const active = pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                className="flex flex-col items-center gap-0.5 px-4 py-3 min-w-[60px]"
                style={{
                  color: active ? '#ffffff' : 'rgba(255,255,255,0.35)',
                  transition: 'color 150ms ease',
                  willChange: 'color',
                }}
              >
                <div
                  style={{
                    transform: active ? 'scale(1.08)' : 'scale(1)',
                    transition: 'transform 200ms cubic-bezier(0.34,1.56,0.64,1)',
                    willChange: 'transform',
                  }}
                >
                  <Icon size={22} strokeWidth={active ? 2.5 : 1.8} />
                </div>
                <span
                  className="text-[10px] font-semibold tracking-wide"
                  style={{ opacity: active ? 1 : 0.6 }}
                >
                  {label}
                </span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
