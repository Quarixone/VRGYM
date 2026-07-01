'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { isAuthenticated } from '@/lib/store'
import { BottomNav } from '@/components/layout/BottomNav'
import { SideNav } from '@/components/layout/SideNav'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace('/login')
    }
  }, [router])

  return (
    <div className="flex min-h-svh bg-black">
      {/* Sidebar — desktop only (lg+) */}
      <SideNav />

      {/* Main content area */}
      <div className="flex flex-col flex-1 lg:ml-64">
        <main className="flex-1 pb-20 lg:pb-0">
          <div className="max-w-3xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Bottom nav — mobile/tablet only */}
      <BottomNav />
    </div>
  )
}
