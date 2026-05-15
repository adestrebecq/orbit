'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { TopBar } from '@/components/layout/TopBar'
import { MapPin, Phone, Mail, Train, Home, Heart, Building2, ExternalLink } from 'lucide-react'

const OFFICES = [
  {
    id: 'lisbon',
    city: 'Lisbonne',
    country: 'Portugal',
    flag: '🇵🇹',
    address: 'Avenida da Liberdade 110, 1250-146 Lisboa',
    email: 'lisbon@rise.com',
    phone: '+351 21 000 0000',
    mapUrl: 'https://maps.google.com/?q=Avenida+da+Liberdade+110,+Lisboa',
    description: 'Notre bureau flagship au cœur de Lisbonne, sur la majestueuse Avenida da Liberdade. À deux pas des ambassades et du quartier financier.',
    guides: [
      { icon: Train, title: 'Transports', items: ['Métro : Avenida (Ligne Bleue)', 'Bus : lignes 758, 790', 'Vélo : stations Gira à proximité'] },
      { icon: Home, title: 'Logement', items: ['Quartiers prisés : Príncipe Real, Bairro Alto, Chiado', 'Prix moyen : 1 200–1 800 €/mois', 'Agences recommandées : Remax, ERA'] },
      { icon: Heart, title: 'Vie locale', items: ['Cuisine incontournable : pastéis de nata, bacalhau', 'Sortie : LX Factory, Time Out Market', "Santé : Clínica CUF d'Infante Santo"] },
    ],
    contacts: ['Sofia Pereira', 'Miguel Santos'],
    color: '#10b981',
  },
  {
    id: 'luxembourg',
    city: 'Luxembourg',
    country: 'Luxembourg',
    flag: '🇱🇺',
    address: '26 Boulevard Royal, L-2449 Luxembourg',
    email: 'luxembourg@rise.com',
    phone: '+352 00 00 00 00',
    mapUrl: 'https://maps.google.com/?q=26+Boulevard+Royal,+Luxembourg',
    description: 'Au cœur du quartier financier de la capitale, Boulevard Royal. Accès immédiat aux principales institutions financières européennes.',
    guides: [
      { icon: Train, title: 'Transports', items: ['Tram : arrêt Hamilius', 'Bus : lignes 2, 4, 8', 'CFL : Gare centrale à 10 min à pied'] },
      { icon: Home, title: 'Logement', items: ['Quartiers : Kirchberg, Limpertsberg, Belair', 'Prix moyen : 1 800–2 800 €/mois', 'Agences : Inowai, Engel & Völkers'] },
      { icon: Heart, title: 'Vie locale', items: ['Cuisine : rieslingspaschtéit, judd mat gaardebounen', 'Sortie : Grund, Clausen', 'Santé : Centre Hospitalier de Luxembourg'] },
    ],
    contacts: ['Thomas Klein', 'Camille Roux'],
    color: '#6366f1',
  },
  {
    id: 'geneva',
    city: 'Genève',
    country: 'Suisse',
    flag: '🇨🇭',
    address: 'Rue du Rhône 14, 1204 Genève',
    email: 'geneva@rise.com',
    phone: '+41 22 000 0000',
    mapUrl: 'https://maps.google.com/?q=Rue+du+Rhône+14,+Genève',
    description: "Dans le quartier des banques, rue du Rhône. Vue sur le jet d'eau et accès facile aux institutions internationales. Siège historique de Rise.",
    guides: [
      { icon: Train, title: 'Transports', items: ['TPG : tram 12 (Bel-Air)', 'CFF : Gare Cornavin à 15 min', 'Vélo : partage Publibike'] },
      { icon: Home, title: 'Logement', items: ['Quartiers : Eaux-Vives, Carouge, Plainpalais', 'Prix moyen : 1 800–3 000 CHF/mois', 'Agences : Naef, Privaxis'] },
      { icon: Heart, title: 'Vie locale', items: ['Cuisine : fondue, raclette, rösti', 'Sortie : Carouge, quai des Bergues', 'Santé : HUG, Hirslanden Clinique des Grangettes'] },
    ],
    contacts: ['Alexandre Fontaine', 'Marie Dubois', 'Nicolas Bernard'],
    color: '#d4af37',
  },
]

