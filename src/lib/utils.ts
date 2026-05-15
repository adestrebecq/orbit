import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getRiseScoreStatus(score: number): {
  label: string
  color: string
  nextLabel: string
  nextThreshold: number
} {
  if (score <= 20) return { label: 'Ground', color: '#94a3b8', nextLabel: 'Climbing', nextThreshold: 21 }
  if (score <= 60) return { label: 'Climbing', color: '#f59e0b', nextLabel: 'Cruising', nextThreshold: 61 }
  if (score <= 85) return { label: 'Cruising', color: '#6366f1', nextLabel: 'Moon', nextThreshold: 86 }
  return { label: 'Moon', color: '#d4af37', nextLabel: 'Moon', nextThreshold: 100 }
}

export function formatPoints(points: number): string {
  if (points >= 1000) return `${(points / 1000).toFixed(1)}k`
  return points.toString()
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function getDaysUntil(date: string | Date): number {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  return Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
}
