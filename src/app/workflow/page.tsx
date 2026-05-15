'use client'

import { useState, Suspense, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { TopBar } from '@/components/layout/TopBar'
import { useOrbitStore } from '@/store/orbit'
import { MISSION_ROOMS, PHASE_NAMES } from '@/data/missions'
import { cn } from '@/lib/utils'
import type { Task, TaskOwner, TaskStatus } from '@/types'
import Link from 'next/link'
import {
  ChevronDown, ChevronRight, CheckCircle2, Circle, Clock,
  AlertCircle, Filter, Zap, Upload, FileCheck, Eye, BookOpen,
} from 'lucide-react'

const OWNER_LABELS: Record<TaskOwner, string> = {
  newcomer: 'Moi',
  manager: 'Manager',
  hr: 'RH',
  it: 'IT',
  buddy: 'Buddy',
  finance: 'Finance',
  system: 'Système',
}

const OWNER_COLORS: Record<TaskOwner, string> = {
  newcomer: 'var(--gold)',
  manager: 'var(--accent-purple)',
  hr: 'var(--accent-blue)',
  it: 'var(--accent-green)',
  buddy: 'var(--status-climbing)',
  finance: 'var(--copper)',
  system: 'var(--text-muted)',
}

const STATUS_ICONS: Record<TaskStatus, React.ReactNode> = {
  done: <CheckCircle2 size={16} className="text-[var(--accent-green)]" />,
  in_progress: <Clock size={16} className="text-[var(--status-climbing)]" />,
  todo: <Circle size={16} className="text-[var(--text-muted)]" />,
  blocked: <AlertCircle size={16} className="text-[var(--accent-red)]" />,
}

// The current user role — in production this comes from auth context
const CURRENT_ROLE: 'newcomer' | 'manager' | 'admin' = 'newcomer'

function WorkflowContent() {
  const searchParams = useSearchParams()
  const focusRoom = searchParams.get('room') ? parseInt(searchParams.get('room')!) : null

  const { tasks, rooms, completeTask, uploadFile } = useOrbitStore()

  const [expandedRooms, setExpandedRooms] = useState<Set<number>>(
    new Set(focusRoom ? [focusRoom] : rooms.filter(r => r.inProgress || r.unlocked).map(r => r.id).slice(0, 3))
  )
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all')

  function toggleRoom(id: number) {
    setExpandedRooms(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  // For newcomers: only show their own tasks. Managers/admins see everything.
  function visibleTasks(roomId: number, phaseId: number) {
    return tasks.filter(t => {
      if (t.roomId !== roomId || t.phaseId !== phaseId) return false
      if (CURRENT_ROLE === 'newcomer' && t.owner !== 'newcomer') return false
      if (filterStatus !== 'all' && t.status !== filterStatus) return false
      return true
    })
  }

  function phaseIds(roomId: number) {
    return MISSION_ROOMS.find(r => r.id === roomId)?.phases ?? []
  }

  // Check if all visible tasks in a phase are done (used to hide completed phases)
  function isPhaseFullyDone(roomId: number, phaseId: number) {
    const all = tasks.filter(t =>
      t.roomId === roomId &&
      t.phaseId === phaseId &&
      (CURRENT_ROLE !== 'newcomer' || t.owner === 'newcomer')
    )
    return all.length > 0 && all.every(t => t.status === 'done')
  }

  return (
    <>
      <TopBar
        title="Workflow"
        subtitle={
          CURRENT_ROLE === 'newcomer'
            ? 'Tes missions — ' + tasks.filter(t => t.owner === 'newcomer' && t.status === 'done').length + '/' + tasks.filter(t => t.owner === 'newcomer').length + ' accomplies'
            : 'Les 20 phases du parcours'
        }
      />

      <div className="p-6 page-enter">
        {/* Filters */}
        <div className="flex items-center gap-3 mb-6 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <Filter size={12} />
            Afficher :
          </div>
          {(['all', 'todo', 'in_progress', 'done'] as const).map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={cn(
                'px-3 py-1 rounded-full text-xs font-medium border transition-all',
                filterStatus === status
                  ? 'bg-[rgba(212,175,55,0.15)] text-[var(--gold)] border-[var(--border-gold)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-card)] hover:border-[var(--border-gold)]'
              )}
            >
              {status === 'all' ? 'Tout' : status === 'todo' ? 'À faire' : status === 'in_progress' ? 'En cours' : 'Terminé'}
            </button>
          ))}
        </div>

        {/* Rooms accordion */}
        <div className="space-y-3">
          {rooms.map(room => {
            const expanded = expandedRooms.has(room.id)
            const phases = phaseIds(room.id)

            // Count how many phases have visible tasks after filter
            const visiblePhases = phases.filter(phaseId => {
              const tv = visibleTasks(room.id, phaseId)
              if (filterStatus !== 'all' && filterStatus !== 'done' && isPhaseFullyDone(room.id, phaseId)) return false
              return tv.length > 0
            })

            if (visiblePhases.length === 0) return null

            return (
              <motion.div
                key={room.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: room.id * 0.03 }}
                className={cn(
                  'rounded-2xl border overflow-hidden',
                  room.completed
                    ? 'border-[rgba(16,185,129,0.2)]'
                    : room.inProgress
                    ? 'border-[var(--border-gold)]'
                    : 'border-[var(--border-card)]'
                )}
              >
                {/* Room header */}
                <button
                  onClick={() => toggleRoom(room.id)}
                  className={cn(
                    'w-full flex items-center gap-4 p-4 text-left transition-colors hover:bg-[var(--bg-elevated)] cursor-pointer',
                    expanded ? 'bg-[var(--bg-elevated)]' : 'bg-[var(--bg-card)]'
                  )}
                >
                  <div className="text-xl flex-shrink-0">{room.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-[var(--text-primary)]">{room.name}</span>
                      {room.inProgress && (
                        <span className="px-1.5 py-0.5 bg-[var(--gold)] text-black text-[9px] font-bold rounded uppercase tracking-wide">
                          En cours
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <div className="progress-bar flex-1 max-w-[120px]">
                        <div className="progress-fill" style={{ width: `${room.completionPercent}%` }} />
                      </div>
                      <span className="text-xs text-[var(--text-muted)] font-mono">{room.completionPercent}%</span>
                    </div>
                  </div>
                  {expanded
                    ? <ChevronDown size={16} className="text-[var(--text-muted)]" />
                    : <ChevronRight size={16} className="text-[var(--text-muted)]" />
                  }
                </button>

                {/* Tasks */}
                <AnimatePresence>
                  {expanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <div className="border-t border-[var(--border-card)]">
                        {phases.map(phaseId => {
                          const phaseTasks = visibleTasks(room.id, phaseId)
                          // Hide fully-done phases when filtering for active work
                          if (phaseTasks.length === 0) return null
                          if (filterStatus !== 'all' && filterStatus !== 'done' && isPhaseFullyDone(room.id, phaseId)) return null

                          return (
                            <div key={phaseId} className="border-b border-[var(--border-subtle)] last:border-0">
                              <div className="px-4 py-2 bg-[rgba(255,255,255,0.02)] flex items-center gap-2">
                                <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase tracking-wider">
                                  Phase {phaseId}
                                </span>
                                <span className="text-[11px] text-[var(--text-secondary)] font-medium">
                                  {PHASE_NAMES[phaseId]}
                                </span>
                              </div>
                              {phaseTasks.map(task => (
                                <TaskRow
                                  key={task.id}
                                  task={task}
                                  onComplete={completeTask}
                                  onUpload={uploadFile}
                                />
                              ))}
                            </div>
                          )
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>
      </div>
    </>
  )
}

function getTimingInfo(targetDate?: string): { label: string; color: string } | null {
  if (!targetDate) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(targetDate)
  due.setHours(0, 0, 0, 0)
  const days = Math.floor((due.getTime() - today.getTime()) / 86400000)
  if (days > 7) return null
  if (days > 0) return { label: `dans ${days}j`, color: days <= 3 ? 'var(--status-climbing)' : 'var(--accent-green)' }
  if (days === 0) return { label: "Aujourd'hui", color: 'var(--status-climbing)' }
  return { label: `${Math.abs(days)}j de retard`, color: 'var(--accent-red)' }
}

function TaskRow({
  task,
  onComplete,
  onUpload,
}: {
  task: Task
  onComplete: (id: string) => void
  onUpload: (id: string, fileName: string) => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const isDone = task.status === 'done'
  const canAct = task.owner === 'newcomer' && !isDone
  const timing = !isDone && task.required ? getTimingInfo(task.targetDate) : null

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) onUpload(task.id, file.name)
  }

  return (
    <motion.div
      layout
      className={cn(
        'flex items-center gap-3 px-4 py-3 border-b border-[var(--border-subtle)] last:border-0 transition-colors',
        isDone ? 'opacity-60' : 'hover:bg-[var(--bg-hover)]'
      )}
    >
      {/* Status icon — only manual complete for non-upload tasks */}
      {!task.requiresUpload ? (
        <button
          onClick={() => canAct && onComplete(task.id)}
          disabled={!canAct}
          className={cn('flex-shrink-0 transition-transform', canAct && 'hover:scale-110 cursor-pointer')}
          title={canAct ? 'Marquer comme accomplie' : undefined}
        >
          {STATUS_ICONS[task.status]}
        </button>
      ) : (
        <div className="flex-shrink-0">
          {isDone
            ? <FileCheck size={16} className="text-[var(--accent-green)]" />
            : <Circle size={16} className="text-[var(--text-muted)]" />
          }
        </div>
      )}

      {/* Title */}
      <span className={cn('flex-1 text-sm', isDone ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]')}>
        {task.title}
        {task.uploadedFile && (
          <span className="ml-2 text-[10px] text-[var(--accent-green)] font-mono">
            ✓ {task.uploadedFile}
          </span>
        )}
      </span>

      {/* Timing badge */}
      {timing && (
        <span
          className="flex-shrink-0 text-[10px] font-mono px-2 py-0.5 rounded-full border"
          style={{
            color: timing.color,
            borderColor: timing.color,
            backgroundColor: `color-mix(in srgb, ${timing.color} 12%, transparent)`,
          }}
        >
          {timing.label}
        </span>
      )}

      {/* Points */}
      {task.points > 0 && (
        <div className="flex items-center gap-1 flex-shrink-0">
          <Zap size={10} className="text-[var(--gold)]" />
          <span className="text-[10px] font-mono text-[var(--gold)]">{task.points}</span>
        </div>
      )}

      {/* Upload button for document tasks */}
      {task.requiresUpload && canAct && (
        <>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileChange}
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-[rgba(212,175,55,0.1)] text-[var(--gold)] border border-[var(--border-gold)] hover:bg-[rgba(212,175,55,0.2)] transition-all flex-shrink-0"
          >
            <Upload size={11} />
            Déposer
          </button>
        </>
      )}

      {/* Quiz button */}
      {task.quizUrl && canAct && (
        <Link
          href={task.quizUrl}
          className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-[rgba(99,102,241,0.1)] text-[var(--accent-purple)] border border-[rgba(99,102,241,0.3)] hover:bg-[rgba(99,102,241,0.2)] transition-all flex-shrink-0"
        >
          <BookOpen size={11} />
          Faire le quiz
        </Link>
      )}
      {task.quizUrl && isDone && (
        <Link
          href={task.quizUrl}
          className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)] hover:text-[var(--accent-purple)] transition-colors flex-shrink-0"
          title="Refaire le quiz"
        >
          <BookOpen size={11} />
        </Link>
      )}

      {/* Preview uploaded file */}
      {task.requiresUpload && isDone && task.uploadedFile && (
        <button
          title={`Fichier : ${task.uploadedFile}`}
          className="flex items-center gap-1 text-[10px] text-[var(--text-muted)] hover:text-[var(--text-secondary)] flex-shrink-0"
        >
          <Eye size={11} />
        </button>
      )}
    </motion.div>
  )
}

export default function WorkflowPage() {
  return (
    <Suspense fallback={<div className="p-6 flex items-center justify-center"><div className="orbit-loader" /></div>}>
      <WorkflowContent />
    </Suspense>
  )
}
