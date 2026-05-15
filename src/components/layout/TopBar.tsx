'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useOrbitStore } from '@/store/orbit'
import { getRiseScoreStatus, formatPoints } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { Zap, Bell, CheckCircle2, Trophy, Star, AlertCircle, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Notification } from '@/types'

interface TopBarProps {
  title: string
  subtitle?: string
}

const NOTIF_ICONS: Record<Notification['type'], React.ReactNode> = {
  badge: <Trophy size={13} className="text-[var(--gold)]" />,
  points: <Zap size={13} className="text-[var(--gold)]" />,
  task: <CheckCircle2 size={13} className="text-[var(--accent-green)]" />,
  message: <Star size={13} className="text-[var(--accent-purple)]" />,
  alert: <AlertCircle size={13} className="text-[var(--accent-red)]" />,
}

function timeAgo(date: string): string {
  const diff = Date.now() - new Date(date).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "à l'instant"
  if (mins < 60) return `il y a ${mins} min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `il y a ${hours}h`
  return `il y a ${Math.floor(hours / 24)}j`
}

export function TopBar({ title, subtitle }: TopBarProps) {
  const { profile, sidebarOpen, notifications, markRead, markAllRead } = useOrbitStore()
  const scoreStatus = profile ? getRiseScoreStatus(profile.riseScore) : null
  const unread = notifications.filter(n => !n.read).length
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <header
      className={cn(
        'fixed top-0 right-0 h-16 z-30 flex items-center justify-between px-6 transition-all duration-300',
        'border-b border-[var(--border-card)] bg-[var(--bg-deep)]/80 backdrop-blur-xl',
        sidebarOpen ? 'left-64' : 'left-16'
      )}
    >
      <div>
        <h1 className="font-display text-lg font-bold text-[var(--text-primary)] leading-none">{title}</h1>
        {subtitle && <p className="text-xs text-[var(--text-muted)] mt-0.5">{subtitle}</p>}
      </div>

      {profile && (
        <div className="flex items-center gap-3">
          {/* Orbit Points */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)]">
            <Zap size={12} className="text-[var(--gold)]" />
            <span className="text-sm font-mono font-bold text-[var(--gold)]">
              {formatPoints(profile.orbitPoints)}
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">pts</span>
          </div>

          {/* Rise Score + Status */}
          {scoreStatus && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)]">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: scoreStatus.color, boxShadow: `0 0 6px ${scoreStatus.color}` }}
              />
              <span className="text-sm font-semibold" style={{ color: scoreStatus.color }}>
                {scoreStatus.label}
              </span>
              <span className="text-[11px] text-[var(--text-muted)] font-mono">{profile.riseScore}%</span>
            </div>
          )}

          {/* Notification bell */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setOpen(v => !v)}
              className="relative w-9 h-9 rounded-xl flex items-center justify-center bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-[var(--border-gold)] transition-colors"
            >
              <Bell size={15} className="text-[var(--text-secondary)]" />
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[var(--gold)] text-black text-[9px] font-bold rounded-full flex items-center justify-center">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </button>

            <AnimatePresence>
              {open && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-11 w-80 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-deep)] shadow-xl overflow-hidden z-50"
                  style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}
                >
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-card)]">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">Notifications</span>
                    <div className="flex items-center gap-2">
                      {unread > 0 && (
                        <button
                          onClick={() => markAllRead()}
                          className="text-[10px] text-[var(--gold)] hover:opacity-80 transition-opacity"
                        >
                          Tout lire
                        </button>
                      )}
                      <button onClick={() => setOpen(false)}>
                        <X size={13} className="text-[var(--text-muted)]" />
                      </button>
                    </div>
                  </div>

                  <div className="max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="py-8 text-center text-sm text-[var(--text-muted)]">
                        Aucune notification
                      </div>
                    ) : (
                      notifications.slice(0, 8).map(n => (
                        <button
                          key={n.id}
                          onClick={() => markRead(n.id)}
                          className={cn(
                            'w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-[var(--bg-elevated)] transition-colors border-b border-[var(--border-subtle)] last:border-0',
                            !n.read && 'bg-[rgba(212,175,55,0.04)]'
                          )}
                        >
                          <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                            style={{ background: 'var(--bg-elevated)' }}>
                            {NOTIF_ICONS[n.type]}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-[var(--text-primary)] truncate">{n.title}</span>
                              {!n.read && (
                                <span className="w-1.5 h-1.5 rounded-full bg-[var(--gold)] flex-shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-[var(--text-muted)] truncate">{n.body}</p>
                            <p className="text-[10px] text-[var(--text-muted)] mt-0.5 font-mono">{timeAgo(n.createdAt)}</p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>

                  {notifications.length > 0 && (
                    <Link
                      href="/notifications"
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-center py-2.5 text-xs text-[var(--gold)] hover:opacity-80 transition-opacity border-t border-[var(--border-card)]"
                    >
                      Voir tout l'historique →
                    </Link>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </header>
  )
}
