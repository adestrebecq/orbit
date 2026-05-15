'use client'

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useOrbitStore } from '@/store/orbit'

export function CelebrationOverlay() {
  const { celebrationBadge, setCelebrationBadge } = useOrbitStore()

  useEffect(() => {
    if (celebrationBadge) {
      const timer = setTimeout(() => setCelebrationBadge(null), 4000)
      return () => clearTimeout(timer)
    }
  }, [celebrationBadge, setCelebrationBadge])

  return (
    <AnimatePresence>
      {celebrationBadge && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto"
            onClick={() => setCelebrationBadge(null)}
          />

          {/* Badge card */}
          <motion.div
            initial={{ scale: 0, rotate: -20, y: 40 }}
            animate={{ scale: 1, rotate: 0, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: -20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="relative z-10 card-gold p-8 text-center max-w-xs mx-4 rounded-2xl"
            style={{ boxShadow: 'var(--glow-gold)' }}
          >
            <div className="text-xs font-mono tracking-widest text-[var(--gold)] uppercase mb-3">
              Achievement Unlocked
            </div>
            <div className="text-6xl mb-4 badge-unlock inline-block">
              {celebrationBadge.icon}
            </div>
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] mb-2">
              {celebrationBadge.name}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {celebrationBadge.description}
            </p>

            {/* Confetti dots */}
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 rounded-full"
                style={{
                  backgroundColor: i % 2 === 0 ? 'var(--gold)' : 'var(--accent-purple)',
                  left: `${10 + i * 12}%`,
                  top: '10%',
                }}
                initial={{ y: 0, opacity: 1, scale: 1 }}
                animate={{
                  y: [-20, -80 - Math.random() * 60],
                  x: [(Math.random() - 0.5) * 40],
                  opacity: [1, 0],
                  scale: [1, 0.5],
                  rotate: [0, 360 * (Math.random() > 0.5 ? 1 : -1)],
                }}
                transition={{ duration: 1.5, delay: 0.3 + i * 0.05, ease: 'easeOut' }}
              />
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
