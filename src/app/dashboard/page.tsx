'use client'

import { motion } from 'framer-motion'
import { TopBar } from '@/components/layout/TopBar'
import { RiseScoreCard } from '@/components/dashboard/RiseScoreCard'
import { MissionMap } from '@/components/dashboard/MissionMap'
import { BadgesRow } from '@/components/dashboard/BadgesRow'
import { CommanderBanner } from '@/components/dashboard/CommanderBanner'
import { useOrbitStore } from '@/store/orbit'
import { getDaysUntil } from '@/lib/utils'
import { Calendar, Rocket, Monitor, Package, Truck, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'
import type { PCStatus } from '@/types'

const PC_STATUS_ICONS: Record<PCStatus, React.ReactNode> = {
  ordered: <Package size={15} className="text-[var(--accent-blue)]" />,
  preparing: <Monitor size={15} className="text-[var(--status-climbing)]" />,
  shipped: <Truck size={15} className="text-[var(--accent-purple)]" />,
  delivered: <CheckCircle2 size={15} className="text-[var(--accent-green)]" />,
}

const PC_STATUS_LABELS: Record<PCStatus, string> = {
  ordered: 'Commandé',
  preparing: 'En préparation',
  shipped: 'Expédié',
  delivered: 'Livré',
}

export default function DashboardPage() {
  const { profile, tasks, rooms, pcTracker } = useOrbitStore()

  const inProgressTasks = tasks.filter(t => t.owner === 'newcomer' && (t.status === 'in_progress' || t.status === 'todo')).slice(0, 3)
  const currentRoom = rooms.find(r => r.inProgress) ?? rooms.find(r => r.unlocked && !r.completed)
  const daysUntilStart = profile?.startDate ? getDaysUntil(profile.startDate) : 0

  return (
    <>
      <TopBar
        title={profile ? `Bienvenue, ${profile.firstName}` : 'Mission Control'}
        subtitle="Orbit — Rise Family Office"
      />

      <div className="p-6 page-enter">
        {/* Commander message */}
        <CommanderBanner />

        {/* Pre-arrival countdown */}
        {daysUntilStart > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card p-5 mb-6 flex items-center gap-4 bg-gradient-to-r from-[rgba(99,102,241,0.08)] to-[rgba(59,130,246,0.04)] border-[rgba(99,102,241,0.2)]"
          >
            <div className="w-12 h-12 rounded-xl bg-[rgba(99,102,241,0.15)] flex items-center justify-center flex-shrink-0">
              <Calendar size={22} className="text-[var(--accent-purple)]" />
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-[var(--text-primary)]">
                J–{daysUntilStart}
              </div>
              <p className="text-sm text-[var(--text-secondary)]">
                Ta mission démarre dans {daysUntilStart} jour{daysUntilStart > 1 ? 's' : ''}. Prépare-toi.
              </p>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left: Rise Score + current mission CTA + extras */}
          <div className="space-y-5">
            <RiseScoreCard />

            {/* PC Tracker widget */}
            {pcTracker.status !== 'delivered' && (
              <Link href="/profil">
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  className="card p-4 cursor-pointer group hover:border-[var(--border-gold)] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[var(--bg-elevated)] flex items-center justify-center flex-shrink-0">
                      {PC_STATUS_ICONS[pcTracker.status]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-[var(--text-muted)] font-mono uppercase tracking-wider">Ton équipement</div>
                      <div className="text-sm font-semibold text-[var(--text-primary)]">
                        {PC_STATUS_LABELS[pcTracker.status]}
                      </div>
                      {pcTracker.model && (
                        <div className="text-xs text-[var(--text-muted)] truncate">{pcTracker.model}</div>
                      )}
                    </div>
                    <div className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{
                        backgroundColor: 'var(--status-climbing)',
                        boxShadow: '0 0 6px var(--status-climbing)',
                      }}
                    />
                  </div>
                </motion.div>
              </Link>
            )}

            {/* Current room CTA */}
            {currentRoom && (
              <Link href={`/workflow?room=${currentRoom.id}`}>
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  className="card p-5 cursor-pointer group hover:border-[var(--border-gold)] transition-colors"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="text-3xl">{currentRoom.icon}</div>
                    <div>
                      <div className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-mono">
                        Salle en cours
                      </div>
                      <div className="font-semibold text-[var(--text-primary)]">{currentRoom.name}</div>
                    </div>
                  </div>
                  <div className="progress-bar mb-2">
                    <motion.div
                      className="progress-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${currentRoom.completionPercent}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>{currentRoom.completionPercent}% complétée</span>
                    <span className="text-[var(--gold)] group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                      Continuer <Rocket size={11} />
                    </span>
                  </div>
                </motion.div>
              </Link>
            )}

            {/* Next tasks quick-view */}
            {inProgressTasks.length > 0 && (
              <div className="card p-5">
                <div className="text-xs font-mono text-[var(--text-muted)] uppercase tracking-wider mb-3">
                  Prochaines actions
                </div>
                <div className="space-y-2">
                  {inProgressTasks.map(task => (
                    <div key={task.id} className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-[var(--gold)] flex-shrink-0" />
                      <span className="text-sm text-[var(--text-secondary)] truncate">{task.title}</span>
                      {task.points > 0 && (
                        <span className="text-[10px] font-mono text-[var(--gold)] ml-auto flex-shrink-0">
                          +{task.points}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                <Link
                  href="/next-mission"
                  className="mt-3 flex items-center gap-1 text-xs text-[var(--gold)] hover:opacity-80 transition-opacity"
                >
                  Voir la prochaine mission <Rocket size={11} />
                </Link>
              </div>
            )}
          </div>

          {/* Right: Mission Map */}
          <div className="xl:col-span-2">
            <MissionMap />
          </div>
        </div>

        {/* Badges section */}
        <div className="mt-8">
          <BadgesRow />
        </div>
      </div>
    </>
  )
}
