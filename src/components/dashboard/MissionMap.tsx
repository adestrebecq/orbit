'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useOrbitStore } from '@/store/orbit'
import { cn } from '@/lib/utils'
import { Lock, CheckCircle, ChevronRight } from 'lucide-react'

export function MissionMap() {
  const { rooms } = useOrbitStore()

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">Salles de missions</h2>
        <span className="text-xs text-[var(--text-muted)] font-mono">
          {rooms.filter(r => r.completed).length}/{rooms.length} complétées
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {rooms.map((room, idx) => (
          <motion.div
            key={room.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.05 }}
          >
            <RoomCard room={room} index={idx} />
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function RoomCard({ room, index }: { room: ReturnType<typeof useOrbitStore.getState>['rooms'][0], index: number }) {
  const isLocked = !room.unlocked

  const content = (
    <div
      className={cn(
        'group relative flex items-center gap-4 p-4 rounded-xl border transition-all duration-200',
        isLocked
          ? 'room-locked bg-[var(--bg-card)] border-[var(--border-card)]'
          : room.completed
          ? 'bg-[rgba(16,185,129,0.05)] border-[rgba(16,185,129,0.2)] hover:border-[rgba(16,185,129,0.4)]'
          : room.inProgress
          ? 'room-in-progress bg-[rgba(212,175,55,0.06)] border-[var(--border-gold)] hover:bg-[rgba(212,175,55,0.1)]'
          : 'bg-[var(--bg-card)] border-[var(--border-card)] hover:border-[rgba(255,255,255,0.15)] hover:bg-[var(--bg-elevated)]'
      )}
    >
      {/* Room number */}
      <div
        className={cn(
          'w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono font-bold flex-shrink-0',
          room.completed
            ? 'bg-[var(--accent-green)] text-white'
            : room.inProgress
            ? 'bg-[var(--gold)] text-black'
            : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
        )}
      >
        {isLocked ? <Lock size={12} /> : room.completed ? <CheckCircle size={14} /> : index + 1}
      </div>

      {/* Icon */}
      <div className="text-2xl flex-shrink-0">{room.icon}</div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-[var(--text-primary)] truncate">{room.name}</span>
          {room.inProgress && (
            <span className="px-1.5 py-0.5 bg-[var(--gold)] text-black text-[9px] font-bold rounded uppercase tracking-wide flex-shrink-0">
              En cours
            </span>
          )}
        </div>
        <div className="text-xs text-[var(--text-muted)] truncate mt-0.5">{room.subtitle}</div>

        {/* Progress bar */}
        {room.unlocked && (
          <div className="mt-2 progress-bar">
            <motion.div
              className="progress-fill"
              style={{
                background: room.completed
                  ? 'var(--accent-green)'
                  : 'linear-gradient(90deg, var(--gold-dark), var(--gold-light))',
              }}
              initial={{ width: 0 }}
              animate={{ width: `${room.completionPercent}%` }}
              transition={{ duration: 0.8, delay: 0.2 }}
            />
          </div>
        )}
      </div>

      {/* Completion % */}
      <div className="flex-shrink-0 flex items-center gap-2">
        <span
          className={cn(
            'text-xs font-mono font-bold',
            room.completed ? 'text-[var(--accent-green)]' : 'text-[var(--text-muted)]'
          )}
        >
          {room.completionPercent}%
        </span>
        {!isLocked && <ChevronRight size={14} className="text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] transition-colors" />}
      </div>
    </div>
  )

  if (isLocked) return content
  return (
    <Link href={`/workflow?room=${room.id}`} className="block">
      {content}
    </Link>
  )
}
