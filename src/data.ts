// Données fictives de l'application modèle. Les dates sont relatives à aujourd'hui (day(n)).
import { day, type CalEvent, type Doc, type Task } from './kit'

export type Client = { id: string; name: string; company: string; email: string; phone: string; city: string; status: 'Actif' | 'Prospect' | 'Inactif'; revenue: number; since: string; notes?: string }
export type Deal = { id: string; title: string; client: string; amount: number; stage: string; due: string }
export type Product = { id: string; name: string; ref: string; category: string; qty: number; min: number; price: number }

export const STAGES = [
  { id: 'nouveau', label: 'Nouveau', tone: 'neutral' as const },
  { id: 'qualifie', label: 'Qualifié', tone: 'info' as const },
  { id: 'proposition', label: 'Proposition', tone: 'warn' as const },
  { id: 'gagne', label: 'Gagné', tone: 'ok' as const },
]

export const clients: Client[] = [
  { id: 'c1', name: 'Camille Laurent', company: 'Maison Laurent', email: 'camille@maison-laurent.example', phone: '06 12 00 01 01', city: 'Lyon', status: 'Actif', revenue: 48200, since: day(-420) },
  { id: 'c2', name: 'Hugo Marchand', company: 'Atelier Marchand', email: 'hugo@atelier-marchand.example', phone: '06 12 00 01 02', city: 'Bordeaux', status: 'Actif', revenue: 31750, since: day(-310) },
  { id: 'c3', name: 'Inès Morel', company: 'Studio Morel', email: 'ines@studio-morel.example', phone: '06 12 00 01 03', city: 'Nantes', status: 'Prospect', revenue: 0, since: day(-12) },
  { id: 'c4', name: 'Louis Perrin', company: 'Perrin & Fils', email: 'louis@perrin-fils.example', phone: '06 12 00 01 04', city: 'Toulouse', status: 'Actif', revenue: 22900, since: day(-198) },
  { id: 'c5', name: 'Sarah Benali', company: 'Cabinet Benali', email: 'sarah@cabinet-benali.example', phone: '06 12 00 01 05', city: 'Marseille', status: 'Prospect', revenue: 0, since: day(-5) },
  { id: 'c6', name: 'Théo Garnier', company: 'Garnier Conseil', email: 'theo@garnier-conseil.example', phone: '06 12 00 01 06', city: 'Lille', status: 'Inactif', revenue: 8400, since: day(-640) },
  { id: 'c7', name: 'Jeanne Roussel', company: 'Roussel Design', email: 'jeanne@roussel-design.example', phone: '06 12 00 01 07', city: 'Paris', status: 'Actif', revenue: 64300, since: day(-510) },
  { id: 'c8', name: 'Malo Fontaine', company: 'Fontaine Habitat', email: 'malo@fontaine-habitat.example', phone: '06 12 00 01 08', city: 'Rennes', status: 'Actif', revenue: 17650, since: day(-95) },
]
export const deals: Deal[] = [
  { id: 'd1', title: 'Refonte du site', client: 'Maison Laurent', amount: 12400, stage: 'proposition', due: day(6) },
  { id: 'd2', title: 'Contrat annuel', client: 'Roussel Design', amount: 28000, stage: 'gagne', due: day(-3) },
  { id: 'd3', title: 'Audit initial', client: 'Studio Morel', amount: 3200, stage: 'nouveau', due: day(12) },
  { id: 'd4', title: 'Extension de gamme', client: 'Perrin & Fils', amount: 9800, stage: 'qualifie', due: day(9) },
  { id: 'd5', title: 'Accompagnement', client: 'Cabinet Benali', amount: 5600, stage: 'nouveau', due: day(15) },
  { id: 'd6', title: 'Formation équipe', client: 'Atelier Marchand', amount: 4300, stage: 'qualifie', due: day(4) },
  { id: 'd7', title: 'Maintenance', client: 'Fontaine Habitat', amount: 6900, stage: 'proposition', due: day(2) },
]
export const events: CalEvent[] = [
  { id: 'e1', title: 'Rendez-vous Maison Laurent', date: day(0), time: '10:00', end: '11:00', tone: 'accent', sub: 'Présentation de la proposition' },
  { id: 'e2', title: 'Appel Studio Morel', date: day(0), time: '14:30', tone: 'info', sub: 'Premier échange' },
  { id: 'e3', title: 'Livraison Perrin & Fils', date: day(1), time: '09:00', tone: 'ok' },
  { id: 'e4', title: 'Point hebdomadaire', date: day(2), time: '16:00', tone: 'neutral' },
  { id: 'e5', title: 'Relance Cabinet Benali', date: day(3), time: '11:30', tone: 'warn' },
  { id: 'e6', title: 'Signature Roussel Design', date: day(5), time: '15:00', tone: 'ok' },
  { id: 'e7', title: 'Visite Fontaine Habitat', date: day(-2), time: '10:30', tone: 'accent' },
]
export const tasks: Task[] = [
  { id: 't1', title: 'Envoyer la proposition à Maison Laurent', done: false, due: day(0), tag: 'Commercial' },
  { id: 't2', title: 'Préparer la facture de mars', done: false, due: day(1), tag: 'Gestion' },
  { id: 't3', title: 'Relancer Cabinet Benali', done: false, due: day(-1), tag: 'Commercial' },
  { id: 't4', title: 'Commander les fournitures', done: true, due: day(-2), tag: 'Stock' },
  { id: 't5', title: 'Mettre à jour les tarifs', done: false, due: day(6), tag: 'Gestion' },
]
export const products: Product[] = [
  { id: 'p1', name: 'Coffret découverte', ref: 'CF-001', category: 'Coffrets', qty: 42, min: 10, price: 39 },
  { id: 'p2', name: 'Carnet relié', ref: 'CR-014', category: 'Papeterie', qty: 6, min: 12, price: 18 },
  { id: 'p3', name: 'Lampe d’atelier', ref: 'LA-220', category: 'Mobilier', qty: 0, min: 3, price: 129 },
  { id: 'p4', name: 'Tablier en lin', ref: 'TL-031', category: 'Textile', qty: 25, min: 8, price: 45 },
  { id: 'p5', name: 'Boîte de rangement', ref: 'BR-102', category: 'Mobilier', qty: 14, min: 5, price: 27 },
  { id: 'p6', name: 'Stylo plume', ref: 'SP-007', category: 'Papeterie', qty: 3, min: 6, price: 62 },
]
export const docs: Doc[] = [
  { id: 'f1', name: 'Devis Maison Laurent.pdf', kind: 'pdf', size: '248 Ko', date: day(-2), tag: 'Devis' },
  { id: 'f2', name: 'Contrat Roussel Design.pdf', kind: 'pdf', size: '512 Ko', date: day(-8), tag: 'Contrat' },
  { id: 'f3', name: 'Inventaire.xlsx', kind: 'sheet', size: '86 Ko', date: day(-1) },
  { id: 'f4', name: 'Photo vitrine.jpg', kind: 'image', size: '1,8 Mo', date: day(-15) },
]
export const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc']
export const revenue = [18, 21, 19, 24, 27, 26, 31, 29, 34, 38, 36, 42].map((n) => n * 1000)
export const revenuePrev = [15, 17, 18, 19, 22, 23, 24, 26, 27, 29, 31, 33].map((n) => n * 1000)
