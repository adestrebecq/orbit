'use client'

import { useOrbitStore } from '@/store/orbit'
import { Sidebar } from './Sidebar'
import { cn } from '@/lib/utils'
import { CelebrationOverlay } from '@/components/ui/CelebrationOverlay'

interface AppShellProps {
  children: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const { sidebarOpen } = useOrbitStore()

  return (
    <div className="min-h-screen bg-[var(--bg-void)]">
      {/* Starfield */}
      <div className="starfield" aria-hidden />

      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <main
        className={cn(
          'relative z-10 min-h-screen transition-all duration-300 pt-16',
          sidebarOpen ? 'ml-64' : 'ml-16'
        )}
      >
        {children}
      </main>

      {/* Celebration overlay */}
      <CelebrationOverlay />
    </div>
  )
}
