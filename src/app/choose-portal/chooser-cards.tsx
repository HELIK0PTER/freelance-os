'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AmbientBackground } from '@/components/ui/AmbientBackground'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { motion } from 'framer-motion'

const cards = [
  {
    href: '/developper/dashboard',
    icon: 'terminal',
    title: 'Espace Développeur',
    description: 'Gérez vos projets, clients, finances et prospection.',
    gradient: 'linear-gradient(135deg, rgba(0,122,255,0.12), rgba(175,82,222,0.10))',
    borderColor: 'rgba(0,122,255,0.20)',
    iconColor: 'rgba(0,122,255,0.85)',
  },
  {
    href: '/portal',
    icon: 'view_kanban',
    title: 'Portail Client',
    description: 'Suivez vos projets, soumettez des tickets et consultez vos demandes.',
    gradient: 'linear-gradient(135deg, rgba(52,211,153,0.12), rgba(48,209,88,0.10))',
    borderColor: 'rgba(52,211,153,0.20)',
    iconColor: 'rgba(52,211,153,0.85)',
  },
]

export function ChooserCards() {
  // Mouse tracking for wet glass effect
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      document.querySelectorAll<HTMLElement>('.glass-wet').forEach((el) => {
        const rect = el.getBoundingClientRect()
        el.style.setProperty('--mouse-x', `${((e.clientX - rect.left) / rect.width) * 100}%`)
        el.style.setProperty('--mouse-y', `${((e.clientY - rect.top) / rect.height) * 100}%`)
      })
    }
    window.addEventListener('mousemove', handler)
    return () => window.removeEventListener('mousemove', handler)
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <AmbientBackground />

      <div className="w-full max-w-[640px] space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="text-center space-y-2"
        >
          <h1 className="heading-display text-[28px]">Bienvenue</h1>
          <p className="text-[var(--text-secondary)] text-[14px]">
            Choisissez l&apos;espace auquel vous souhaitez accéder.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {cards.map((card, i) => (
            <motion.div
              key={card.href}
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: 0.5,
                delay: 0.15 + i * 0.1,
                ease: [0.4, 0, 0.2, 1],
              }}
            >
              <Link href={card.href} className="block">
                <div className="glass-card glass-wet p-7 h-full transition-all duration-200 hover:-translate-y-1 flex flex-col items-center text-center gap-4">
                  <div
                    className="glass w-14 h-14 rounded-2xl flex items-center justify-center"
                    style={{
                      background: card.gradient,
                      borderColor: card.borderColor,
                    }}
                  >
                    <MaterialIcon name={card.icon} size={24} style={{ color: card.iconColor }} />
                  </div>
                  <div>
                    <p className="text-[var(--text-primary)] font-semibold text-[15px]">
                      {card.title}
                    </p>
                    <p className="text-[var(--text-secondary)] text-[12px] mt-1.5 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
