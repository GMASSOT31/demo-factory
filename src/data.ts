// Données fictives du salon. Les dates sont relatives à aujourd'hui (day(n)).
import { day, parseDay } from './kit'

export type Stylist = { id: string; name: string; role: string; color: string }
export type Service = { id: string; name: string; category: 'Coupe' | 'Couleur' | 'Coiffage et soins'; duration: number; price: number }
export type Client = { id: string; name: string; phone: string; email: string; stylistId: string; since: string; notes?: string }
export type Status = 'prevu' | 'confirme' | 'venue' | 'absente'
export type Appt = { id: string; clientId: string; serviceId: string; stylistId: string; date: string; time: string; status: Status; reminded?: boolean; note?: string }

export const OPEN = 9 * 60, CLOSE = 19 * 60, LUNCH = [12 * 60 + 30, 13 * 60 + 30] as const
export const CAPACITY = CLOSE - OPEN - (LUNCH[1] - LUNCH[0])
export const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0) }
export const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
export const SLOTS = Array.from({ length: (CLOSE - OPEN) / 30 }, (_, i) => toTime(OPEN + i * 30))

const dow = (off: number) => parseDay(day(off)).getDay()
/** Jour de référence : aujourd'hui, ou samedi si le salon est fermé (dimanche). */
export const REF_OFF = dow(0) === 0 ? -1 : 0
export const REF = day(REF_OFF)
export const NEXT_OFF = dow(REF_OFF + 1) === 0 ? REF_OFF + 2 : REF_OFF + 1
export const NEXT = day(NEXT_OFF)
export const MONDAY_OFF = REF_OFF - ((dow(REF_OFF) + 6) % 7)
export const weekDays = (w = 0) => Array.from({ length: 6 }, (_, i) => day(MONDAY_OFF + w * 7 + i))

export const stylists: Stylist[] = [
  { id: 'k1', name: 'Élodie', role: 'Coloriste', color: 'var(--accent)' },
  { id: 'k2', name: 'Samia', role: 'Coiffeuse', color: 'var(--info)' },
  { id: 'k3', name: 'Chloé', role: 'Coiffeuse', color: 'var(--warn)' },
]

export const services: Service[] = [
  { id: 's1', name: 'Coupe et brushing', category: 'Coupe', duration: 60, price: 46 },
  { id: 's2', name: 'Brushing', category: 'Coiffage et soins', duration: 30, price: 26 },
  { id: 's3', name: 'Coupe homme', category: 'Coupe', duration: 30, price: 24 },
  { id: 's4', name: 'Coupe enfant', category: 'Coupe', duration: 30, price: 16 },
  { id: 's5', name: 'Couleur racines', category: 'Couleur', duration: 90, price: 62 },
  { id: 's6', name: 'Balayage', category: 'Couleur', duration: 150, price: 98 },
  { id: 's7', name: 'Mèches', category: 'Couleur', duration: 120, price: 82 },
  { id: 's8', name: 'Lissage brésilien', category: 'Coiffage et soins', duration: 180, price: 165 },
  { id: 's9', name: 'Chignon de soirée', category: 'Coiffage et soins', duration: 60, price: 68 },
  { id: 's10', name: 'Soin profond', category: 'Coiffage et soins', duration: 30, price: 22 },
]
const WEIGHTS: [string, number][] = [['s1', 31], ['s2', 14], ['s3', 5], ['s4', 6], ['s5', 16], ['s6', 9], ['s7', 6], ['s8', 2], ['s9', 4], ['s10', 7]]

