'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TopBar } from '@/components/layout/TopBar'
import { useOrbitStore } from '@/store/orbit'
import { cn } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import {
  FileText, Star, Send, CheckCircle2, ChevronRight,
  Lightbulb, Users, Wrench, Heart, MessageSquare,
} from 'lucide-react'

interface RatingQuestion {
  id: string
  label: string
  type: 'rating'
}

interface TextQuestion {
  id: string
  label: string
  type: 'text'
  placeholder: string
  rows?: number
}

type Question = RatingQuestion | TextQuestion

const SECTIONS: { id: string; title: string; icon: React.ReactNode; questions: Question[] }[] = [
  {
    id: 'accueil',
    title: 'Accueil & première impression',
    icon: <Heart size={16} />,
    questions: [
      {
        id: 'premiere_impression',
        label: 'Comment s\'est passée ton arrivée ? Quelle a été ta première impression générale ?',
        type: 'text',
        placeholder: 'Décris tes premières heures, ta première semaine…',
        rows: 4,
      },
      {
        id: 'surprises_positives',
        label: 'Qu\'est-ce qui t\'a positivement surpris chez Rise ?',
        type: 'text',
        placeholder: 'Ambiance, organisation, outils, personnes…',
        rows: 3,
      },
      {
        id: 'etonnements',
        label: 'Qu\'est-ce qui t\'a surpris ou interrogé (en bien ou en moins bien) ?',
        type: 'text',
        placeholder: 'Éléments inattendus, décalages avec tes attentes…',
        rows: 3,
      },
    ],
  },
  {
    id: 'integration',
    title: 'Intégration & culture',
    icon: <Users size={16} />,
    questions: [
      {
        id: 'culture_score',
        label: 'Dans quelle mesure te sens-tu bien intégré(e) dans l\'équipe ?',
        type: 'rating',
      },
      {
        id: 'culture_comment',
        label: 'Qu\'est-ce qui a facilité ou freiné ton intégration ?',
        type: 'text',
        placeholder: 'Relations avec l\'équipe, accueil, événements…',
        rows: 3,
      },
      {
        id: 'valeurs_score',
        label: 'Les valeurs et la culture Rise correspondent-elles à tes attentes ?',
        type: 'rating',
      },
    ],
  },
  {
    id: 'outils',
    title: 'Outils & processus',
    icon: <Wrench size={16} />,
    questions: [
      {
        id: 'outils_score',
        label: 'Comment évalues-tu la qualité des outils mis à disposition (Odoo, Orbit, etc.) ?',
        type: 'rating',
      },
      {
        id: 'processus_comment',
        label: 'Y a-t-il des processus qui te semblent peu clairs ou inefficaces ?',
        type: 'text',
        placeholder: 'Flux de travail, accès, documentation manquante…',
        rows: 3,
      },
      {
        id: 'orbit_score',
        label: 'Orbit t\'a-t-il aidé dans ton parcours d\'intégration ?',
        type: 'rating',
      },
    ],
  },
  {
    id: 'accompagnement',
    title: 'Accompagnement',
    icon: <Heart size={16} />,
    questions: [
      {
        id: 'manager_score',
        label: 'Comment évalues-tu l\'accompagnement de ton manager ?',
        type: 'rating',
      },
      {
        id: 'buddy_score',
        label: 'Comment évalues-tu le soutien de ton buddy ?',
        type: 'rating',
      },
      {
        id: 'accompagnement_comment',
        label: 'Qu\'est-ce qui aurait pu être fait différemment pour mieux t\'accompagner ?',
        type: 'text',
        placeholder: 'Fréquence des échanges, disponibilité, informations reçues…',
        rows: 3,
      },
    ],
  },
  {
    id: 'suggestions',
    title: 'Suggestions & ouverture',
    icon: <Lightbulb size={16} />,
    questions: [
      {
        id: 'ameliorations',
        label: 'Si tu pouvais changer une chose dans le processus d\'onboarding, ce serait quoi ?',
        type: 'text',
        placeholder: 'Sois direct(e) — ton retour est précieux pour améliorer l\'expérience des futurs newcomers.',
        rows: 4,
      },
      {
        id: 'libre',
        label: 'Espace libre — tout ce que tu souhaites partager',
        type: 'text',
        placeholder: 'Questions, remarques, anecdotes, impressions…',
        rows: 4,
      },
    ],
  },
]

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0)
  const LABELS = ['', 'Insuffisant', 'Passable', 'Bien', 'Très bien', 'Excellent']
  const display = hovered || value
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        {[1, 2, 3, 4, 5].map(n => (
          <button
            key={n}
            type="button"
            onMouseEnter={() => setHovered(n)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => onChange(n)}
            className="transition-transform hover:scale-110"
          >
            <Star
              size={24}
              className={cn(
                'transition-colors',
                n <= display ? 'text-[var(--gold)] fill-[var(--gold)]' : 'text-[var(--border-card)]'
              )}
            />
          </button>
        ))}
        {display > 0 && (
          <span className="text-xs text-[var(--text-muted)] ml-2">{LABELS[display]}</span>
        )}
      </div>
    </div>
  )
}

