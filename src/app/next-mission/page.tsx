'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TopBar } from '@/components/layout/TopBar'
import { useOrbitStore } from '@/store/orbit'
import { MISSION_ROOMS, PHASE_NAMES } from '@/data/missions'
import { Rocket, Zap, ChevronRight, CheckCircle, Shield, Trophy } from 'lucide-react'
import { cn } from '@/lib/utils'
async function triggerConfetti() {
  if (typeof window === 'undefined') return
  try {
    const { default: c } = await import('canvas-confetti')
    c({ particleCount: 100, spread: 70, colors: ['#d4af37', '#f0d060', '#8b5cf6', '#ffffff'] })
  } catch {}
}

export default function NextMissionPage() {
  const { profile, tasks, rooms, completeTask } = useOrbitStore()
  const [justCompleted, setJustCompleted] = useState<string | null>(null)

  const nextTask = tasks.find(
    t => (t.status === 'todo' || t.status === 'in_progress') && t.owner === 'newcomer'
  )
  const currentRoom = nextTask ? rooms.find(r => r.id === nextTask.roomId) : null
  const completedToday = tasks.filter(
    t => t.status === 'done' && t.completedAt &&
      new Date(t.completedAt).toDateString() === new Date().toDateString()
  )

  async function handleComplete() {
    if (!nextTask) return
    setJustCompleted(nextTask.id)
    completeTask(nextTask.id)
    await triggerConfetti()
    setTimeout(() => setJustCompleted(null), 2000)
  }

  return (
    <>
      <TopBar
        title="Prochaine mission"
        subtitle="Concentre-toi sur une seule action"
      />

      <div className="p-6 page-enter flex flex-col items-center">
        <div className="w-full max-w-lg">

          {/* Completed today strip */}
          {completedToday.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 mb-6 px-4 py-2.5 rounded-xl bg-[rgba(16,185,129,0.08)] border border-[rgba(16,185,129,0.2)]"
            >
              <Trophy size={14} className="text-[var(--accent-green)]" />
              <span className="text-sm text-[var(--text-secondary)]">
                <span className="text-[var(--accent-green)] font-semibold">{completedToday.length}</span>{' '}
                mission{completedToday.length > 1 ? 's' : ''} accomplie{completedToday.length > 1 ? 's' : ''} aujourd&apos;hui
              </span>
            </motion.div>
          )}

          <AnimatePresence mode="wait">
            {nextTask && currentRoom ? (
              <motion.div
                key={nextTask.id}
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -20 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-5"
              >
                {/* Room context */}
                <div className="flex items-center gap-3 p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)]">
                  <div className="text-4xl">{currentRoom.icon}</div>
                  <div>
                    <div className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-mono">
                      Salle {currentRoom.id} · Phase {nextTask.phaseId}
                    </div>
                    <div className="font-semibold text-[var(--text-primary)]">{currentRoom.name}</div>
                    <div className="text-sm text-[var(--text-secondary)]">{PHASE_NAMES[nextTask.phaseId]}</div>
                  </div>
                </div>

                {/* Main mission card */}
                <div
                  className="card-gold p-8 rounded-2xl text-center"
                  style={{ boxShadow: justCompleted ? 'var(--glow-gold)' : 'none', transition: 'box-shadow 0.3s' }}
                >
                  <div className="text-xs font-mono tracking-widest text-[var(--gold)] uppercase mb-4">
                    Mission en cours
                  </div>

                  <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] mb-3 leading-tight">
                    {nextTask.title}
                  </h2>

                  {nextTask.description && (
                    <p className="text-sm text-[var(--text-secondary)] mb-6 leading-relaxed">
                      {nextTask.description}
                    </p>
                  )}

                  {nextTask.points > 0 && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[rgba(212,175,55,0.1)] border border-[var(--border-gold)] mb-6">
                      <Zap size={13} className="text-[var(--gold)]" />
                      <span className="text-sm font-bold text-[var(--gold)]">+{nextTask.points} Orbit Points</span>
                    </div>
                  )}

                  {/* Complete button */}
                  <AnimatePresence mode="wait">
                    {justCompleted === nextTask.id ? (
                      <motion.div
                        key="done"
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="flex items-center justify-center gap-2 py-4"
                      >
                        <CheckCircle size={32} className="text-[var(--accent-green)]" />
                        <span className="font-display text-xl font-bold text-[var(--accent-green)]">Mission accomplie !</span>
                      </motion.div>
                    ) : (
                      <motion.button
                        key="cta"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        onClick={handleComplete}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full flex items-center justify-center gap-2 py-4 px-8 bg-gradient-to-r from-[var(--gold-dark)] to-[var(--gold)] text-black font-bold rounded-xl text-base transition-all"
                        style={{ boxShadow: 'var(--glow-gold)' }}
                      >
                        <Rocket size={18} />
                        Marquer comme accomplie
                        <ChevronRight size={16} />
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>

                {/* Commander hint */}
                <div className="commander-frame p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--gold)] to-[var(--copper)] flex items-center justify-center flex-shrink-0">
                      <Shield size={14} className="text-black" />
                    </div>
                    <div>
                      <div className="text-[10px] font-mono text-[var(--gold)] uppercase tracking-widest mb-1">
                        Le Commandant
                      </div>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {profile ? `${profile.firstName}, ` : ''}chaque mission accomplie te rapproche de la Lune.
                        Reste concentré(e) sur l&apos;essentiel.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="complete"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="card-gold p-12 rounded-2xl text-center"
              >
                <div className="text-6xl mb-4">🌙</div>
                <h2 className="font-display text-3xl font-bold text-gold-gradient mb-3">Moon Walker</h2>
                <p className="text-[var(--text-secondary)]">
                  Toutes tes missions sont accomplies. Bienvenue dans l&apos;orbite Rise.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  )
}
