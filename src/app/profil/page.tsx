'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { TopBar } from '@/components/layout/TopBar'
import { ProgressRing } from '@/components/ui/ProgressRing'
import { useOrbitStore } from '@/store/orbit'
import { formatDate, getDaysUntil, getRiseScoreStatus } from '@/lib/utils'
import {
  Zap, Trophy, Star, Shield, CheckCircle2, Clock, Calendar,
  Monitor, Package, Truck, MapPin, ChevronRight,
} from 'lucide-react'

const DISC_COLORS: Record<string, string> = {
  D: '#ef4444',
  I: '#f59e0b',
  S: '#10b981',
  C: '#6366f1',
  DI: '#f97316',
  DC: '#e11d48',
  IS: '#8b5cf6',
  SC: '#14b8a6',
  CS: '#3b82f6',
}

const DISC_LABELS: Record<string, { name: string; traits: string[]; description: string }> = {
  D: {
    name: 'Dominant',
    traits: ['Direct', 'Décisif', 'Orienté résultats', 'Compétitif'],
    description: "Tu es direct, décisif et orienté résultats. Tu aimes relever les défis et prendre des initiatives. Tu vas à l'essentiel et attends des autres la même efficacité.",
  },
  I: {
    name: 'Influent',
    traits: ['Enthousiaste', 'Communicant', 'Charismatique', 'Créatif'],
    description: "Tu es enthousiaste, communicant et charismatique. Tu fédères et inspires naturellement les autres. Tu apportes de l'énergie positive et de la créativité.",
  },
  S: {
    name: 'Stable',
    traits: ['Loyal', 'Patient', 'Coopératif', 'Fiable'],
    description: "Tu es loyal, patient et profondément fiable. Tu crées un environnement harmonieux et sécurisant. Tu as une capacité remarquable à écouter et à soutenir.",
  },
  C: {
    name: 'Consciencieux',
    traits: ['Analytique', 'Précis', 'Méthodique', 'Qualité'],
    description: "Tu es analytique, précis et méthodique. Tu cherches l'excellence et t'assures que les choses sont bien faites. Ta rigueur est un atout précieux.",
  },
  DI: {
    name: 'Dominant-Influent',
    traits: ['Ambitieux', 'Persuasif', 'Énergique', 'Leadership'],
    description: "Tu combines ambition et enthousiasme. Tu aimes mener et convaincre avec énergie. Orienté résultats, tu sais mobiliser les équipes autour de tes projets.",
  },
  DC: {
    name: 'Dominant-Consciencieux',
    traits: ['Stratégique', 'Rigoureux', 'Exigeant', 'Visionnaire'],
    description: "Tu es stratégique et rigoureux. Tu vises l'excellence avec une vision claire. Tu sais fixer des objectifs ambitieux et t'assurer qu'ils sont atteints.",
  },
  IS: {
    name: 'Influent-Stable',
    traits: ['Chaleureux', 'Empathique', 'Fédérateur', 'Confiance'],
    description: "Tu es chaleureux, empathique et naturellement fédérateur. Tu crées de la confiance autour de toi. Tu sais trouver les bons mots pour motiver et rassurer.",
  },
  SC: {
    name: 'Stable-Consciencieux',
    traits: ['Fiable', 'Attentionné', 'Méthodique', 'Durable'],
    description: "Tu es fiable, méthodique et attentionné. Tu garantis la qualité sur la durée. Tu crées un cadre structuré où chacun peut donner le meilleur de lui-même.",
  },
  CS: {
    name: 'Consciencieux-Stable',
    traits: ['Analytique', 'Digne de confiance', 'Rigoureux', 'Stable'],
    description: "Tu es analytique et digne de confiance. Tu apportes rigueur et stabilité dans toutes tes missions. Ta fiabilité est reconnue par tous.",
  },
}

const PC_STATUS_STEPS = [
  { id: 'ordered', label: 'Commandé', icon: Package },
  { id: 'preparing', label: 'En préparation', icon: Monitor },
  { id: 'shipped', label: 'Expédié', icon: Truck },
  { id: 'delivered', label: 'Livré', icon: CheckCircle2 },
]

const RISE_IQ_LEVELS = ['Starter', 'Confirmed', 'Expert', 'Native'] as const

const STATUS_COLORS: Record<string, string> = {
  Ground: 'var(--status-ground)',
  Climbing: 'var(--status-climbing)',
  Cruising: 'var(--status-cruising)',
  Moon: 'var(--status-moon)',
}

