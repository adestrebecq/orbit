import { create } from 'zustand'
import type { NewcomerProfile, Task, Badge, Notification, MissionRoom, PCTracker, Innovation } from '@/types'
import { MISSION_ROOMS, ALL_BADGES, DEFAULT_TASKS } from '@/data/missions'
import { getRiseScoreStatus } from '@/lib/utils'

// J+N offsets per phase (relative to startDate)
const PHASE_DUE_DAYS: Record<number, number> = {
  1: -21, 2: -14, 3: -7, 4: -3,
  5: -7,  6: 0,
  7: -7,  8: 3,   9: 7,
  10: 7,  11: 7,  12: 14, 13: 7,
  14: 14, 15: 21,
  16: 0,  17: 0,
  18: 30,
  19: 20,
  20: 45,
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

interface OrbitStore {
  // Profile
  profile: NewcomerProfile | null
  setProfile: (profile: NewcomerProfile) => void

  // Tasks
  tasks: Task[]
  setTasks: (tasks: Task[]) => void
  completeTask: (taskId: string) => void
  uploadFile: (taskId: string, fileName: string) => void

  // Computed rooms
  rooms: MissionRoom[]
  computeRooms: () => void

  // Notifications
  notifications: Notification[]
  addNotification: (n: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void
  markRead: (id: string) => void
  markAllRead: () => void
  clearAll: () => void

  // PC Tracker
  pcTracker: PCTracker

  // Innovations
  innovations: Innovation[]
  addInnovation: (data: Omit<Innovation, 'id' | 'votes' | 'userVoted' | 'createdAt'>) => void
  voteInnovation: (id: string) => void

  // UI state
  celebrationBadge: Badge | null
  setCelebrationBadge: (badge: Badge | null) => void
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
}

const DEMO_START = '2026-04-24'

function buildDemoProfile(): NewcomerProfile {
  return {
    id: 'demo-newcomer',
    firstName: 'Sophie',
    lastName: 'Laurent',
    email: 'sophie.laurent@rise.com',
    role: 'Analyste Patrimoine',
    department: 'Family Office',
    startDate: DEMO_START,
    trialEndDate: addDays(DEMO_START, 90),
    managerId: 'manager-1',
    buddyId: 'buddy-1',
    office: 'geneva',
    riseScore: 62,
    orbitPoints: 1240,
    badges: ALL_BADGES.map((b, i) =>
      i < 4 ? { ...b, unlocked: true, unlockedAt: new Date().toISOString() } : { ...b }
    ),
    status: 'Cruising',
    currentRoomId: 9,
    discProfile: 'DI',
    riseIqLevel: 'Confirmed',
  }
}

function buildDemoTasks(): Task[] {
  return DEFAULT_TASKS.map((t, i) => {
    const dueOffset = PHASE_DUE_DAYS[t.phaseId]
    const targetDate = dueOffset !== undefined ? addDays(DEMO_START, dueOffset) : undefined
    return {
      ...t,
      id: `task-${i}`,
      description: '',
      status: (i < 51 ? 'done' : i < 55 ? 'in_progress' : 'todo') as Task['status'],
      points: t.points,
      required: t.required,
      ...(targetDate ? { targetDate } : {}),
    }
  })
}

function buildDemoAlerts(tasks: Task[]): Notification[] {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const alerts: Notification[] = []
  tasks.forEach(t => {
    if (!t.required || t.status === 'done' || !t.targetDate || t.owner !== 'newcomer') return
    const due = new Date(t.targetDate)
    due.setHours(0, 0, 0, 0)
    const diffDays = Math.floor((today.getTime() - due.getTime()) / 86400000)
    if (diffDays > 0) {
      alerts.push({
        id: `alert-${t.id}`,
        type: 'alert',
        title: 'Rappel manager envoyé',
        body: `"${t.title}" — ${diffDays}j de retard. Votre manager a été notifié.`,
        read: false,
        createdAt: new Date(due.getTime() + 86400000).toISOString(),
        link: '/workflow',
      })
    } else if (diffDays === 0) {
      alerts.push({
        id: `due-${t.id}`,
        type: 'alert',
        title: 'À rendre aujourd\'hui',
        body: `"${t.title}" est attendu pour aujourd'hui.`,
        read: false,
        createdAt: new Date().toISOString(),
        link: '/workflow',
      })
    }
  })
  return alerts.slice(0, 6)
}

function computeRoomsFromTasks(tasks: Task[]): MissionRoom[] {
  return MISSION_ROOMS.map((room, idx) => {
    const roomTasks = tasks.filter(t => t.roomId === room.id)
    const done = roomTasks.filter(t => t.status === 'done').length
    const total = roomTasks.length
    const completionPercent = total > 0 ? Math.round((done / total) * 100) : 0
    const completed = completionPercent === 100
    const inProgress = !completed && done > 0
    const prevRoomComplete = idx === 0 || computeRoomComplete(tasks, MISSION_ROOMS[idx - 1].id)
    const unlocked = idx === 0 || prevRoomComplete || inProgress || completed

    return { ...room, unlocked, completed, inProgress, completionPercent }
  })
}

function computeRoomComplete(tasks: Task[], roomId: number): boolean {
  const roomTasks = tasks.filter(t => t.roomId === roomId && t.required)
  return roomTasks.length > 0 && roomTasks.every(t => t.status === 'done')
}

function checkAndUnlockBadges(
  tasks: Task[],
  badges: Badge[],
  riseScore: number
): { badges: Badge[]; newlyUnlocked: Badge | null } {
  const updated = badges.map(b => ({ ...b }))
  let newlyUnlocked: Badge | null = null

  function tryUnlock(id: string) {
    const b = updated.find(x => x.id === id)
    if (b && !b.unlocked) {
      b.unlocked = true
      b.unlockedAt = new Date().toISOString()
      if (!newlyUnlocked) newlyUnlocked = { ...b }
    }
  }

  // dossier_boucle: all newcomer upload tasks done
  const uploadTasks = tasks.filter(t => t.requiresUpload && t.owner === 'newcomer')
  if (uploadTasks.length > 0 && uploadTasks.every(t => t.status === 'done')) {
    tryUnlock('dossier_boucle')
  }

  // arsenal_complet: all IT tasks done
  const itTasks = tasks.filter(t => t.owner === 'it')
  if (itTasks.length > 0 && itTasks.every(t => t.status === 'done')) {
    tryUnlock('arsenal_complet')
  }

  // cyber_secure: cybersécurité quiz done
  const cyberTask = tasks.find(t => t.title.toLowerCase().includes('cybersécurité') && t.owner === 'newcomer')
  if (cyberTask?.status === 'done') tryUnlock('cyber_secure')

  // pro_service: best practices quiz done
  const bestTask = tasks.find(t => t.title.toLowerCase().includes('best practices') && t.owner === 'newcomer')
  if (bestTask?.status === 'done') tryUnlock('pro_service')

  // transmission_reussie: newcomer presentation done
  const presTask = tasks.find(t => t.title.includes('Formulaire de présentation') && t.owner === 'newcomer')
  if (presTask?.status === 'done') tryUnlock('transmission_reussie')

  // etoile_montante: riseScore > 85
  if (riseScore > 85) tryUnlock('etoile_montante')

  // moon_walker: all newcomer tasks done
  const newcomerTasks = tasks.filter(t => t.owner === 'newcomer')
  if (newcomerTasks.length > 0 && newcomerTasks.every(t => t.status === 'done')) {
    tryUnlock('moon_walker')
  }

  return { badges: updated, newlyUnlocked }
}

const DEMO_INNOVATIONS: Innovation[] = [
  {
    id: 'inv-1',
    title: 'Guide de bienvenue illustré',
    description: 'Créer un PDF visuel avec les essentiels Rise — culture, entités, outils — pour les nouveaux arrivants.',
    category: 'RH',
    authorId: 'n2',
    authorName: 'Lucas Martin',
    votes: 12,
    userVoted: false,
    status: 'validated',
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
  },
  {
    id: 'inv-2',
    title: 'Déjeuner mensuel inter-bureaux en visio',
    description: 'Organiser un déjeuner mensuel informel en visio réunissant les 3 bureaux pour renforcer la cohésion.',
    category: 'Culture',
    authorId: 'n3',
    authorName: 'Chloé Bernard',
    votes: 9,
    userVoted: true,
    status: 'done',
    createdAt: new Date(Date.now() - 21 * 86400000).toISOString(),
  },
  {
    id: 'inv-3',
    title: 'Intégration Slack → Orbit pour les notifications',
    description: 'Envoyer les notifications Orbit directement dans Slack pour éviter de devoir changer d\'outil.',
    category: 'Tech',
    authorId: 'demo-newcomer',
    authorName: 'Sophie Laurent',
    votes: 7,
    userVoted: false,
    status: 'in_progress',
    createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
  },
  {
    id: 'inv-4',
    title: 'Quiz DISC pour les managers aussi',
    description: 'Permettre aux managers de voir le profil DISC de leurs nouveaux collaborateurs avant l\'arrivée.',
    category: 'Process',
    authorId: 'n4',
    authorName: 'Marie Fontaine',
    votes: 5,
    userVoted: false,
    status: 'pending',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
]

export const useOrbitStore = create<OrbitStore>((set, get) => ({
  profile: buildDemoProfile(),
  setProfile: (profile) => set({ profile }),

  tasks: buildDemoTasks(),
  setTasks: (tasks) => {
    set({ tasks })
    get().computeRooms()
  },

  uploadFile: (taskId, fileName) => {
    const tasks = get().tasks.map(t =>
      t.id === taskId
        ? { ...t, uploadedFile: fileName, status: 'done' as const, completedAt: new Date().toISOString() }
        : t
    )
    set({ tasks })
    get().computeRooms()

    const task = tasks.find(t => t.id === taskId)
    if (task && task.points > 0) {
      const profile = get().profile
      if (profile) {
        const newPoints = profile.orbitPoints + task.points
        const newScore = Math.min(100, Math.round((newPoints / 2000) * 100))
        const status = getRiseScoreStatus(newScore).label as NewcomerProfile['status']
        const { badges, newlyUnlocked } = checkAndUnlockBadges(tasks, profile.badges, newScore)
        set({
          profile: { ...profile, orbitPoints: newPoints, riseScore: newScore, status, badges },
          ...(newlyUnlocked ? { celebrationBadge: newlyUnlocked } : {}),
        })
        if (newlyUnlocked) {
          get().addNotification({
            type: 'badge',
            title: `Badge débloqué : ${newlyUnlocked.name}`,
            body: newlyUnlocked.description,
          })
        }
      }
      get().addNotification({
        type: 'points',
        title: `+${task.points} Orbit Points`,
        body: `"${task.title}" — fichier déposé`,
      })
    }
  },

  completeTask: (taskId) => {
    const tasks = get().tasks.map(t =>
      t.id === taskId ? { ...t, status: 'done' as const, completedAt: new Date().toISOString() } : t
    )
    set({ tasks })
    get().computeRooms()

    const task = tasks.find(t => t.id === taskId)
    if (task && task.points > 0) {
      const profile = get().profile
      if (profile) {
        const newPoints = profile.orbitPoints + task.points
        const newScore = Math.min(100, Math.round((newPoints / 2000) * 100))
        const status = getRiseScoreStatus(newScore).label as NewcomerProfile['status']
        const { badges, newlyUnlocked } = checkAndUnlockBadges(tasks, profile.badges, newScore)
        set({
          profile: { ...profile, orbitPoints: newPoints, riseScore: newScore, status, badges },
          ...(newlyUnlocked ? { celebrationBadge: newlyUnlocked } : {}),
        })
        if (newlyUnlocked) {
          get().addNotification({
            type: 'badge',
            title: `Badge débloqué : ${newlyUnlocked.name}`,
            body: newlyUnlocked.description,
          })
        }
      }
      get().addNotification({
        type: 'points',
        title: `+${task.points} Orbit Points`,
        body: `"${task.title}" complétée`,
      })
    }
  },

  rooms: computeRoomsFromTasks(buildDemoTasks()),
  computeRooms: () => {
    const rooms = computeRoomsFromTasks(get().tasks)
    set({ rooms })
  },

  notifications: buildDemoAlerts(buildDemoTasks()),
  addNotification: (n) => {
    const notif: Notification = {
      ...n,
      id: `notif-${Date.now()}`,
      createdAt: new Date().toISOString(),
      read: false,
    }
    set(state => ({ notifications: [notif, ...state.notifications].slice(0, 50) }))
  },
  markRead: (id) =>
    set(state => ({
      notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n),
    })),
  markAllRead: () =>
    set(state => ({
      notifications: state.notifications.map(n => ({ ...n, read: true })),
    })),
  clearAll: () => set({ notifications: [] }),

  pcTracker: {
    status: 'delivered',
    eta: addDays(DEMO_START, -3),
    lastUpdated: new Date().toISOString(),
    model: 'MacBook Pro M3 14"',
  },

  innovations: DEMO_INNOVATIONS,
  addInnovation: (data) => {
    const innovation: Innovation = {
      ...data,
      id: `inv-${Date.now()}`,
      votes: 0,
      userVoted: false,
      createdAt: new Date().toISOString(),
    }
    set(state => ({ innovations: [innovation, ...state.innovations] }))
    get().addNotification({
      type: 'task',
      title: 'Idée soumise',
      body: `"${data.title}" est en attente de validation.`,
    })
  },
  voteInnovation: (id) =>
    set(state => ({
      innovations: state.innovations.map(inv =>
        inv.id === id
          ? { ...inv, votes: inv.userVoted ? inv.votes - 1 : inv.votes + 1, userVoted: !inv.userVoted }
          : inv
      ),
    })),

  celebrationBadge: null,
  setCelebrationBadge: (badge) => set({ celebrationBadge: badge }),

  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}))