export default function RapportEtonnementPage() {
  const { tasks, completeTask, addNotification } = useOrbitStore()
  const router = useRouter()

  const [answers, setAnswers] = useState<Record<string, string | number>>({})
  const [currentSection, setCurrentSection] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const section = SECTIONS[currentSection]
  const isLastSection = currentSection === SECTIONS.length - 1

  function setAnswer(id: string, value: string | number) {
    setAnswers(prev => ({ ...prev, [id]: value }))
  }

  function isSectionComplete(sectionIdx: number) {
    const s = SECTIONS[sectionIdx]
    return s.questions.every(q => {
      const val = answers[q.id]
      if (!val) return false
      if (typeof val === 'string') return val.trim().length > 0
      return val > 0
    })
  }

  function canAdvance() {
    return isSectionComplete(currentSection)
  }

  function handleSubmit() {
    setSubmitting(true)
    setTimeout(() => {
      const rapportTask = tasks.find(t => t.title === "Rapport d'étonnement soumis" && t.owner === 'newcomer')
      if (rapportTask && rapportTask.status !== 'done') {
        completeTask(rapportTask.id)
      }
      addNotification({
        type: 'task',
        title: 'Rapport d\'étonnement soumis',
        body: 'Ton rapport a été transmis à ton manager. Merci pour ton retour !',
        link: '/workflow',
      })
      setSubmitting(false)
      setSubmitted(true)
    }, 1200)
  }

  const allSectionsDone = SECTIONS.every((_, i) => isSectionComplete(i))
  const completedSections = SECTIONS.filter((_, i) => isSectionComplete(i)).length

  if (submitted) {
    return (
      <>
        <TopBar title="Rapport d'étonnement" subtitle="Soumis avec succès" />
        <div className="p-6 flex items-center justify-center min-h-[60vh]">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center max-w-sm"
          >
            <div className="text-6xl mb-6">🌙</div>
            <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">Rapport transmis !</h2>
            <p className="text-sm text-[var(--text-secondary)] mb-6">
              Ton rapport d'étonnement a été envoyé à ton manager. Tes retours sont précieux pour améliorer l'expérience Rise.
            </p>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => router.push('/workflow')}
                className="px-6 py-3 rounded-xl bg-[var(--gold)] text-black text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Retour au workflow
              </button>
              <button
                onClick={() => router.push('/dashboard')}
                className="px-6 py-3 rounded-xl bg-[var(--bg-card)] text-[var(--text-secondary)] text-sm border border-[var(--border-card)] hover:border-[var(--border-gold)] transition-colors"
              >
                Dashboard
              </button>
            </div>
          </motion.div>
        </div>
      </>
    )
  }

  return (
    <>
      <TopBar
        title="Rapport d'étonnement"
        subtitle={`Section ${currentSection + 1}/${SECTIONS.length} — ${completedSections} complétées`}
      />

      <div className="p-6 page-enter max-w-2xl mx-auto">
        {/* Section nav */}
        <div className="flex items-center gap-1 mb-6 overflow-x-auto pb-1">
          {SECTIONS.map((s, i) => (
            <button
              key={s.id}
              onClick={() => i <= currentSection || isSectionComplete(i - 1) ? setCurrentSection(i) : null}
              className={cn(
                'flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                i === currentSection
                  ? 'bg-[rgba(212,175,55,0.15)] text-[var(--gold)] border-[var(--border-gold)]'
                  : isSectionComplete(i)
                  ? 'bg-[rgba(16,185,129,0.1)] text-[var(--accent-green)] border-[rgba(16,185,129,0.3)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-card)]'
              )}
            >
              {isSectionComplete(i) ? <CheckCircle2 size={11} /> : s.icon}
              <span className="hidden sm:inline">{s.title.split(' ')[0]}</span>
              <span className="sm:hidden">{i + 1}</span>
            </button>
          ))}
        </div>

        {/* Progress bar */}
        <div className="progress-bar mb-6">
          <div
            className="progress-fill transition-all duration-500"
            style={{ width: `${(completedSections / SECTIONS.length) * 100}%` }}
          />
        </div>

        {/* Section card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={section.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] overflow-hidden"
          >
            {/* Section header */}
            <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[rgba(212,175,55,0.1)] flex items-center justify-center text-[var(--gold)]">
                {section.icon}
              </div>
              <div>
                <h2 className="font-semibold text-sm text-[var(--text-primary)]">{section.title}</h2>
                <p className="text-xs text-[var(--text-muted)]">{section.questions.length} question{section.questions.length > 1 ? 's' : ''}</p>
              </div>
            </div>

            {/* Questions */}
            <div className="p-6 space-y-6">
              {section.questions.map(q => (
                <div key={q.id} className="space-y-2">
                  <label className="block text-sm text-[var(--text-primary)] font-medium leading-relaxed">
                    {q.label}
                  </label>
                  {q.type === 'rating' ? (
                    <StarRating
                      value={typeof answers[q.id] === 'number' ? answers[q.id] as number : 0}
                      onChange={v => setAnswer(q.id, v)}
                    />
                  ) : (
                    <textarea
                      value={typeof answers[q.id] === 'string' ? answers[q.id] as string : ''}
                      onChange={e => setAnswer(q.id, e.target.value)}
                      placeholder={q.placeholder}
                      rows={q.rows ?? 3}
                      className={cn(
                        'w-full rounded-xl border bg-[var(--bg-elevated)] text-sm text-[var(--text-primary)]',
                        'px-4 py-3 placeholder:text-[var(--text-muted)] resize-none',
                        'border-[var(--border-card)] focus:border-[var(--border-gold)] focus:outline-none transition-colors'
                      )}
                    />
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-4">
          <button
            onClick={() => setCurrentSection(prev => Math.max(0, prev - 1))}
            disabled={currentSection === 0}
            className="px-4 py-2 rounded-xl text-sm text-[var(--text-muted)] border border-[var(--border-card)] hover:border-[var(--border-gold)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            Précédent
          </button>

          {isLastSection ? (
            <button
              onClick={handleSubmit}
              disabled={!allSectionsDone || submitting}
              className={cn(
                'flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all',
                allSectionsDone && !submitting
                  ? 'bg-[var(--gold)] text-black hover:opacity-90'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border-card)] cursor-not-allowed'
              )}
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  Envoi en cours…
                </>
              ) : (
                <>
                  <Send size={14} />
                  Soumettre le rapport
                </>
              )}
            </button>
          ) : (
            <button
              onClick={() => setCurrentSection(prev => Math.min(SECTIONS.length - 1, prev + 1))}
              disabled={!canAdvance()}
              className={cn(
                'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all',
                canAdvance()
                  ? 'bg-[var(--gold)] text-black hover:opacity-90'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border-card)] cursor-not-allowed'
              )}
            >
              Suivant
              <ChevronRight size={14} />
            </button>
          )}
        </div>

        {/* Bottom hint */}
        <div className="mt-4 flex items-start gap-2 p-3 rounded-xl bg-[rgba(212,175,55,0.05)] border border-[rgba(212,175,55,0.15)]">
          <MessageSquare size={14} className="text-[var(--gold)] flex-shrink-0 mt-0.5" />
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Ce rapport est confidentiel et transmis à ton manager. Tes retours permettent d'améliorer l'expérience Rise pour les futurs newcomers.
          </p>
        </div>
      </div>
    </>
  )
}
