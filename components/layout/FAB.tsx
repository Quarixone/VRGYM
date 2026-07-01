'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, UserPlus, Banknote, X } from 'lucide-react'

const actions = [
  {
    label: 'Add Member',
    icon: UserPlus,
    href: '/members/add',
  },
  {
    label: 'Collect',
    icon: Banknote,
    href: '/payments/collect',
  },
]

export function FAB() {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  const handleAction = (href: string) => {
    setOpen(false)
    router.push(href)
  }

  return (
    <>
      {/* ── Backdrop ── */}
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 48,
          background: 'rgba(0,0,0,0.55)',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition: 'opacity 180ms cubic-bezier(0.4,0,0.2,1)',
          willChange: 'opacity',
        }}
      />

      {/* ── Speed-dial container (anchored above the FAB) ── */}
      <div className="relative flex flex-col items-center">

        {/* Action items — stacked above the FAB button */}
        <div
          className="absolute bottom-16 flex flex-col-reverse items-end gap-3 pb-1"
          style={{ pointerEvents: open ? 'auto' : 'none' }}
        >
          {actions.map(({ label, icon: Icon, href }, i) => (
            <div
              key={href}
              className="flex items-center gap-3"
              style={{
                transform: open ? 'translateY(0) scale(1)' : `translateY(${(i + 1) * 12}px) scale(0.88)`,
                opacity: open ? 1 : 0,
                transition: `transform 220ms cubic-bezier(0.34,1.56,0.64,1) ${open ? i * 50 : (actions.length - 1 - i) * 40}ms,
                             opacity 180ms ease ${open ? i * 50 : 0}ms`,
                willChange: 'transform, opacity',
              }}
            >
              {/* Label chip */}
              <div className="rounded-xl bg-zinc-900 border border-white/12 px-3.5 py-2 shadow-xl">
                <span className="text-white text-sm font-semibold tracking-tight whitespace-nowrap">
                  {label}
                </span>
              </div>

              {/* Icon pill */}
              <button
                onClick={() => handleAction(href)}
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-xl
                           active:scale-90 hover:scale-105"
                style={{ transition: 'transform 120ms cubic-bezier(0.4,0,0.2,1)' }}
                aria-label={label}
              >
                <Icon size={20} className="text-black" strokeWidth={2} />
              </button>
            </div>
          ))}
        </div>

        {/* ── Main FAB ── */}
        <button
          onClick={() => setOpen(prev => !prev)}
          aria-label="Quick actions"
          className="relative z-50 flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-2xl
                     active:scale-90"
          style={{
            transition: 'transform 120ms cubic-bezier(0.4,0,0.2,1)',
            willChange: 'transform',
          }}
        >
          {/* ± icon rotates 45° → becomes × */}
          <div
            style={{
              transform: open ? 'rotate(45deg)' : 'rotate(0deg)',
              transition: 'transform 220ms cubic-bezier(0.34,1.56,0.64,1)',
              willChange: 'transform',
            }}
          >
            {open ? (
              <X size={22} className="text-black" strokeWidth={2.5} />
            ) : (
              <Plus size={22} className="text-black" strokeWidth={2.5} />
            )}
          </div>
        </button>
      </div>
    </>
  )
}
