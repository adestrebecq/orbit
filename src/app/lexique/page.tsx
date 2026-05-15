'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TopBar } from '@/components/layout/TopBar'
import { SAMPLE_LEXIQUE } from '@/data/missions'
import { BEST_PRACTICES } from '@/data/bestPractices'
import type { LexiqueCategory, LexiqueEntry } from '@/types'
import type { BestPracticeTheme } from '@/data/bestPractices'
import { cn } from '@/lib/utils'
import {
  Search, BookOpen, Plus, Bot, Send, ChevronDown, ChevronRight,
  AlertTriangle, Info, CheckCircle2, Lightbulb,
} from 'lucide-react'

const CATEGORIES: LexiqueCategory[] = ['Finance', 'Juridique', 'RH', 'Tech', 'Rise', 'H4', 'Entités']

const CATEGORY_COLORS: Record<LexiqueCategory, string> = {
  Finance: 'var(--gold)',
  Juridique: 'var(--accent-purple)',
  RH: 'var(--accent-blue)',
  Tech: 'var(--accent-green)',
  Rise: 'var(--status-moon)',
  H4: 'var(--copper)',
  Entités: 'var(--status-climbing)',
}

const PRIORITY_CONFIG = {
  high: { label: 'Essentiel', color: 'var(--accent-red)', icon: <AlertTriangle size={10} /> },
  medium: { label: 'Important', color: 'var(--status-climbing)', icon: <Info size={10} /> },
  low: { label: 'Conseil', color: 'var(--text-muted)', icon: <Lightbulb size={10} /> },
}

type Mode = 'glossary' | 'practices' | 'ai'

