'use client'

import { motion } from 'framer-motion'
import { useOrbitStore } from '@/store/orbit'
import { cn } from '@/lib/utils'
import { ALL_BADGES } from '@/data/missions'

export function BadgesRow() {
  const { profile } = useOrbitStore()
  if (!profile) return null

  const unlockedIds = new Set(profile.badges.filter(b => b.unlocked).map(b => b.id))

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">Badges</h2>
        <span className="text-xs text-[var(--text-muted)] font-mono">
          {unlockedIds.size}/{ALL_BADGES.length}
        </span>
      </div>

      <div className="flex flex-wrap gap-3">
        {ALL_BADGES.map((badge, i) => {
          const unlocked = unlockedIds.has(badge.id)
          return (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04 }}
              title={`${badge.name}: ${badge.description}`}
              className={cn(
                'relative flex flex-col items-center gap-1 p-3 rounded-xl border transition-all cursor-default',
                unlocked
                  ? 'bg-[rgba(212,175,55,0.06)] border-[var(--border-gold)] hover:bg-[rgba(212,175,55,0.12)]'
                  : 'bg-[var(--bg-card)] border-[var(--border-card)] opacity-40 grayscale'
              )}
            >
              <span className="text-2xl">{badge.icon}</span>
              <span className="text-[10px] font-medium text-center leading-tight max-w-[64px]" style={{ color: unlocked ? 'var(--gold)' : 'var(--text-muted)' }}>
                {badge.name}
              </span>
              {unlocked && (
                <div
                  className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[var(--accent-green)]"
                  style={{ boxShadow: '0 0 4px var(--accent-green)' }}
                />
              )}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
