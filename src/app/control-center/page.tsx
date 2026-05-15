'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { TopBar } from '@/components/layout/TopBar'
import { useOrbitStore } from '@/store/orbit'
import { cn, formatPoints } from '@/lib/utils'
import { ProgressRing } from '@/components/ui/ProgressRing'
import type { TaskOwner } from '@/types'
import {
  AlertTriangle, CheckCircle2, Clock, Users, Zap, Trophy,
  Calendar, FileText, ChevronRight, X, ArrowLeft,
} from 'lucide-react'

const SAMPLE_NEWCOMERS = [
  {
    id: 'demo-newcomer',
    name: 'Sophie Laurent',
    role: 'Analyste Patrimoine',
    office: 'Genève',
    startDate: '2025-06-02',
    riseScore: 38,
    orbitPoints: 460,
    status: 'Climbing' as const,
    tasksTotal: 58,
    tasksDone: 18,
    lateTasks: 2,
  },
  {
    id: 'n2',
    name: 'Lucas Martin',
    role: 'Juriste',
    office: 'Luxembourg',
    startDate: '2025-05-19',
    riseScore: 72,
    orbitPoints: 1240,
    status: 'Cruising' as const,
    tasksTotal: 58,
    tasksDone: 41,
    lateTasks: 0,
  },
]

const STATUS_COLORS = {
  Ground: 'var(--status-ground)',
  Climbing: 'var(--status-climbing)',
  Cruising: 'var(--status-cruising)',
  Moon: 'var(--status-moon)',
}

type DrillDown = 'newcomers' | 'manager' | 'it' | 'alerts' | null

