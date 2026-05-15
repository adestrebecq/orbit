'use client'

import { motion } from 'framer-motion'
import { TopBar } from '@/components/layout/TopBar'
import { useOrbitStore } from '@/store/orbit'
import { cn } from '@/lib/utils'
import { Bell, CheckCircle2, Trophy, Zap, Star, AlertCircle, CheckCheck, Trash2 } from 'lucide-react'
import type { Notification } from '@/types'

const NOTIF_ICONS: Record<Notification['type'], { icon: React.ReactNode; color: string }> = {
  badge: { icon: <Trophy size={14} />, color: 'var(--gold)' },
  points: { icon: <Zap size={14} />, color: 'var(--gold)' },
  task: { icon: <CheckCircle2 size={14} />, color: 'var(--accent-green)' },
  message: { icon: <Star size={14} />, color: 'var(--accent-purple)' },
  alert: { icon: <AlertCircle size={14} />, color: 'var(--accent-red)' },
}

function groupByDate(notifications: Notification[]) {
  const groups: { label: string; items: Notification[] }[] = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const yesterday = new Date(today.getTime() - 86400000)
  const weekAgo = new Date(today.getTime() - 7 * 86400000)

  const todayItems = notifications.filter(n => new Date(n.createdAt) >= today)
  const yesterdayItems = notifications.filter(n => {
    const d = new Date(n.createdAt)
    return d >= yesterday && d < today
  })
  const weekItems = notifications.filter(n => {
    const d = new Date(n.createdAt)
    return d >= weekAgo && d < yesterday
  })
  const olderItems = notifications.filter(n => new Date(n.createdAt) < weekAgo)

  if (todayItems.length) groups.push({ label: "Aujourd'hui", items: todayItems })
  if (yesterdayItems.length) groups.push({ label: 'Hier', items: yesterdayItems })
  if (weekItems.length) groups.push({ label: 'Cette semaine', items: weekItems })
  if (olderItems.length) groups.push({ label: 'Plus ancien', items: olderItems })

  return groups
}

function timeAgo(date: string): string {
  const diff = Date.now() - new Date(date).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "à l'instant"
  if (mins < 60) return `il y a ${mins} min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `il y a ${hours}h`
  return new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
}

export default function NotificationsPage() {
  const { notifications, markRead, markAllRead, clearAll } = useOrbitStore()
  const unread = notifications.filter(n => !n.read).length
  const groups = groupByDate(notifications)

  return (
    <>
      <TopBar
        title="Notifications"
        subtitle={unread > 0 ? `${unread} non lue${unread > 1 ? 's' : ''}` : 'Tout est à jour'}
      />

      <div className="p-6 page-enter max-w-2xl">
        {/* Actions */}
        {notifications.length > 0 && (
          <div className="flex items-center justify-between mb-5">
            <span className="text-sm text-[var(--text-muted)]">
              {notifications.length} notification{notifications.length > 1 ? 's' : ''}
            </span>
            <div className="flex items-center gap-2">
              {unread > 0 && (
                <button
                  onClick={() => markAllRead()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-[var(--text-secondary)] hover:text-[var(--gold)] border border-[var(--border-card)] hover:border-[var(--border-gold)] transition-all"
                >
                  <CheckCheck size={12} />
                  Tout marquer comme lu
                </button>
              )}
              <button
                onClick={() => clearAll()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-[var(--text-secondary)] hover:text-[var(--accent-red)] border border-[var(--border-card)] hover:border-[rgba(239,68,68,0.3)] transition-all"
              >
                <Trash2 size={12} />
                Effacer tout
              </button>
            </div>
          </div>
        )}

        {notifications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-12 rounded-2xl text-center"
          >
            <div className="w-12 h-12 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center mx-auto mb-4">
              <Bell size={20} className="text-[var(--text-muted)]" />
            </div>
            <h3 className="font-semibold text-[var(--text-secondary)] mb-1">Aucune notification</h3>
            <p className="text-sm text-[var(--text-muted)]">
              Complète des missions pour gagner des points et débloquer des badges.
            </p>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {groups.map(group => (
              <div key={group.label}>
                <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider mb-3">
                  {group.label}
                </div>
                <div className="card rounded-2xl overflow-hidden divide-y divide-[var(--border-subtle)]">
                  {group.items.map((n, i) => {
                    const cfg = NOTIF_ICONS[n.type]
                    return (
                      <motion.button
                        key={n.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 }}
                        onClick={() => markRead(n.id)}
                        className={cn(
                          'w-full flex items-start gap-4 px-5 py-4 text-left hover:bg-[var(--bg-elevated)] transition-colors',
                          !n.read && 'bg-[rgba(212,175,55,0.03)]'
                        )}
                      >
                        <div
                          className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                          style={{ background: `${cfg.color}18`, color: cfg.color }}
                        >
                          {cfg.icon}
                        </div>

                        <div className="flex-1 min-w-0 text-left">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[var(--text-primary)]">{n.title}</span>
                            {!n.read && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[var(--gold)] flex-shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">{n.body}</p>
                          <p className="text-[10px] text-[var(--text-muted)] mt-1 font-mono">{timeAgo(n.createdAt)}</p>
                        </div>

                        {n.read && (
                          <CheckCircle2 size={13} className="text-[var(--text-muted)] flex-shrink-0 mt-1" />
                        )}
                      </motion.button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