export default function LexiquePage() {
  const [entries] = useState<LexiqueEntry[]>(SAMPLE_LEXIQUE)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<LexiqueCategory | 'all'>('all')
  const [mode, setMode] = useState<Mode>('glossary')
  const [aiInput, setAiInput] = useState('')
  const [aiMessages, setAiMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
    { role: 'assistant', content: "Bonjour ! Je suis l'agent Rise IQ. Pose-moi n'importe quelle question sur le vocabulaire Rise, les entités, les processus ou la culture d'entreprise." }
  ])
  const [aiLoading, setAiLoading] = useState(false)
  const [selectedTheme, setSelectedTheme] = useState<BestPracticeTheme>(BEST_PRACTICES[0])
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(['organisation', 'odoo']))
  const [expandedPractices, setExpandedPractices] = useState<Set<string>>(new Set())

  const filtered = entries.filter(e => {
    const matchCat = category === 'all' || e.category === category
    const matchSearch = !search || e.term.toLowerCase().includes(search.toLowerCase()) || e.definition.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  function toggleGroup(id: string) {
    setExpandedGroups(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function togglePractice(id: string) {
    setExpandedPractices(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function sendMessage() {
    if (!aiInput.trim()) return
    const userMsg = aiInput.trim()
    setAiInput('')
    setAiMessages(prev => [...prev, { role: 'user', content: userMsg }])
    setAiLoading(true)
    await new Promise(r => setTimeout(r, 1000))
    setAiMessages(prev => [...prev, {
      role: 'assistant',
      content: `Je comprends ta question sur "${userMsg}". Dans le contexte de Rise Family Office, voici ce que tu dois savoir : le lexique Rise regroupe les termes spécifiques à notre activité de multi-family office, couvrant la finance patrimoniale, le droit international et notre culture d'entreprise. Pour une réponse précise, connecte l'API Claude dans les paramètres de l'application.`
    }])
    setAiLoading(false)
  }

  const tabs: { id: Mode; label: string; icon: React.ReactNode }[] = [
    { id: 'glossary', label: 'Glossaire', icon: <BookOpen size={14} /> },
    { id: 'practices', label: 'Best Practices', icon: <CheckCircle2 size={14} /> },
    { id: 'ai', label: 'Agent IA', icon: <Bot size={14} /> },
  ]

  return (
    <>
      <TopBar title="Lexique & Best Practices" subtitle="Vocabulaire Rise et bonnes pratiques" />

      <div className="p-6 page-enter">
        {/* Mode toggle */}
        <div className="flex gap-1 p-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] w-fit mb-6">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setMode(tab.id)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
                mode === tab.id
                  ? 'bg-[var(--gold)] text-black'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* ─── GLOSSAIRE ─── */}
        {mode === 'glossary' && (
          <div className="space-y-5">
            <div className="flex gap-3 flex-wrap">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Chercher un terme…"
                  className="w-full pl-9 pr-4 py-2 bg-[var(--bg-card)] border border-[var(--border-card)] rounded-xl text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--gold)] transition-colors"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => setCategory('all')}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-xs border transition-all',
                    category === 'all'
                      ? 'bg-[var(--gold)] text-black border-[var(--gold)]'
                      : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-card)] hover:border-[var(--border-gold)]'
                  )}
                >
                  Tout
                </button>
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={cn(
                      'px-3 py-1.5 rounded-full text-xs border transition-all',
                      category === cat
                        ? 'text-black border-transparent'
                        : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-card)] hover:border-[var(--border-gold)]'
                    )}
                    style={category === cat ? { backgroundColor: CATEGORY_COLORS[cat] } : {}}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filtered.length === 0 && (
                <div className="text-center py-12 text-[var(--text-muted)]">Aucun terme trouvé.</div>
              )}
              {filtered.map((entry, i) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="card p-4 rounded-xl"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="px-2 py-0.5 rounded text-[10px] font-bold flex-shrink-0 mt-0.5"
                      style={{
                        backgroundColor: `${CATEGORY_COLORS[entry.category as LexiqueCategory]}20`,
                        color: CATEGORY_COLORS[entry.category as LexiqueCategory],
                      }}
                    >
                      {entry.category}
                    </span>
                    <div>
                      <h3 className="font-semibold text-sm text-[var(--text-primary)] mb-1">{entry.term}</h3>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{entry.definition}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="card p-4 rounded-xl border-dashed border-[var(--border-card)] flex items-center gap-3 cursor-pointer hover:border-[var(--border-gold)] transition-colors">
              <Plus size={16} className="text-[var(--gold)]" />
              <span className="text-sm text-[var(--text-secondary)]">Proposer un terme au lexique</span>
            </div>
          </div>
        )}

        {/* ─── BEST PRACTICES ─── */}
        {mode === 'practices' && (
          <div className="flex gap-6 flex-col lg:flex-row">
            {/* Theme selector */}
            <div className="lg:w-52 flex-shrink-0">
              <div className="space-y-1 lg:sticky lg:top-20">
                {BEST_PRACTICES.map(theme => (
                  <button
                    key={theme.id}
                    onClick={() => {
                      setSelectedTheme(theme)
                      setExpandedGroups(new Set(theme.groups.map(g => g.id)))
                    }}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-left transition-all border',
                      selectedTheme.id === theme.id
                        ? 'border-[var(--border-gold)] bg-[rgba(212,175,55,0.06)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                    )}
                  >
                    <span className="text-xl">{theme.icon}</span>
                    <span style={selectedTheme.id === theme.id ? { color: theme.color } : {}}>
                      {theme.name}
                    </span>
                    <span
                      className="ml-auto text-[10px] font-mono rounded-full px-1.5 py-0.5"
                      style={{
                        background: `${theme.color}20`,
                        color: theme.color,
                      }}
                    >
                      {theme.groups.reduce((acc, g) => acc + g.practices.length, 0)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Groups + practices */}
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{selectedTheme.icon}</span>
                <div>
                  <h2 className="font-display text-lg font-bold" style={{ color: selectedTheme.color }}>
                    {selectedTheme.name}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {selectedTheme.groups.reduce((acc, g) => acc + g.practices.length, 0)} bonnes pratiques
                  </p>
                </div>
              </div>

              {selectedTheme.groups.map((group, gi) => {
                const isExpanded = expandedGroups.has(group.id)
                const highCount = group.practices.filter(p => p.priority === 'high').length
                return (
                  <motion.div
                    key={group.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: gi * 0.06 }}
                    className="card rounded-2xl overflow-hidden"
                  >
                    <button
                      onClick={() => toggleGroup(group.id)}
                      className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-[var(--bg-elevated)] transition-colors"
                    >
                      {isExpanded
                        ? <ChevronDown size={15} className="text-[var(--text-muted)] flex-shrink-0" />
                        : <ChevronRight size={15} className="text-[var(--text-muted)] flex-shrink-0" />
                      }
                      <span className="font-semibold text-sm text-[var(--text-primary)] flex-1">{group.name}</span>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {highCount > 0 && (
                          <span className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full"
                            style={{ background: 'rgba(239,68,68,0.12)', color: 'var(--accent-red)' }}>
                            <AlertTriangle size={9} />
                            {highCount} essentiel{highCount > 1 ? 's' : ''}
                          </span>
                        )}
                        <span className="text-[11px] text-[var(--text-muted)] font-mono">
                          {group.practices.length}
                        </span>
                      </div>
                    </button>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="border-t border-[var(--border-card)] divide-y divide-[var(--border-subtle)]">
                            {group.practices.map(practice => {
                              const isPracticeExpanded = expandedPractices.has(practice.id)
                              const pCfg = practice.priority ? PRIORITY_CONFIG[practice.priority] : null
                              return (
                                <div key={practice.id}>
                                  <button
                                    onClick={() => practice.detail && togglePractice(practice.id)}
                                    className={cn(
                                      'w-full flex items-start gap-3 px-5 py-3.5 text-left transition-colors',
                                      practice.detail && 'hover:bg-[var(--bg-hover)] cursor-pointer',
                                      !practice.detail && 'cursor-default'
                                    )}
                                  >
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-start gap-2 flex-wrap">
                                        <span className="text-sm text-[var(--text-primary)] leading-snug">
                                          {practice.title}
                                        </span>
                                        {pCfg && (
                                          <span
                                            className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold flex-shrink-0 mt-0.5"
                                            style={{ background: `${pCfg.color}15`, color: pCfg.color }}
                                          >
                                            {pCfg.icon}
                                            {pCfg.label}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    {practice.detail && (
                                      <div className="flex-shrink-0 mt-0.5">
                                        {isPracticeExpanded
                                          ? <ChevronDown size={13} className="text-[var(--text-muted)]" />
                                          : <ChevronRight size={13} className="text-[var(--text-muted)]" />
                                        }
                                      </div>
                                    )}
                                  </button>

                                  <AnimatePresence>
                                    {isPracticeExpanded && practice.detail && (
                                      <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.15 }}
                                        className="overflow-hidden"
                                      >
                                        <div
                                          className="px-5 pb-4 pt-0"
                                          style={{
                                            borderLeft: `3px solid ${selectedTheme.color}`,
                                            marginLeft: '20px',
                                            paddingLeft: '16px',
                                          }}
                                        >
                                          <p className="text-xs text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
                                            {practice.detail}
                                          </p>
                                        </div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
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
        )}

        {/* ─── AGENT IA ─── */}
        {mode === 'ai' && (
          <div className="max-w-2xl">
            <div className="card rounded-2xl overflow-hidden flex flex-col" style={{ height: '500px' }}>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {aiMessages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn('flex gap-3', msg.role === 'user' && 'flex-row-reverse')}
                  >
                    <div
                      className={cn(
                        'w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0',
                        msg.role === 'assistant'
                          ? 'bg-gradient-to-br from-[var(--gold)] to-[var(--copper)]'
                          : 'bg-gradient-to-br from-[var(--accent-purple)] to-[var(--accent-blue)]'
                      )}
                    >
                      {msg.role === 'assistant' ? (
                        <Bot size={13} className="text-black" />
                      ) : (
                        <span className="text-[10px] text-white font-bold">S</span>
                      )}
                    </div>
                    <div
                      className={cn(
                        'max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed',
                        msg.role === 'assistant'
                          ? 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] rounded-tl-sm'
                          : 'bg-[var(--gold)] text-black rounded-tr-sm'
                      )}
                    >
                      {msg.content}
                    </div>
                  </motion.div>
                ))}
                {aiLoading && (
                  <div className="flex gap-3">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--copper)] flex items-center justify-center">
                      <Bot size={13} className="text-black" />
                    </div>
                    <div className="bg-[var(--bg-elevated)] px-4 py-3 rounded-2xl rounded-tl-sm">
                      <div className="flex gap-1">
                        {[0, 1, 2].map(i => (
                          <motion.div
                            key={i}
                            className="w-1.5 h-1.5 rounded-full bg-[var(--gold)]"
                            animate={{ y: [0, -4, 0] }}
                            transition={{ repeat: Infinity, delay: i * 0.15, duration: 0.6 }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-[var(--border-card)] p-3 flex gap-2">
                <input
                  value={aiInput}
                  onChange={e => setAiInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                  placeholder="Pose ta question sur Rise, les entités, les processus…"
                  className="flex-1 px-4 py-2 bg-[var(--bg-elevated)] border border-[var(--border-card)] rounded-xl text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--gold)] transition-colors"
                />
                <button
                  onClick={sendMessage}
                  disabled={!aiInput.trim() || aiLoading}
                  className="w-9 h-9 rounded-xl bg-[var(--gold)] text-black flex items-center justify-center disabled:opacity-40 hover:opacity-90 transition-all flex-shrink-0"
                >
                  <Send size={14} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
