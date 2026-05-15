'use client'

import { motion } from 'framer-motion'
import { ProgressRing } from '@/components/ui/ProgressRing'
import { useOrbitStore } from '@/store/orbit'
import { getRiseScoreStatus, formatPoints } from '@/lib/utils'
import { Zap, Trophy, Star } from 'lucide-react'

const STATUS_COLORS: Record<string, string> = {
  Ground: 'var(--status-ground)',
  Climbing: 'var(--status-climbing)',
  Cruising: 'var(--status-cruising)',
  Moon: 'var(--status-moon)',
}

export function RiseScoreCard() {
  const { profile, tasks } = useOrbitStore()
  if (!profile) return null

  const scoreStatus = getRiseScoreStatus(profile.riseScore)
  const color = STATUS_COLORS[profile.status] ?? 'var(--gold)'
  const myTasks = tasks.filter(t => t.owner === 'newcomer')
  const doneTasks = myTasks.filter(t => t.status === 'done').length
  const totalTasks = myTasks.length
  const unlockedBadges = profile.badges.filter(b => b.unlocked).length

  return (
    <div className="card-gold p-6 rounded-2xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">Rise Score</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">Ta progression globale</p>
        </div>
        <div
          className="px-3 py-1 rounded-full text-xs font-bold font-mono uppercase tracking-wider"
          style={{ backgroundColor: `${color}20`, color, border: `1px solid ${color}40` }}
        >
          {profile.status}
        </div>
      </div>

      <div className="flex items-center gap-8">
        {/* Ring */}
        <ProgressRing value={profile.riseScore} size={120} strokeWidth={7} color={color}>
          <div className="text-center">
            <div className="font-display text-3xl font-bold" style={{ color }}>
              {profile.riseScore}
            </div>
            <div className="text-[10px] text-[var(--text-muted)] font-mono">/ 100</div>
          </div>
        </ProgressRing>

        {/* Stats */}
        <div className="flex-1 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <Zap size={14} className="text-[var(--gold)]" />
              Orbit Points
            </div>
            <span className="font-mono font-bold text-[var(--gold)]">{formatPoints(profile.orbitPoints)}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <Star size={14} className="text-[var(--accent-purple)]" />
              Missions
            </div>
            <span className="font-mono font-bold text-[var(--text-primary)]">
              {doneTasks}<span className="text-[var(--text-muted)]">/{totalTasks}</span>
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <Trophy size={14} className="text-[var(--accent-green)]" />
              Badges
            </div>
            <span className="font-mono font-bold text-[var(--text-primary)]">
              {unlockedBadges}<span className="text-[var(--text-muted)]">/11</span>
            </span>
          </div>

          {/* Mini progress to next status */}
          {profile.status !== 'Moon' && (
            <div className="pt-1">
              <div className="flex justify-between text-[10px] text-[var(--text-muted)] mb-1">
                <span>Prochain : {scoreStatus.nextLabel}</span>
                <span className="font-mono">{scoreStatus.nextThreshold - profile.riseScore} pts</span>
              </div>
              <div className="progress-bar">
                <motion.div
                  className="progress-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${profile.riseScore}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