const names: [string, string?][] = [
  ['Camille Laurent', 'Couleur 6.34, pose 35 min. Préfère le samedi matin.'], ['Nadia Belkacem', 'Cheveux fins, pas de dégradé trop court.'], ['Sophie Marchand'], ['Julie Perrin', 'Allergie à l’ammoniaque : coloration sans.'],
  ['Inès Morel'], ['Léa Fontaine', 'Balayage miel tous les trois mois.'], ['Marion Garnier'], ['Pauline Roussel'], ['Amandine Chevalier', 'Vient avec ses deux enfants le mercredi.'],
  ['Céline Dubois'], ['Aurélie Lambert'], ['Manon Girard', 'Lissage deux fois par an.'], ['Élise Bonnet'], ['Charlotte Faure'], ['Mathilde Renard'], ['Laura Meunier'],
  ['Hugo Barbier'], ['Thomas Leroy'], ['Karim Haddad'],
  ['Valérie Colin', 'N’est pas revenue depuis l’été.'], ['Sandrine Picard'], ['Émilie Royer'], ['Nathalie Brun', 'Avait demandé un devis pour un lissage.'], ['Océane Masson'],
]
export const clients: Client[] = names.map(([name, notes], i) => ({
  id: `c${i + 1}`, name, notes,
  phone: `06 12 00 ${String(10 + i).padStart(2, '0')} ${String(11 + ((i * 7) % 80)).padStart(2, '0')}`,
  email: `${name.split(' ')[0].toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')}.${name.split(' ')[1].toLowerCase()}@courriel.example`,
  stylistId: stylists[i % 3].id, since: day(-60 - ((i * 53) % 700)),
}))

// Générateur déterministe : un carnet réaliste avec ses trous et quelques absences.
function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
function build(): Appt[] {
  const r = rng(20240), out: Appt[] = [], now = new Date().getHours() * 60 + new Date().getMinutes()
  const svc = (id: string) => services.find((s) => s.id === id)!
  const pick = () => { let x = r() * 100; for (const [id, w] of WEIGHTS) { if ((x -= w) < 0) return svc(id) } return svc('s1') }
  let n = 0
  for (let off = MONDAY_OFF - 28; off <= MONDAY_OFF + 12; off++) {
    if (dow(off) === 0) continue
    const used = new Set<number>()
    const ahead = off - REF_OFF, pGap = ahead <= 0 ? 0.2 : Math.min(0.78, 0.3 + ahead * 0.07)
    for (const k of stylists) {
      let t = OPEN
      while (t < CLOSE) {
        if (t >= LUNCH[0] && t < LUNCH[1]) { t = LUNCH[1]; continue }
        if (r() < pGap) { t += r() < 0.6 ? 30 : 60; continue }
        let s = pick()
        if (k.id !== 'k1' && s.category === 'Couleur' && r() < 0.5) s = svc('s1')
        const limit = t < LUNCH[0] ? LUNCH[0] : CLOSE
        if (t + s.duration > limit) s = svc(r() < 0.5 ? 's2' : 's3')
        if (t + s.duration > limit) { t += 30; continue }
        let ci = 0
        for (let i = 0; i < 12; i++) { ci = s.id === 's3' && i < 4 ? 16 + Math.floor(r() * 3) : Math.floor(r() * 19); if (!used.has(ci)) break }
        used.add(ci)
        const end = t + s.duration, u = r()
        const status: Status = ahead < 0 ? (u < 0.045 ? 'absente' : 'venue') : ahead === 0 ? (end <= now ? 'venue' : u < 0.85 ? 'confirme' : 'prevu') : off === NEXT_OFF ? (u < 0.4 ? 'confirme' : 'prevu') : 'prevu'
        out.push({ id: `a${++n}`, clientId: clients[ci].id, serviceId: s.id, stylistId: k.id, date: day(off), time: toTime(t), status })
        t = end
      }
    }
  }
  // Clientes perdues de vue : dernière visite ancienne, aucun rendez-vous à venir.
  ;[[20, -74, 's5'], [21, -96, 's1'], [22, -121, 's6'], [23, -88, 's1'], [24, -67, 's7'], [20, -130, 's1'], [22, -210, 's6']].forEach(([c, off, s]) =>
    out.push({ id: `a${++n}`, clientId: `c${c}`, serviceId: s as string, stylistId: stylists[(c as number) % 3].id, date: day(off as number), time: '10:00', status: 'venue' }))
  return out
}
export const appts: Appt[] = build()
