'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Shield } from 'lucide-react'
import { COMMANDER_MESSAGES } from '@/data/missions'
import { useOrbitStore } from '@/store/orbit'

export function CommanderBanner() {
  const { profile } = useOrbitStore()
  const [dismissed, setDismissed] = useState(false)

  if (!profile || dismissed) return null

  const message = profile.riseScore >= 86
    ? COMMANDER_MESSAGES.find(m => m.id === 'moon_reached')
    : COMMANDER_MESSAGES.find(m => m.id === 'intro')

  if (!message) return null

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10, height: 0 }}
          className="commander-frame p-4 mb-6"
        >
          <div className="flex items-start gap-3">
            <div
              className="w-9 h-9 rounded-lg bg-gradient-to-br from-[var(--gold)] to-[var(--copper)] flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{ boxShadow: 'var(--glow-gold)' }}
            >
              <Shield size={16} className="text-black" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-mono tracking-widest text-[var(--gold)] uppercase">
                  Le Commandant
                </span>
                <div className="flex-1 h-px bg-[var(--border-gold)]" />
              </div>
              <p className="text-sm font-semibold text-[var(--text-primary)] mb-0.5">{message.title}</p>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {message.body.replace('[prénom]', profile.firstName)}
              </p>
            </div>
            <button
              onClick={() => setDismissed(true)}
              className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors flex-shrink-0"
            >
              <X size={14} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