export default function ControlCenterPage() {
  const { tasks } = useOrbitStore()
  const [selected, setSelected] = useState(SAMPLE_NEWCOMERS[0].id)
  const [drillDown, setDrillDown] = useState<DrillDown>(null)

  const selectedNewcomer = SAMPLE_NEWCOMERS.find(n => n.id === selected)!

  const pendingByOwner: Record<TaskOwner, typeof tasks> = {
    manager: tasks.filter(t => t.owner === 'manager' && t.status !== 'done'),
    hr: tasks.filter(t => t.owner === 'hr' && t.status !== 'done'),
    it: tasks.filter(t => t.owner === 'it' && t.status !== 'done'),
    buddy: tasks.filter(t => t.owner === 'buddy' && t.status !== 'done'),
    newcomer: tasks.filter(t => t.owner === 'newcomer' && t.status !== 'done'),
    finance: tasks.filter(t => t.owner === 'finance' && t.status !== 'done'),
    system: tasks.filter(t => t.owner === 'system' && t.status !== 'done'),
  }

  const lateTasks = tasks.filter(
    t => t.status !== 'done' && t.targetDate && new Date(t.targetDate) < new Date()
  )

  const kpis = [
    {
      id: 'newcomers' as DrillDown,
      label: 'Newcomers actifs',
      value: SAMPLE_NEWCOMERS.length,
      icon: Users,
      color: 'var(--accent-blue)',
    },
    {
      id: 'manager' as DrillDown,
      label: 'Actions manager',
      value: pendingByOwner.manager.length,
      icon: Clock,
      color: 'var(--accent-purple)',
    },
    {
      id: 'it' as DrillDown,
      label: 'Actions IT',
      value: pendingByOwner.it.length,
      icon: Zap,
      color: 'var(--accent-green)',
    },
    {
      id: 'alerts' as DrillDown,
      label: 'Alertes retard',
      value: lateTasks.length,
      icon: AlertTriangle,
      color: lateTasks.length > 0 ? 'var(--accent-red)' : 'var(--accent-green)',
    },
  ]

  return (
    <>
      <TopBar title="Centre de contrôle" subtitle="Supervision des parcours" />

      <div className="p-6 page-enter space-y-6">
        {/* KPI row — cliquable */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {kpis.map((kpi, i) => (
            <motion.button
              key={kpi.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              onClick={() => setDrillDown(kpi.id)}
              className={cn(
                'card p-5 text-left cursor-pointer hover:border-[rgba(255,255,255,0.2)] transition-all group',
                drillDown === kpi.id && 'border-[var(--border-gold)] bg-[rgba(212,175,55,0.05)]'
              )}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-mono">{kpi.label}</span>
                <kpi.icon size={14} style={{ color: kpi.color }} />
              </div>
              <div className="font-display text-3xl font-bold" style={{ color: kpi.color }}>
                {kpi.value}
              </div>
              <div className="text-[10px] text-[var(--text-muted)] mt-1 group-hover:text-[var(--gold)] transition-colors">
                Voir le détail →
              </div>
            </motion.button>
          ))}
        </div>

        {/* Drill-down panel */}
        <AnimatePresence>
          {drillDown && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="card rounded-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between p-4 border-b border-[var(--border-card)]">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setDrillDown(null)}
                    className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <span className="font-semibold text-sm text-[var(--text-primary)]">
                    {kpis.find(k => k.id === drillDown)?.label}
                  </span>
                </div>
                <button onClick={() => setDrillDown(null)} className="text-[var(--text-muted)] hover:text-[var(--text-secondary)]">
                  <X size={14} />
                </button>
              </div>

              <div className="p-4">
                {drillDown === 'newcomers' && (
                  <div className="space-y-3">
                    {SAMPLE_NEWCOMERS.map(n => (
                      <div key={n.id} className="flex items-center gap-4 p-3 rounded-xl bg-[var(--bg-elevated)]">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[var(--accent-purple)] to-[var(--accent-blue)] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                          {n.name.split(' ').map((w: string) => w[0]).join('')}
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-semibold text-[var(--text-primary)]">{n.name}</div>
                          <div className="text-xs text-[var(--text-muted)]">{n.role} · {n.office} · Arrivée : {n.startDate}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold font-mono" style={{ color: STATUS_COLORS[n.status] }}>{n.status}</div>
                          <div className="text-xs text-[var(--text-muted)] font-mono">{n.tasksDone}/{n.tasksTotal} missions</div>
                        </div>
                        {n.lateTasks > 0 && (
                          <div className="flex items-center gap-1 text-xs text-[var(--accent-red)]">
                            <AlertTriangle size={11} />
                            {n.lateTasks} en retard
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {(drillDown === 'manager' || drillDown === 'it') && (
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {(drillDown === 'manager' ? pendingByOwner.manager : pendingByOwner.it).length === 0 ? (
                      <div className="flex items-center gap-2 py-4 text-[var(--accent-green)] text-sm">
                        <CheckCircle2 size={16} />
                        Aucune action en attente — tout est à jour !
                      </div>
                    ) : (
                      (drillDown === 'manager' ? pendingByOwner.manager : pendingByOwner.it).map(task => (
                        <div key={task.id} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-elevated)]">
                          <Clock size={13} className="text-[var(--status-climbing)] flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm text-[var(--text-primary)] truncate">{task.title}</div>
                            <div className="text-xs text-[var(--text-muted)]">Phase {task.phaseId}</div>
                          </div>
                          {task.targetDate && (
                            <span className="text-[10px] font-mono text-[var(--accent-red)] flex-shrink-0">
                              {task.targetDate}
                            </span>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {drillDown === 'alerts' && (
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {lateTasks.length === 0 ? (
                      <div className="flex items-center gap-2 py-4 text-[var(--accent-green)] text-sm">
                        <CheckCircle2 size={16} />
                        Aucun retard — tout le monde est dans les temps.
                      </div>
                    ) : (
                      lateTasks.map(task => (
                        <div key={task.id} className="flex items-center gap-3 p-3 rounded-xl bg-[rgba(239,68,68,0.06)] border border-[rgba(239,68,68,0.2)]">
                          <AlertTriangle size={13} className="text-[var(--accent-red)] flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm text-[var(--text-primary)] truncate">{task.title}</div>
                            <div className="text-xs text-[var(--text-muted)]">Owner : {task.owner} · Phase {task.phaseId}</div>
                          </div>
                          <span className="text-[10px] font-mono text-[var(--accent-red)] flex-shrink-0">
                            Retard
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Newcomer list */}
          <div className="space-y-3">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">Talent en parcours</h2>
            {SAMPLE_NEWCOMERS.map(n => (
              <button
                key={n.id}
                onClick={() => setSelected(n.id)}
                className={cn(
                  'w-full text-left p-4 rounded-xl border transition-all',
                  selected === n.id
                    ? 'bg-[rgba(212,175,55,0.08)] border-[var(--border-gold)]'
                    : 'bg-[var(--bg-card)] border-[var(--border-card)] hover:border-[rgba(255,255,255,0.15)]'
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[var(--accent-purple)] to-[var(--accent-blue)] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                    {n.name.split(' ').map((w: string) => w[0]).join('')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] truncate">{n.name}</div>
                    <div className="text-xs text-[var(--text-muted)] truncate">{n.role} · {n.office}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-xs font-bold font-mono" style={{ color: STATUS_COLORS[n.status] }}>
                      {n.status}
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] font-mono">{n.riseScore}%</span>
                  </div>
                </div>
                {n.lateTasks > 0 && (
                  <div className="mt-2 flex items-center gap-1 text-xs text-[var(--accent-red)]">
                    <AlertTriangle size={11} />
                    {n.lateTasks} tâche{n.lateTasks > 1 ? 's' : ''} en retard
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* Selected newcomer detail */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              {selectedNewcomer.name}
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <div className="card-gold p-5 rounded-2xl flex items-center gap-4">
                <ProgressRing
                  value={selectedNewcomer.riseScore}
                  size={80}
                  strokeWidth={5}
                  color={STATUS_COLORS[selectedNewcomer.status]}
                >
                  <span className="font-display text-xl font-bold" style={{ color: STATUS_COLORS[selectedNewcomer.status] }}>
                    {selectedNewcomer.riseScore}
                  </span>
                </ProgressRing>
                <div>
                  <div className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-mono mb-1">Rise Score</div>
                  <div className="font-bold text-lg" style={{ color: STATUS_COLORS[selectedNewcomer.status] }}>
                    {selectedNewcomer.status}
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    <Zap size={11} className="text-[var(--gold)]" />
                    <span className="text-xs font-mono text-[var(--gold)]">{formatPoints(selectedNewcomer.orbitPoints)} pts</span>
                  </div>
                </div>
              </div>

              <div className="card p-5 rounded-2xl">
                <div className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-mono mb-3">Progression</div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--text-secondary)]">Missions</span>
                    <span className="font-mono font-bold text-[var(--text-primary)]">
                      {selectedNewcomer.tasksDone}/{selectedNewcomer.tasksTotal}
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${(selectedNewcomer.tasksDone / selectedNewcomer.tasksTotal) * 100}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-sm mt-3">
                    <span className="text-[var(--text-secondary)]">Arrivée</span>
                    <span className="font-mono text-[var(--text-primary)]">{selectedNewcomer.startDate}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions en attente du manager */}
            <div className="card p-5 rounded-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm text-[var(--text-primary)]">Actions manager en attente</h3>
                <span className="text-xs text-[var(--text-muted)] font-mono">
                  {pendingByOwner.manager.length} actions
                </span>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {pendingByOwner.manager.slice(0, 8).map(task => (
                  <div key={task.id} className="flex items-center gap-3 py-1.5">
                    <Clock size={13} className="text-[var(--status-climbing)] flex-shrink-0" />
                    <span className="text-sm text-[var(--text-secondary)] flex-1 truncate">{task.title}</span>
                    <span className="text-[10px] text-[var(--text-muted)] font-mono flex-shrink-0">
                      Phase {task.phaseId}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick links */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Rapport DISC', icon: FileText, href: `/profil` },
                { label: 'Rise IQ Report', href: `/profil`, icon: Trophy },
                { label: 'Points buddy', icon: Calendar, href: `/profil` },
                { label: 'Dossier PE', icon: CheckCircle2, href: `/workflow?room=10` },
              ].map(item => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex items-center gap-2 p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-[var(--border-gold)] transition-colors group"
                >
                  <item.icon size={14} className="text-[var(--gold)]" />
                  <span className="text-sm text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
                    {item.label}
                  </span>
                  <ChevronRight size={12} className="ml-auto text-[var(--text-muted)]" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
