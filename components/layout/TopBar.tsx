'use client'

import { useRouter } from 'next/navigation'
import { ChevronLeft, Dumbbell } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TopBarProps {
  title: string
  showBack?: boolean
  rightSlot?: React.ReactNode
  className?: string
}

export function TopBar({ title, showBack = false, rightSlot, className }: TopBarProps) {
  const router = useRouter()

  return (
    <header
      className={cn(
        'sticky top-0 z-40 flex items-center gap-3 bg-background/95 backdrop-blur-md border-b border-border px-4 h-14 lg:hidden',
        className
      )}
    >
      {showBack && (
        <button
          onClick={() => router.back()}
          className="flex items-center justify-center -ml-2 h-9 w-9 rounded-full hover:bg-muted transition-colors"
          aria-label="Go back"
        >
          <ChevronLeft size={22} />
        </button>
      )}

      {!showBack && (
        <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-black shadow-sm mr-1">
          <Dumbbell size={18} className="text-white" strokeWidth={2.5} />
        </div>
      )}

      <h1 className="flex-1 text-base font-semibold tracking-tight truncate">
        {title}
      </h1>

      {rightSlot && <div className="ml-auto">{rightSlot}</div>}
    </header>
  )
}