export default function BureauxPage() {
  const [selected, setSelected] = useState(OFFICES[2])

  return (
    <>
      <TopBar title="Nos bureaux" subtitle="3 capitales, une équipe Rise" />

      <div className="p-6 page-enter">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Office selector */}
          <div className="space-y-3">
            {OFFICES.map((office, i) => (
              <motion.button
                key={office.id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                onClick={() => setSelected(office)}
                className={`w-full text-left p-4 rounded-2xl border transition-all ${
                  selected.id === office.id
                    ? 'border-[var(--border-gold)] bg-[rgba(212,175,55,0.06)]'
                    : 'border-[var(--border-card)] bg-[var(--bg-card)] hover:border-[rgba(255,255,255,0.15)]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{office.flag}</span>
                  <div>
                    <div className="font-display text-lg font-bold text-[var(--text-primary)]">{office.city}</div>
                    <div className="text-xs text-[var(--text-muted)]">{office.country}</div>
                  </div>
                  <div
                    className="ml-auto w-2 h-2 rounded-full"
                    style={{ backgroundColor: office.color, boxShadow: selected.id === office.id ? `0 0 8px ${office.color}` : 'none' }}
                  />
                </div>
                <div className="mt-2 text-xs text-[var(--text-muted)] truncate">{office.address}</div>
              </motion.button>
            ))}

            {/* Map placeholder */}
            <div className="card rounded-2xl overflow-hidden" style={{ height: '180px', background: `linear-gradient(135deg, var(--bg-card) 0%, var(--bg-elevated) 100%)` }}>
              <div className="h-full flex flex-col items-center justify-center gap-2 text-[var(--text-muted)]">
                <MapPin size={28} style={{ color: selected.color }} />
                <span className="text-xs">Carte interactive</span>
                <a
                  href={selected.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs hover:text-[var(--gold)] transition-colors"
                  style={{ color: selected.color }}
                >
                  Ouvrir sur Google Maps <ExternalLink size={10} />
                </a>
              </div>
            </div>
          </div>

          {/* Office detail */}
          <div className="lg:col-span-2 space-y-5">
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="card-gold p-6 rounded-2xl"
            >
              <div className="flex items-start gap-4 mb-4">
                <span className="text-4xl">{selected.flag}</span>
                <div>
                  <h2 className="font-display text-2xl font-bold" style={{ color: selected.color }}>
                    {selected.city}
                  </h2>
                  <div className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)] mt-1">
                    <MapPin size={13} />
                    {selected.address}
                  </div>
                </div>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">{selected.description}</p>
              <div className="flex gap-4">
                <a href={`mailto:${selected.email}`} className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--gold)] transition-colors">
                  <Mail size={12} />{selected.email}
                </a>
                <a href={`tel:${selected.phone}`} className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--gold)] transition-colors">
                  <Phone size={12} />{selected.phone}
                </a>
              </div>
            </motion.div>

            {/* Guides */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {selected.guides.map((guide, i) => (
                <motion.div
                  key={guide.title}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="card p-4 rounded-xl"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <guide.icon size={14} style={{ color: selected.color }} />
                    <span className="text-xs font-semibold text-[var(--text-primary)] uppercase tracking-wider">{guide.title}</span>
                  </div>
                  <ul className="space-y-1.5">
                    {guide.items.map(item => (
                      <li key={item} className="flex items-start gap-1.5 text-xs text-[var(--text-secondary)]">
                        <span className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: selected.color }} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>

            {/* Contacts */}
            <div className="card p-4 rounded-xl">
              <div className="text-xs font-mono text-[var(--text-muted)] uppercase tracking-wider mb-3">
                Contacts Rise sur place
              </div>
              <div className="flex flex-wrap gap-2">
                {selected.contacts.map(name => (
                  <div
                    key={name}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-card)]"
                  >
                    <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[var(--accent-purple)] to-[var(--accent-blue)] flex items-center justify-center text-[9px] font-bold text-white">
                      {name.split(' ').map(w => w[0]).join('')}
                    </div>
                    <span className="text-xs text-[var(--text-secondary)]">{name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
