'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TopBar } from '@/components/layout/TopBar'
import { useOrbitStore } from '@/store/orbit'
import { cn } from '@/lib/utils'
import type { InnovationCategory, InnovationStatus } from '@/types'
import {
  Lightbulb, ThumbsUp, Plus, X, ChevronUp, CheckCircle2,
  Clock, Rocket, Star, Filter,
} from 'lucide-react'

const CATEGORIES: InnovationCategory[] = ['Process', 'Tech', 'Culture', 'Client', 'RH']

const CATEGORY_COLORS: Record<InnovationCategory, string> = {
  Process: 'var(--accent-blue)',
  Tech: 'var(--accent-green)',
  Culture: 'var(--accent-purple)',
  Client: 'var(--status-moon)',
  RH: 'var(--copper)',
}

const STATUS_CONFIG: Record<InnovationStatus, { label: string; color: string; icon: React.ReactNode }> = {
  pending: {
    label: 'En attente',
    color: 'var(--text-muted)',
    icon: <Clock size={11} />,
  },
  validated: {
    label: 'Validée',
    color: 'var(--accent-blue)',
    icon: <CheckCircle2 size={11} />,
  },
  in_progress: {
    label: 'En cours',
    color: 'var(--status-climbing)',
    icon: <Rocket size={11} />,
  },
  done: {
    label: 'Réalisée',
    color: 'var(--accent-green)',
    icon: <Star size={11} />,
  },
}

export default function InnovationsPage() {
  const { innovations, addInnovation, voteInnovation, profile } = useOrbitStore()
  const [filterCat, setFilterCat] = useState<InnovationCategory | 'all'>('all')
  const [filterStatus, setFilterStatus] = useState<InnovationStatus | 'all'>('all')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', category: 'Process' as InnovationCategory })

  const filtered = innovations.filter(inv => {
    if (filterCat !== 'all' && inv.category !== filterCat) return false
    if (filterStatus !== 'all' && inv.status !== filterStatus) return false
    return true
  }).sort((a, b) => b.votes - a.votes)

  function handleSubmit() {
    if (!form.title.trim() || !form.description.trim() || !profile) return
    addInnovation({
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      authorId: profile.id,
      authorName: `${profile.firstName} ${profile.lastName}`,
      status: 'pending',
    })
    setForm({ title: '', description: '', category: 'Process' })
    setShowForm(false)
  }

  return (
    <>
      <TopBar
        title="Innovations"
        subtitle={`${innovations.length} idée${innovations.length > 1 ? 's' : ''} soumise${innovations.length > 1 ? 's' : ''}`}
      />

      <div className="p-6 page-enter">
        {/* Header actions */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Category filter */}
            <button
              onClick={() => setFilterCat('all')}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                filterCat === 'all'
                  ? 'bg-[var(--gold)] text-black border-[var(--gold)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-card)] hover:border-[var(--border-gold)]'
              )}
            >
              Tout
            </button>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setFilterCat(cat)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                  filterCat === cat
                    ? 'text-black border-transparent'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-card)] hover:border-[var(--border-gold)]'
                )}
                style={filterCat === cat ? { backgroundColor: CATEGORY_COLORS[cat] } : {}}
              >
                {cat}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowForm(v => !v)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[var(--gold-dark)] to-[var(--gold)] text-black text-sm font-bold hover:opacity-90 transition-opacity"
          >
            <Plus size={14} />
            Proposer une idée
          </button>
        </div>

        {/* Status filter */}
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          <span className="text-xs text-[var(--text-muted)] flex items-center gap-1">
            <Filter size={11} /> Statut :
          </span>
          {(['all', 'pending', 'validated', 'in_progress', 'done'] as const).map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={cn(
                'px-2.5 py-1 rounded-full text-[11px] border transition-all',
                filterStatus === s
                  ? 'bg-[rgba(212,175,55,0.15)] text-[var(--gold)] border-[var(--border-gold)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-card)] hover:border-[var(--border-gold)]'
              )}
            >
              {s === 'all' ? 'Tout' : STATUS_CONFIG[s].label}
            </button>
          ))}
        </div>

        {/* Submit form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <div className="card-gold p-5 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Lightbulb size={15} className="text-[var(--gold)]" />
                    <span className="font-semibold text-sm text-[var(--text-primary)]">Nouvelle idée</span>
                  </div>
                  <button onClick={() => setShowForm(false)}>
                    <X size={14} className="text-[var(--text-muted)]" />
                  </button>
                </div>

                <div className="space-y-3">
                  <input
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="Titre de l'idée…"
                    className="w-full px-4 py-2.5 bg-[var(--bg-elevated)] border border-[var(--border-card)] rounded-xl text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--gold)] transition-colors"
                  />
                  <textarea
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Décris ton idée et son impact potentiel…"
                    rows={3}
                    className="w-full px-4 py-2.5 bg-[var(--bg-elevated)] border border-[var(--border-card)] rounded-xl text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--gold)] transition-colors resize-none"
                  />
                  <div className="flex items-center gap-3">
                    <select
                      value={form.category}
                      onChange={e => setForm(f => ({ ...f, category: e.target.value as InnovationCategory }))}
                      className="px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-card)] rounded-xl text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--gold)] transition-colors"
                    >
                      {CATEGORIES.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <button
                      onClick={handleSubmit}
                      disabled={!form.title.trim() || !form.description.trim()}
                      className="flex-1 py-2 rounded-xl bg-[var(--gold)] text-black text-sm font-bold hover:opacity-90 disabled:opacity-40 transition-all"
                    >
                      Soumettre l'idée
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Ideas list */}
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-16 text-[var(--text-muted)]">
              Aucune idée dans cette catégorie.
            </div>
          )}
          {filtered.map((inv, i) => {
            const statusCfg = STATUS_CONFIG[inv.status]
            const catColor = CATEGORY_COLORS[inv.category]
            return (
              <motion.div
                key={inv.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="card p-5 rounded-2xl hover:border-[rgba(255,255,255,0.12)] transition-all"
              >
                <div className="flex items-start gap-4">
                  {/* Vote */}
                  <button
                    onClick={() => voteInnovation(inv.id)}
                    className={cn(
                      'flex flex-col items-center gap-0.5 px-2.5 py-2 rounded-xl border transition-all flex-shrink-0',
                      inv.userVoted
                        ? 'bg-[rgba(212,175,55,0.12)] border-[var(--border-gold)] text-[var(--gold)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--border-gold)] hover:text-[var(--gold)]'
                    )}
                  >
                    <ChevronUp size={14} />
                    <span className="text-xs font-bold font-mono leading-none">{inv.votes}</span>
                  </button>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-semibold text-sm text-[var(--text-primary)]">{inv.title}</h3>
                      <span
                        className="px-1.5 py-0.5 rounded text-[10px] font-bold flex-shrink-0"
                        style={{ backgroundColor: `${catColor}20`, color: catColor }}
                      >
                        {inv.category}
                      </span>
                      <span
                        className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium flex-shrink-0"
                        style={{ backgroundColor: `${statusCfg.color}15`, color: statusCfg.color }}
                      >
                        {statusCfg.icon}
                        {statusCfg.label}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{inv.description}</p>
                    <p className="text-[10px] text-[var(--text-muted)] mt-2 font-mono">
                      Par {inv.authorName} · {new Date(inv.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </>
  )
}
