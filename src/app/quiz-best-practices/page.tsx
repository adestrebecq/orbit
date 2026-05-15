'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { TopBar } from '@/components/layout/TopBar'
import { useOrbitStore } from '@/store/orbit'
import { cn } from '@/lib/utils'
import {
  CheckCircle2, XCircle, ChevronRight, Trophy, Zap, RotateCcw,
  BookOpen, AlertTriangle,
} from 'lucide-react'
import Link from 'next/link'

interface Question {
  id: number
  category: string
  question: string
  options: string[]
  correct: number
  explanation: string
}

const FINANCE_QUESTIONS: Question[] = [
  {
    id: 1,
    category: 'Organisation',
    question: 'Où doit-on enregistrer ses fichiers de travail ?',
    options: [
      'Sur son PC local pour aller plus vite',
      'Dans le Sharepoint, dans le dossier de la société concernée',
      'Dans sa boîte mail comme pièce jointe',
      "Sur un Google Drive personnel",
    ],
    correct: 1,
    explanation: "Tous les fichiers doivent être dans le Sharepoint. Les fichiers en local ne sont pas sauvegardés, pas accessibles aux collègues, et perdus en cas de panne.",
  },
  {
    id: 2,
    category: 'Organisation',
    question: 'Quelle est la convention de nommage des fichiers ?',
    options: [
      'Date_NomFichier',
      'NomFichier_Version',
      'Company_YY.MM_Name File',
      'NomFichier_Company',
    ],
    correct: 2,
    explanation: "La convention est Company_YY.MM_Name File. Elle permet d'identifier immédiatement la société, la période et la nature du fichier.",
  },
  {
    id: 3,
    category: 'Organisation',
    question: "Comment archiver les anciennes versions d'un fichier ?",
    options: [
      'Les renommer avec le suffixe _Old',
      'Les supprimer si elles ont plus de 3 mois',
      "Les déplacer dans un dossier 'Archive'",
      "Les envoyer par email à son N+1",
    ],
    correct: 2,
    explanation: "On archive toujours dans un dossier 'Archive', jamais 'Old'. Ce nom est la convention Rise et permet à tous de retrouver l'historique.",
  },
  {
    id: 4,
    category: 'Emails',
    question: "Quel est le format d'objet d'un email professionnel chez Rise ?",
    options: [
      'Sujet [Company]',
      '[Company] Sujet',
      'RE: Company - Sujet',
      'Company/Sujet',
    ],
    correct: 1,
    explanation: "Le format est [Company] Sujet — le nom de la société en premier entre crochets. Exemple : [Rise SA] Facture octobre 2025.",
  },
  {
    id: 5,
    category: 'Emails',
    question: "Quelle est la priorité le matin à l'arrivée au bureau ?",
    options: [
      "Répondre à tous les emails reçus",
      "Appeler les fournisseurs en attente",
      "Traiter les tâches Notion avant ses emails",
      "Regarder le calendrier de la journée",
    ],
    correct: 2,
    explanation: "Le Notion liste les tâches urgentes à ne pas rater. Il faut le traiter avant d'ouvrir sa messagerie pour ne pas se laisser emporter par les emails au détriment des priorités.",
  },
  {
    id: 6,
    category: 'Routine',
    question: "Dans quel ordre s'effectue la routine comptable du matin ?",
    options: [
      "Mails → Banques → Factures → Balance âgée",
      "Banques → Factures → Balance âgée → Mails",
      "Factures → Banques → Mails → Balance âgée",
      "Balance âgée → Factures → Banques → Mails",
    ],
    correct: 1,
    explanation: "La routine est : (1) Lettrer les banques, (2) Enregistrer les factures d'achat, (3) Lettrer les opérations + point balance âgée, (4) Traiter les mails.",
  },
  {
    id: 7,
    category: 'Routine',
    question: "Que faire si une TVA déductible n'est pas compensée dans les 6 mois ?",
    options: [
      "Attendre qu'elle soit compensée naturellement",
      "Faire une demande de remboursement sur le mois de la déclaration où il y a un crédit",
      "La passer en charge",
      "En informer son manager uniquement",
    ],
    correct: 1,
    explanation: "Si la TVA n'est pas compensée prévisionnellement dans les 6 mois par de la TVA déductible, il faut faire la demande de remboursement.",
  },
  {
    id: 8,
    category: 'Responsabilité',
    question: "Je suis responsable de mes sociétés. Que faire si je n'obtiens pas de réponse à une question ?",
    options: [
      "Attendre — la réponse viendra",
      "Classer le dossier et passer à autre chose",
      "Relancer et, si nécessaire, remonter le point à mon N+1",
      "Envoyer un deuxième email identique au premier",
    ],
    correct: 2,
    explanation: "Il ne suffit pas d'envoyer un email. Je dois m'assurer d'obtenir une réponse. Si je n'y arrive pas, je remonte à mon N+1.",
  },
]

