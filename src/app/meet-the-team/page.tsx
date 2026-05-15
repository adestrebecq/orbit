'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TopBar } from '@/components/layout/TopBar'
import { SAMPLE_TEAM } from '@/data/team'
import type { TeamMember } from '@/types'
import { cn } from '@/lib/utils'
import { Mail, Eye, CheckCircle, X } from 'lucide-react'

const DISC_COLORS: Record<string, string> = {
  D: '#ef4444',
  I: '#f59e0b',
  S: '#10b981',
  C: '#6366f1',
  DI: '#f97316',
  SC: '#14b8a6',
  IS: '#8b5cf6',
  CS: '#3b82f6',
}

const OFFICE_LABELS: Record<string, string> = {
  lisbon: '🇵🇹 Lisbonne',
  luxembourg: '🇱🇺 Luxembourg',
  geneva: '🇨🇭 Genève',
}

export default function MeetTheTeamPage() {
  const [team, setTeam] = useState(SAMPLE_TEAM)
  const [selected, setSelected] = useState<TeamMember | null>(null)
  const [filter, setFilter] = useState<'all' | 'lisbon' | 'luxembourg' | 'geneva'>('all')

  const filtered = filter === 'all' ? team : team.filter(m => m.office === filter)
  const watchedCount = team.filter(m => m.videoWatched).length

  function markWatched(id: string) {
    setTeam(prev => prev.map(m => m.id === id ? { ...m, videoWatched: true } : m))
  }

  return (
    <>
      <TopBar
        title="Meet the Team"
        subtitle={`${watchedCount}/${team.length} cartes consultées`}
      />

      <div className="p-6 page-enter">
        {/* Office filter */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {(['all', 'lisbon', 'luxembourg', 'geneva'] as const).map(office => (
            <button
              key={office}
              onClick={() => setFilter(office)}
              className={cn(
                'px-4 py-1.5 rounded-full text-sm font-medium border transition-all',
                filter === office
                  ? 'bg-[var(--gold)] text-black border-[var(--gold)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-card)] hover:border-[var(--border-gold)]'
              )}
            >
              {office === 'all' ? '🌍 Tous les bureaux' : OFFICE_LABELS[office]}
            </button>
          ))}
        </div>

        {/* Team grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((member, i) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <TeamCard
                member={member}
                onOpen={() => { setSelected(member); markWatched(member.id) }}
              />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Member modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setSelected(null)}
            />
            <motion.div
              initial={{ scale: 0.9, y: 24 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 24 }}
              className="relative z-10 w-full max-w-lg card p-6 rounded-2xl"
              style={{ boxShadow: '0 0 60px rgba(0,0,0,0.6)' }}
            >
              <button
                onClick={() => setSelected(null)}
                className="absolute top-4 right-4 text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
              >
                <X size={18} />
              </button>

              <div className="flex items-start gap-4 mb-5">
                {/* Avatar with DISC color ring */}
                <DiscAvatar
                  initials={`${selected.firstName[0]}${selected.lastName[0]}`}
                  discProfile={selected.discProfile}
                  size="lg"
                />
                <div className="flex-1">
                  <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                    {selected.firstName} {selected.lastName}
                  </h2>
                  <p className="text-sm text-[var(--text-secondary)]">{selected.role}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs text-[var(--text-muted)]">{OFFICE_LABELS[selected.office]}</span>
                    {selected.discProfile && (
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-bold"
                        style={{
                          backgroundColor: `${DISC_COLORS[selected.discProfile]}20`,
                          color: DISC_COLORS[selected.discProfile],
                        }}
                      >
                        DISC · {selected.discProfile}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-5">{selected.bio}</p>

              <div className="grid grid-cols-2 gap-4 mb-5">
                <div>
                  <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-mono mb-2">Expertises</div>
                  <div className="space-y-1">
                    {selected.expertise.map(e => (
                      <div key={e} className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                        <div className="w-1 h-1 rounded-full bg-[var(--gold)]" />
                        {e}
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-mono mb-2">Loisirs</div>
                  <div className="space-y-1">
                    {selected.hobbies.map(h => (
                      <div key={h} className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                        <div className="w-1 h-1 rounded-full bg-[var(--accent-purple)]" />
                        {h}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <a
                href={`mailto:${selected.email}`}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-card)] text-sm text-[var(--text-secondary)] hover:border-[var(--border-gold)] hover:text-[var(--gold)] transition-all"
              >
                <Mail size={14} />
                Envoyer un email
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function DiscAvatar({
  initials,
  discProfile,
  size = 'md',
  watched,
}: {
  initials: string
  discProfile?: string
  size?: 'sm' | 'md' | 'lg'
  watched?: boolean
}) {
  const discColor = DISC_COLORS[discProfile ?? ''] ?? 'var(--accent-purple)'
  const dimensions = { sm: 36, md: 48, lg: 64 }[size]
  const fontSize = { sm: '11px', md: '14px', lg: '20px' }[size]
  const borderWidth = { sm: 2, md: 2, lg: 3 }[size]
  const padding = borderWidth + 2

  return (
    <div
      className="flex-shrink-0 rounded-xl relative"
      style={{
        width: dimensions + padding * 2,
        height: dimensions + padding * 2,
        padding,
        background: `linear-gradient(135deg, ${discColor}, ${discColor}88)`,
        boxShadow: `0 0 12px ${discColor}44`,
      }}
    >
      <div
        className="w-full h-full rounded-[10px] flex items-center justify-center font-bold text-white"
        style={{
          background: `linear-gradient(135deg, ${discColor}cc, ${discColor}66)`,
          fontSize,
        }}
      >
        {initials}
      </div>
      {watched && (
        <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[var(--accent-green)] flex items-center justify-center">
          <CheckCircle size={10} className="text-white" />
        </div>
      )}
    </div>
  )
}

function TeamCard({ member, onOpen }: { member: TeamMember; onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      className="w-full text-left card p-5 rounded-2xl hover:border-[var(--border-gold)] transition-all group cursor-pointer"
    >
      <div className="flex items-start gap-3 mb-3">
        <DiscAvatar
          initials={`${member.firstName[0]}${member.lastName[0]}`}
          discProfile={member.discProfile}
          size="md"
          watched={member.videoWatched}
        />
        <div className="flex-1 min-w-0 pt-1">
          <div className="font-semibold text-sm text-[var(--text-primary)] truncate">
            {member.firstName} {member.lastName}
          </div>
          <div className="text-xs text-[var(--text-muted)] truncate">{member.role}</div>
          <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{OFFICE_LABELS[member.office]}</div>
        </div>
        {!member.videoWatched && (
          <Eye size={14} className="text-[var(--text-muted)] flex-shrink-0 mt-1 group-hover:text-[var(--gold)] transition-colors" />
        )}
      </div>

      {/* Expertise tags */}
      <div className="flex flex-wrap gap-1">
        {member.expertise.slice(0, 2).map(e => (
          <span
            key={e}
            className="px-2 py-0.5 rounded text-[10px] bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border-subtle)]"
          >
            {e}
          </span>
        ))}
        {member.expertise.length > 2 && (
          <span className="px-2 py-0.5 rounded text-[10px] text-[var(--text-muted)]">
            +{member.expertise.length - 2}
          </span>
        )}
      </div>
    </button>
  )
}