export default function ProfilPage() {
  const { profile, tasks, pcTracker } = useOrbitStore()
  if (!profile) return null

  const scoreStatus = getRiseScoreStatus(profile.riseScore)
  const statusColor = STATUS_COLORS[profile.status] ?? 'var(--gold)'
  const discColor = DISC_COLORS[profile.discProfile ?? ''] ?? 'var(--accent-purple)'
  const discInfo = DISC_LABELS[profile.discProfile ?? '']

  const myTasks = tasks.filter(t => t.owner === 'newcomer')
  const doneTasks = myTasks.filter(t => t.status === 'done').length
  const unlockedBadges = profile.badges.filter(b => b.unlocked).length

  const daysUntilTrialEnd = getDaysUntil(profile.trialEndDate)
  const trialEndDate = new Date(profile.trialEndDate)
  const startDate = new Date(profile.startDate)
  const trialLength = Math.ceil((trialEndDate.getTime() - startDate.getTime()) / 86400000)
  const trialElapsed = Math.max(0, trialLength - daysUntilTrialEnd)
  const trialPercent = Math.min(100, Math.round((trialElapsed / trialLength) * 100))

  // Buddy points: J+5, J+10, J+30 from startDate
  const buddyDays = [5, 10, 30] as const
  const buddyPoints = buddyDays.map(day => {
    const targetDate = new Date(startDate.getTime() + day * 86400000)
    const isPast = targetDate < new Date()
    return { day, date: targetDate, done: isPast }
  })

  const pcStepIndex = PC_STATUS_STEPS.findIndex(s => s.id === pcTracker.status)

  return (
    <>
      <TopBar
        title="Mon profil"
        subtitle={`${profile.firstName} ${profile.lastName} · ${profile.role}`}
      />

      <div className="p-6 page-enter space-y-6">
        {/* Header card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-gold p-6 rounded-2xl"
        >
          <div className="flex items-center gap-6">
            {/* Avatar with DISC ring */}
            <div
              className="rounded-2xl flex-shrink-0"
              style={{
                padding: 3,
                background: `linear-gradient(135deg, ${discColor}, ${discColor}88)`,
                boxShadow: `0 0 20px ${discColor}44`,
              }}
            >
              <div
                className="w-16 h-16 rounded-[14px] flex items-center justify-center font-display text-2xl font-bold text-white"
                style={{ background: `linear-gradient(135deg, ${discColor}cc, ${discColor}66)` }}
              >
                {profile.firstName[0]}{profile.lastName[0]}
              </div>
            </div>

            <div className="flex-1">
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                {profile.firstName} {profile.lastName}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">{profile.role} · {profile.department}</p>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <span className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                  <MapPin size={11} />
                  {profile.office === 'geneva' ? '🇨🇭 Genève' : profile.office === 'luxembourg' ? '🇱🇺 Luxembourg' : '🇵🇹 Lisbonne'}
                </span>
                <span className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                  <Calendar size={11} />
                  Arrivée : {formatDate(profile.startDate)}
                </span>
                <span
                  className="px-2 py-0.5 rounded text-[10px] font-bold"
                  style={{ backgroundColor: `${discColor}20`, color: discColor }}
                >
                  DISC · {profile.discProfile}
                </span>
              </div>
            </div>

            {/* Rise Score ring */}
            <ProgressRing value={profile.riseScore} size={90} strokeWidth={5} color={statusColor}>
              <div className="text-center">
                <div className="font-display text-xl font-bold" style={{ color: statusColor }}>
                  {profile.riseScore}
                </div>
                <div className="text-[9px] text-[var(--text-muted)] font-mono">Rise Score</div>
              </div>
            </ProgressRing>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-[var(--border-gold)]">
            {[
              { icon: Zap, label: 'Orbit Points', value: profile.orbitPoints.toLocaleString('fr-FR'), color: 'var(--gold)' },
              { icon: Star, label: 'Missions', value: `${doneTasks}/${myTasks.length}`, color: 'var(--accent-purple)' },
              { icon: Trophy, label: 'Badges', value: `${unlockedBadges}/11`, color: 'var(--accent-green)' },
            ].map(stat => (
              <div key={stat.label} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: `${stat.color}20` }}>
                  <stat.icon size={14} style={{ color: stat.color }} />
                </div>
                <div>
                  <div className="font-mono font-bold text-sm text-[var(--text-primary)]">{stat.value}</div>
                  <div className="text-[10px] text-[var(--text-muted)]">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* DISC Profile */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card p-5 rounded-2xl"
          >
            <div className="flex items-center gap-2 mb-4">
              <Shield size={16} style={{ color: discColor }} />
              <h3 className="font-semibold text-sm text-[var(--text-primary)]">Profil DISC</h3>
            </div>

            {discInfo ? (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center font-display text-xl font-bold text-white flex-shrink-0"
                    style={{ background: `linear-gradient(135deg, ${discColor}, ${discColor}88)` }}
                  >
                    {profile.discProfile}
                  </div>
                  <div>
                    <div className="font-bold text-[var(--text-primary)]">{discInfo.name}</div>
                    <div className="flex gap-1 mt-1 flex-wrap">
                      {discInfo.traits.map(t => (
                        <span
                          key={t}
                          className="px-1.5 py-0.5 rounded text-[10px]"
                          style={{ backgroundColor: `${discColor}18`, color: discColor }}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{discInfo.description}</p>
              </>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">Profil DISC non renseigné.</p>
            )}

            {/* DISC dimension bars */}
            <div className="mt-4 space-y-2">
              {[
                { label: 'D · Dominance', value: profile.discProfile?.includes('D') ? 78 : 35, color: '#ef4444' },
                { label: 'I · Influence', value: profile.discProfile?.includes('I') ? 72 : 40, color: '#f59e0b' },
                { label: 'S · Stabilité', value: profile.discProfile?.includes('S') ? 68 : 45, color: '#10b981' },
                { label: 'C · Conformité', value: profile.discProfile?.includes('C') ? 65 : 38, color: '#6366f1' },
              ].map(dim => (
                <div key={dim.label}>
                  <div className="flex justify-between text-[10px] text-[var(--text-muted)] mb-1">
                    <span>{dim.label}</span>
                    <span className="font-mono">{dim.value}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--bg-elevated)]">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: dim.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${dim.value}%` }}
                      transition={{ duration: 0.8, delay: 0.3 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Trial + Buddy Points */}
          <div className="space-y-4">
            {/* Trial countdown */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="card p-5 rounded-2xl"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Calendar size={15} className="text-[var(--accent-blue)]" />
                  <h3 className="font-semibold text-sm text-[var(--text-primary)]">Période d'essai</h3>
                </div>
                {daysUntilTrialEnd > 0 ? (
                  <span className="text-xs font-mono text-[var(--accent-blue)] font-bold">
                    J–{daysUntilTrialEnd}
                  </span>
                ) : (
                  <span className="text-xs text-[var(--accent-green)] font-bold">Confirmé</span>
                )}
              </div>
              <div className="flex justify-between text-xs text-[var(--text-muted)] mb-1.5">
                <span>{formatDate(profile.startDate)}</span>
                <span>{formatDate(profile.trialEndDate)}</span>
              </div>
              <div className="progress-bar">
                <motion.div
                  className="progress-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${trialPercent}%` }}
                  transition={{ duration: 1, delay: 0.4 }}
                  style={{ background: daysUntilTrialEnd <= 0 ? 'var(--accent-green)' : undefined }}
                />
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-2">
                {daysUntilTrialEnd > 0
                  ? `Fin le ${formatDate(profile.trialEndDate)} — encore ${daysUntilTrialEnd} jour${daysUntilTrialEnd > 1 ? 's' : ''}`
                  : 'Période d\'essai terminée — bienvenue dans l\'équipe !'}
              </p>
            </motion.div>

            {/* Buddy Points */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="card p-5 rounded-2xl"
            >
              <div className="flex items-center gap-2 mb-4">
                <Star size={15} className="text-[var(--accent-purple)]" />
                <h3 className="font-semibold text-sm text-[var(--text-primary)]">Points buddy</h3>
              </div>
              <div className="space-y-3">
                {buddyPoints.map(({ day, date, done }) => (
                  <div key={day} className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold font-mono`}
                      style={{
                        background: done ? 'rgba(16,185,129,0.15)' : 'var(--bg-elevated)',
                        color: done ? 'var(--accent-green)' : 'var(--text-muted)',
                        border: done ? '1px solid rgba(16,185,129,0.3)' : '1px solid var(--border-subtle)',
                      }}
                    >
                      J+{day}
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-medium text-[var(--text-primary)]">
                        Point buddy à J+{day}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)]">{formatDate(date)}</div>
                    </div>
                    {done ? (
                      <CheckCircle2 size={14} className="text-[var(--accent-green)] flex-shrink-0" />
                    ) : (
                      <Clock size={14} className="text-[var(--text-muted)] flex-shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* PC Tracker */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="card p-5 rounded-2xl"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Monitor size={15} className="text-[var(--accent-green)]" />
              <h3 className="font-semibold text-sm text-[var(--text-primary)]">Suivi équipement</h3>
            </div>
            {pcTracker.model && (
              <span className="text-xs text-[var(--text-muted)] font-mono">{pcTracker.model}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {PC_STATUS_STEPS.map((step, i) => {
              const Icon = step.icon
              const isDone = i <= pcStepIndex
              const isCurrent = i === pcStepIndex
              return (
                <div key={step.id} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{
                      background: isDone ? 'rgba(16,185,129,0.15)' : 'var(--bg-elevated)',
                      border: isCurrent ? '1px solid var(--accent-green)' : isDone ? '1px solid rgba(16,185,129,0.3)' : '1px solid var(--border-subtle)',
                      boxShadow: isCurrent ? '0 0 12px rgba(16,185,129,0.3)' : 'none',
                    }}
                  >
                    <Icon size={14} style={{ color: isDone ? 'var(--accent-green)' : 'var(--text-muted)' }} />
                  </div>
                  <span className="text-[10px] text-center"
                    style={{ color: isCurrent ? 'var(--accent-green)' : isDone ? 'var(--text-secondary)' : 'var(--text-muted)' }}>
                    {step.label}
                  </span>
                  {i < PC_STATUS_STEPS.length - 1 && (
                    <div className="absolute" style={{ display: 'none' }} />
                  )}
                </div>
              )
            })}
          </div>

          {/* Progress line */}
          <div className="relative mt-1">
            <div className="h-0.5 bg-[var(--bg-elevated)] rounded-full" />
            <motion.div
              className="absolute top-0 left-0 h-0.5 bg-[var(--accent-green)] rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(pcStepIndex / (PC_STATUS_STEPS.length - 1)) * 100}%` }}
              transition={{ duration: 1, delay: 0.5 }}
            />
          </div>

          {pcTracker.eta && pcTracker.status !== 'delivered' && (
            <p className="text-xs text-[var(--text-muted)] mt-3">
              Livraison estimée : <span className="font-mono text-[var(--text-secondary)]">{formatDate(pcTracker.eta)}</span>
            </p>
          )}
        </motion.div>

        {/* Rise IQ */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-5 rounded-2xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Zap size={15} className="text-[var(--status-moon)]" />
              <h3 className="font-semibold text-sm text-[var(--text-primary)]">Rise IQ</h3>
            </div>
            {profile.riseIqLevel ? (
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[rgba(212,175,55,0.15)] text-[var(--gold)] border border-[var(--border-gold)]">
                {profile.riseIqLevel}
              </span>
            ) : (
              <span className="text-xs text-[var(--text-muted)]">Non évalué</span>
            )}
          </div>
          <div className="flex gap-2">
            {RISE_IQ_LEVELS.map((level, i) => {
              const currentIdx = RISE_IQ_LEVELS.indexOf(profile.riseIqLevel ?? 'Starter')
              const isUnlocked = profile.riseIqLevel ? i <= currentIdx : false
              return (
                <div
                  key={level}
                  className="flex-1 py-2 rounded-xl text-center text-xs font-medium border"
                  style={{
                    background: isUnlocked ? 'rgba(212,175,55,0.1)' : 'var(--bg-elevated)',
                    borderColor: isUnlocked ? 'var(--border-gold)' : 'var(--border-subtle)',
                    color: isUnlocked ? 'var(--gold)' : 'var(--text-muted)',
                  }}
                >
                  {level}
                </div>
              )
            })}
          </div>
          {!profile.riseIqLevel && (
            <p className="text-xs text-[var(--text-muted)] mt-3">
              Complète la salle 8 — Le Laboratoire pour débloquer ton niveau Rise IQ.
            </p>
          )}
        </motion.div>

        {/* Badges */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="card p-5 rounded-2xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Trophy size={15} className="text-[var(--gold)]" />
              <h3 className="font-semibold text-sm text-[var(--text-primary)]">Badges</h3>
            </div>
            <span className="text-xs font-mono text-[var(--text-muted)]">{unlockedBadges}/11</span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-11 gap-3">
            {profile.badges.map(badge => (
              <div
                key={badge.id}
                title={badge.unlocked ? `${badge.name} — ${badge.description}` : 'Badge verrouillé'}
                className="flex flex-col items-center gap-1 group cursor-default"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all"
                  style={{
                    background: badge.unlocked ? 'rgba(212,175,55,0.1)' : 'var(--bg-elevated)',
                    border: badge.unlocked ? '1px solid var(--border-gold)' : '1px solid var(--border-subtle)',
                    opacity: badge.unlocked ? 1 : 0.35,
                    filter: badge.unlocked ? 'none' : 'grayscale(1)',
                    boxShadow: badge.unlocked ? 'var(--glow-gold)' : 'none',
                  }}
                >
                  {badge.icon}
                </div>
                <span className="text-[9px] text-center leading-tight"
                  style={{ color: badge.unlocked ? 'var(--text-secondary)' : 'var(--text-muted)' }}>
                  {badge.name}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </>
  )
}