const ODOO_QUESTIONS: Question[] = [
  {
    id: 9,
    category: 'Odoo',
    question: "Comment doit-on soumettre une facture fournisseur dans Odoo ?",
    options: [
      "Télécharger le PDF et l'importer manuellement",
      "Saisir manuellement toutes les informations",
      "Transférer le mail reçu directement dans Odoo",
      "Scanner la facture papier",
    ],
    correct: 2,
    explanation: "Il faut toujours transférer le mail reçu dans Odoo pour conserver l'historique de l'origine de la facture. Ne jamais télécharger le PDF et l'importer.",
  },
  {
    id: 10,
    category: 'Odoo',
    question: "Le montant de TVA calculé par Odoo est incorrect. Que faire ?",
    options: [
      "Modifier manuellement le montant de TVA pour corriger",
      "Supprimer la ligne de TVA et la ressaisir",
      "Corriger le code Taxe utilisé",
      "Contacter le service IT",
    ],
    correct: 2,
    explanation: "Ne jamais modifier le montant de TVA manuellement. Odoo calcule sur base du code Taxe — c'est le code Taxe qu'il faut corriger.",
  },
  {
    id: 11,
    category: 'Odoo',
    question: "Quand demander la validation de l'IBAN d'un fournisseur à Treasury@rise.fo ?",
    options: [
      "Uniquement quand on doit effectuer un paiement",
      "Immédiatement lors de la création du fournisseur",
      "Dans les 48h suivant la création",
      "À la fin du mois, en batch",
    ],
    correct: 1,
    explanation: "Demander la validation immédiatement lors de la création. Ne pas attendre de devoir payer — il peut y avoir des délais de validation chez SISID d'un minimum de 4 jours.",
  },
  {
    id: 12,
    category: 'Odoo',
    question: "Comment libeller une écriture comptable récurrente ?",
    options: [
      "Numéro de facture uniquement",
      "Nom du fournisseur uniquement",
      "Nature de l'opération + mois concerné",
      "Date + montant",
    ],
    correct: 2,
    explanation: "Le libellé doit indiquer la nature de l'opération et, si récurrence, le mois concerné. Cela permet de retrouver et comprendre l'écriture sans retracer tout le dossier.",
  },
  {
    id: 13,
    category: 'Odoo',
    question: "Que faire pour un remboursement de caution client ?",
    options: [
      "Créer un nouveau fournisseur au nom du client",
      "Passer par le module Client pour éviter de créer un fournisseur",
      "Faire une saisie manuelle en OD",
      "Demander à l'équipe IT de faire l'opération",
    ],
    correct: 1,
    explanation: "Passer par le module Client pour effectuer le remboursement. Cela évite de devoir créer un nouveau fournisseur et maintient la cohérence du plan de comptes.",
  },
]

const VALIDATION_QUESTIONS: Question[] = [
  ...FINANCE_QUESTIONS.slice(0, 3),
  ...ODOO_QUESTIONS.slice(0, 3),
  {
    id: 14,
    category: 'Organisation',
    question: "Quelle est la structure des dossiers dans le Sharepoint ?",
    options: [
      "Année → Société → Type de document",
      "Type → Société → Année",
      "Société → Typologie (Accounting/Fiscal/Legal/Social) → Documentation précise → Année",
      "Société → Année → Tous les fichiers",
    ],
    correct: 2,
    explanation: "La structure est : Société → Typologie (Accounting, Fiscal, Legal, Social) → Documentation précise (Liasse, TVA, etc.) → Année.",
  },
  {
    id: 15,
    category: 'Emails',
    question: "Si je reçois un mail concernant une de mes sociétés sans en comprendre la teneur…",
    options: [
      "Je l'archive et j'attends d'en savoir plus",
      "Je le transfère à mon N+1 sans le lire",
      "Je demande à mon N+1 pour comprendre le traitement à apporter",
      "Je réponds en demandant plus d'informations au destinataire",
    ],
    correct: 2,
    explanation: "Je dois comprendre la teneur de tout mail concernant mes sociétés. Si ce n'est pas le cas, je n'hésite pas à demander à mon N+1.",
  },
]

