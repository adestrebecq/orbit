'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useOrbitStore } from '@/store/orbit'
import {
  LayoutDashboard,
  ListTodo,
  Rocket,
  Users,
  BookOpen,
  MapPin,
  Target,
  ChevronLeft,
  ChevronRight,
  Bell,
  Lightbulb,
  User,
} from 'lucide-react'

const NAV = [
  { href: '/dashboard', label: 'Mission Control', icon: LayoutDashboard },
  { href: '/workflow', label: 'Workflow', icon: ListTodo },
  { href: '/next-mission', label: 'Prochaine mission', icon: Rocket },
  { href: '/control-center', label: 'Centre de contrôle', icon: Target },
  { href: '/meet-the-team', label: 'Meet the Team', icon: Users },
  { href: '/lexique', label: 'Lexique & Best Practices', icon: BookOpen },
  { href: '/bureaux', label: 'Nos bureaux', icon: MapPin },
  { href: '/innovations', label: 'Innovations', icon: Lightbulb },
]

export function Sidebar() {
  const pathname = usePathname()
  const { profile, sidebarOpen, setSidebarOpen, notifications } = useOrbitStore()
  const unread = notifications.filter(n => !n.read).length

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-full z-40 flex flex-col transition-all duration-300',
        'border-r border-[var(--border-card)]',
        'bg-[var(--bg-deep)]',
        sidebarOpen ? 'w-64' : 'w-16'
      )}
    >
      {/* Logo */}
      <div className={cn('flex items-center gap-3 p-4 border-b border-[var(--border-card)]', !sidebarOpen && 'justify-center')}>
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--copper)] flex items-center justify-center flex-shrink-0">
          <span className="text-black font-bold text-xs">O</span>
        </div>
        {sidebarOpen && (
          <div>
            <div className="font-display text-sm font-bold text-gold-gradient">ORBIT</div>
            <div className="text-[10px] text-[var(--text-muted)] tracking-widest uppercase">Rise Family Office</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
        {NAV.map(item => {
          const Icon = item.icon
          const active = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              title={!sidebarOpen ? item.label : undefined}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                active
                  ? 'bg-gradient-to-r from-[rgba(212,175,55,0.15)] to-[rgba(212,175,55,0.05)] text-[var(--gold)] border border-[var(--border-gold)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]',
                !sidebarOpen && 'justify-center px-2'
              )}
            >
              <Icon size={18} className="flex-shrink-0" />
              {sidebarOpen && <span className="truncate">{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Bottom: notifications + profile + collapse */}
      <div className="border-t border-[var(--border-card)] p-3 space-y-1">
        {/* Notifications */}
        <Link
          href="/notifications"
          title={!sidebarOpen ? 'Notifications' : undefined}
          className={cn(
            'flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors relative',
            pathname === '/notifications'
              ? 'text-[var(--gold)] bg-[rgba(212,175,55,0.08)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]',
            !sidebarOpen && 'justify-center px-2'
          )}
        >
          <div className="relative flex-shrink-0">
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[var(--gold)] text-black text-[9px] font-bold rounded-full flex items-center justify-center">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </div>
          {sidebarOpen && <span>Notifications</span>}
        </Link>

        {/* Profile */}
        {profile && (
          <Link
            href="/profil"
            title={!sidebarOpen ? `${profile.firstName} ${profile.lastName}` : undefined}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-xl transition-colors',
              pathname === '/profil'
                ? 'bg-[rgba(212,175,55,0.08)] border border-[var(--border-gold)]'
                : 'hover:bg-[var(--bg-hover)]',
              !sidebarOpen && 'justify-center px-2'
            )}
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[var(--accent-purple)] to-[var(--accent-blue)] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
              {profile.firstName[0]}{profile.lastName[0]}
            </div>
            {sidebarOpen && (
              <div className="min-w-0">
                <div className="text-sm font-medium text-[var(--text-primary)] truncate">
                  {profile.firstName} {profile.lastName}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">{profile.role}</div>
              </div>
            )}
          </Link>
        )}

        {/* Collapse toggle */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className={cn(
            'w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors',
            !sidebarOpen && 'justify-center'
          )}
        >
          {sidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
          {sidebarOpen && 'Réduire'}
        </button>
      </div>
    </aside>
  )
}