const QUIZ_CONFIG = {
  finance: {
    title: 'Quiz Best Practices Finance',
    subtitle: 'Organisation, emails, routine comptable',
    taskTitle: 'Quiz best practices Finance validé',
    questions: FINANCE_QUESTIONS,
    color: 'var(--gold)',
    icon: '💰',
    passMark: 60,
    points: 250,
  },
  odoo: {
    title: 'Quiz Best Practices Odoo',
    subtitle: 'Saisie, TVA, fournisseurs, optimisation',
    taskTitle: 'Quiz best practices Odoo validé',
    questions: ODOO_QUESTIONS,
    color: 'var(--accent-purple)',
    icon: '⚙️',
    passMark: 60,
    points: 200,
  },
  validation: {
    title: 'Validation des acquis globale',
    subtitle: 'Finance, Odoo & organisation Rise',
    taskTitle: 'Validation des acquis globale',
    questions: VALIDATION_QUESTIONS,
    color: 'var(--status-moon)',
    icon: '🏆',
    passMark: 70,
    points: 300,
  },
}

type QuizType = keyof typeof QUIZ_CONFIG
type Phase = 'intro' | 'quiz' | 'result'

function QuizContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { tasks, completeTask } = useOrbitStore()

  const quizType: QuizType = (searchParams.get('type') as QuizType) ?? 'finance'
  const config = QUIZ_CONFIG[quizType] ?? QUIZ_CONFIG.finance

  const [phase, setPhase] = useState<Phase>('intro')
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<(number | null)[]>(Array(config.questions.length).fill(null))
  const [revealed, setRevealed] = useState(false)

  const question = config.questions[current]
  const selectedAnswer = answers[current]
  const isCorrect = selectedAnswer === question?.correct
  const score = answers.filter((a, i) => a === config.questions[i]?.correct).length
  const percent = Math.round((score / config.questions.length) * 100)
  const passed = percent >= config.passMark

  const linkedTask = tasks.find(t => t.title === config.taskTitle && t.owner === 'newcomer')
  const alreadyDone = linkedTask?.status === 'done'

  function selectAnswer(idx: number) {
    if (revealed) return
    const next = [...answers]
    next[current] = idx
    setAnswers(next)
  }

  function confirm() {
    if (selectedAnswer === null) return
    setRevealed(true)
  }

  function next() {
    setRevealed(false)
    if (current < config.questions.length - 1) {
      setCurrent(current + 1)
    } else {
      setPhase('result')
      if (passed && linkedTask && !alreadyDone) {
        completeTask(linkedTask.id)
      }
    }
  }

  function restart() {
    setPhase('intro')
    setCurrent(0)
    setAnswers(Array(config.questions.length).fill(null))
    setRevealed(false)
  }

  return (
    <>
      <TopBar title={config.title} subtitle={config.subtitle} />

      <div className="p-6 page-enter flex flex-col items-center">
        <div className="w-full max-w-xl">

          {/* Quiz type selector when no type param */}
          {!searchParams.get('type') && phase === 'intro' && (
            <div className="mb-6 grid grid-cols-1 gap-3">
              {(Object.entries(QUIZ_CONFIG) as [QuizType, typeof QUIZ_CONFIG.finance][]).map(([key, cfg]) => (
                <Link
                  key={key}
                  href={`/quiz-best-practices?type=${key}`}
                  className="card p-5 rounded-2xl hover:border-[var(--border-gold)] transition-all group cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-3xl">{cfg.icon}</span>
                    <div className="flex-1">
                      <div className="font-semibold text-[var(--text-primary)]">{cfg.title}</div>
                      <div className="text-xs text-[var(--text-muted)]">{cfg.subtitle}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-xs font-mono" style={{ color: cfg.color }}>+{cfg.points} pts</span>
                      <span className="text-[10px] text-[var(--text-muted)]">{cfg.questions.length} questions</span>
                    </div>
                    <ChevronRight size={14} className="text-[var(--text-muted)] group-hover:text-[var(--gold)] transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* ── INTRO ── */}
          <AnimatePresence mode="wait">
            {phase === 'intro' && searchParams.get('type') && (
              <motion.div
                key="intro"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-5"
              >
                <div className="card-gold p-8 rounded-2xl text-center">
                  <div className="text-5xl mb-4">{config.icon}</div>
                  <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] mb-2">{config.title}</h2>
                  <p className="text-sm text-[var(--text-secondary)] mb-6">{config.subtitle}</p>

                  <div className="grid grid-cols-3 gap-4 mb-8">
                    {[
                      { label: 'Questions', value: config.questions.length },
                      { label: 'Score minimum', value: `${config.passMark}%` },
                      { label: 'Points à gagner', value: `+${config.points}` },
                    ].map(stat => (
                      <div key={stat.label} className="p-3 rounded-xl bg-[var(--bg-elevated)]">
                        <div className="font-display text-xl font-bold" style={{ color: config.color }}>{stat.value}</div>
                        <div className="text-[10px] text-[var(--text-muted)]">{stat.label}</div>
                      </div>
                    ))}
                  </div>

                  {alreadyDone ? (
                    <div className="flex flex-col items-center gap-3">
                      <div className="flex items-center gap-2 text-[var(--accent-green)]">
                        <CheckCircle2 size={16} />
                        <span className="text-sm font-semibold">Quiz déjà validé</span>
                      </div>
                      <button
                        onClick={() => setPhase('quiz')}
                        className="px-6 py-2.5 rounded-xl border border-[var(--border-card)] text-sm text-[var(--text-secondary)] hover:border-[var(--border-gold)] transition-all"
                      >
                        Refaire le quiz
                      </button>
                    </div>
                  ) : (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setPhase('quiz')}
                      className="w-full py-4 rounded-xl font-bold text-black"
                      style={{ background: `linear-gradient(135deg, ${config.color}, ${config.color}cc)` }}
                    >
                      Commencer le quiz →
                    </motion.button>
                  )}
                </div>
              </motion.div>
            )}

            {/* ── QUIZ ── */}
            {phase === 'quiz' && question && (
              <motion.div
                key={`q-${current}`}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                {/* Progress */}
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    {current + 1} / {config.questions.length}
                  </span>
                  <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-elevated)]">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: config.color }}
                      animate={{ width: `${((current + 1) / config.questions.length) * 100}%` }}
                      transition={{ duration: 0.4 }}
                    />
                  </div>
                  <span
                    className="text-[10px] px-2 py-0.5 rounded-full font-mono"
                    style={{ background: `${config.color}20`, color: config.color }}
                  >
                    {question.category}
                  </span>
                </div>

                {/* Question card */}
                <div className="card p-6 rounded-2xl">
                  <h2 className="font-display text-lg font-bold text-[var(--text-primary)] leading-snug mb-5">
                    {question.question}
                  </h2>

                  <div className="space-y-2.5">
                    {question.options.map((opt, i) => {
                      let style = 'border-[var(--border-card)] bg-[var(--bg-elevated)]'
                      let textColor = 'text-[var(--text-secondary)]'
                      if (revealed) {
                        if (i === question.correct) {
                          style = 'border-[rgba(16,185,129,0.5)] bg-[rgba(16,185,129,0.08)]'
                          textColor = 'text-[var(--accent-green)]'
                        } else if (i === selectedAnswer && i !== question.correct) {
                          style = 'border-[rgba(239,68,68,0.5)] bg-[rgba(239,68,68,0.06)]'
                          textColor = 'text-[var(--accent-red)]'
                        }
                      } else if (i === selectedAnswer) {
                        style = 'border-[var(--border-gold)] bg-[rgba(212,175,55,0.08)]'
                        textColor = 'text-[var(--gold)]'
                      }

                      return (
                        <button
                          key={i}
                          onClick={() => selectAnswer(i)}
                          disabled={revealed}
                          className={cn(
                            'w-full text-left px-4 py-3 rounded-xl border transition-all text-sm',
                            style, textColor,
                            !revealed && 'hover:border-[var(--border-gold)] hover:text-[var(--text-primary)] cursor-pointer'
                          )}
                        >
                          <div className="flex items-start gap-3">
                            <span className="w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5"
                              style={{
                                borderColor: revealed && i === question.correct ? 'var(--accent-green)'
                                  : revealed && i === selectedAnswer ? 'var(--accent-red)'
                                    : i === selectedAnswer ? 'var(--gold)' : 'currentColor'
                              }}>
                              {revealed && i === question.correct ? <CheckCircle2 size={11} /> : String.fromCharCode(65 + i)}
                            </span>
                            <span className="flex-1">{opt}</span>
                          </div>
                        </button>
                      )
                    })}
                  </div>

                  {/* Explanation */}
                  <AnimatePresence>
                    {revealed && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-4 overflow-hidden"
                      >
                        <div
                          className="p-3 rounded-xl text-xs leading-relaxed"
                          style={{
                            background: isCorrect ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.06)',
                            borderLeft: `3px solid ${isCorrect ? 'var(--accent-green)' : 'var(--accent-red)'}`,
                            color: 'var(--text-secondary)',
                            paddingLeft: '12px',
                          }}
                        >
                          <div className="flex items-center gap-1.5 mb-1 font-semibold"
                            style={{ color: isCorrect ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                            {isCorrect
                              ? <><CheckCircle2 size={12} /> Correct</>
                              : <><XCircle size={12} /> Incorrect</>
                            }
                          </div>
                          {question.explanation}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Actions */}
                {!revealed ? (
                  <button
                    onClick={confirm}
                    disabled={selectedAnswer === null}
                    className="w-full py-3 rounded-xl font-bold text-black disabled:opacity-40 transition-all"
                    style={{ background: `linear-gradient(135deg, ${config.color}, ${config.color}cc)` }}
                  >
                    Valider ma réponse
                  </button>
                ) : (
                  <button
                    onClick={next}
                    className="w-full py-3 rounded-xl font-bold text-black transition-all hover:opacity-90"
                    style={{ background: `linear-gradient(135deg, ${config.color}, ${config.color}cc)` }}
                  >
                    {current < config.questions.length - 1 ? 'Question suivante →' : 'Voir les résultats →'}
                  </button>
                )}
              </motion.div>
            )}

            {/* ── RESULT ── */}
            {phase === 'result' && (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-5"
              >
                <div className="card-gold p-8 rounded-2xl text-center">
                  <div className="text-5xl mb-3">{passed ? '🎉' : '📚'}</div>
                  <div className="font-display text-4xl font-bold mb-1" style={{ color: config.color }}>
                    {percent}%
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] mb-1">
                    {score} bonne{score > 1 ? 's' : ''} réponse{score > 1 ? 's' : ''} sur {config.questions.length}
                  </p>

                  {passed ? (
                    <div className="mt-4 flex flex-col items-center gap-2">
                      <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(16,185,129,0.1)] border border-[rgba(16,185,129,0.3)]">
                        <CheckCircle2 size={14} className="text-[var(--accent-green)]" />
                        <span className="text-sm font-semibold text-[var(--accent-green)]">Quiz validé !</span>
                      </div>
                      {!alreadyDone && (
                        <div className="flex items-center gap-1.5 text-xs text-[var(--gold)]">
                          <Zap size={11} />
                          +{config.points} Orbit Points remportés
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-4 flex items-center justify-center gap-2 text-sm text-[var(--status-climbing)]">
                      <AlertTriangle size={14} />
                      Score minimum requis : {config.passMark}% — révise et réessaie !
                    </div>
                  )}
                </div>

                {/* Score breakdown */}
                <div className="card p-5 rounded-2xl">
                  <div className="text-xs font-mono text-[var(--text-muted)] uppercase tracking-wider mb-3">Détail des réponses</div>
                  <div className="space-y-2">
                    {config.questions.map((q, i) => {
                      const wasCorrect = answers[i] === q.correct
                      return (
                        <div key={q.id} className="flex items-start gap-3">
                          {wasCorrect
                            ? <CheckCircle2 size={14} className="text-[var(--accent-green)] flex-shrink-0 mt-0.5" />
                            : <XCircle size={14} className="text-[var(--accent-red)] flex-shrink-0 mt-0.5" />
                          }
                          <span className="text-xs text-[var(--text-secondary)] leading-snug flex-1">
                            {q.question}
                          </span>
                          <span className="text-[10px] font-mono flex-shrink-0"
                            style={{ color: wasCorrect ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                            {q.category}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={restart}
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-[var(--border-card)] text-sm text-[var(--text-secondary)] hover:border-[var(--border-gold)] transition-all"
                  >
                    <RotateCcw size={13} />
                    Recommencer
                  </button>
                  <Link
                    href="/workflow"
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-black transition-all hover:opacity-90"
                    style={{ background: `linear-gradient(135deg, ${config.color}, ${config.color}cc)` }}
                  >
                    <Trophy size={13} />
                    Voir le workflow
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  )
}

export default function QuizBestPracticesPage() {
  return (
    <Suspense fallback={<div className="p-6 flex items-center justify-center"><div className="orbit-loader" /></div>}>
      <QuizContent />
    </Suspense>
  )
}
