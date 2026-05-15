// ─── Roles ─────────────────────────────────────────────────────────────────
export type UserRole = 'newcomer' | 'manager' | 'buddy' | 'hr' | 'it' | 'admin'

// ─── Rise Score States ──────────────────────────────────────────────────────
export type RiseScoreState = 'Ground' | 'Climbing' | 'Cruising' | 'Moon'

// ─── Mission Rooms (10 salles) ──────────────────────────────────────────────
export interface MissionRoom {
  id: number
  name: string
  subtitle: string
  phases: number[]
  icon: string
  unlocked: boolean
  completed: boolean
  inProgress: boolean
  completionPercent: number
}

// ─── Task / Phase ───────────────────────────────────────────────────────────
export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'blocked'
export type TaskOwner = 'newcomer' | 'manager' | 'hr' | 'it' | 'buddy' | 'finance' | 'system'

export interface Task {
  id: string
  phaseId: number
  roomId: number
  title: string
  description: string
  owner: TaskOwner
  requiresUpload?: boolean
  uploadedFile?: string
  quizUrl?: string
  system?: string
  status: TaskStatus
  targetDate?: string
  completedAt?: string
  points: number
  required: boolean
}

// ─── Phase ──────────────────────────────────────────────────────────────────
export interface Phase {
  id: number
  roomId: number
  name: string
  description: string
  tasks: Task[]
}

// ─── Badge ──────────────────────────────────────────────────────────────────
export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  unlocked: boolean
  unlockedAt?: string
  condition: string
}

// ─── Newcomer Profile ───────────────────────────────────────────────────────
export interface NewcomerProfile {
  id: string
  firstName: string
  lastName: string
  email: string
  role: string
  department: string
  startDate: string
  trialEndDate: string
  managerId: string
  buddyId?: string
  office: 'lisbon' | 'luxembourg' | 'geneva'
  avatarUrl?: string
  riseScore: number
  orbitPoints: number
  badges: Badge[]
  status: RiseScoreState
  currentRoomId: number
  discProfile?: string
  riseIqLevel?: 'Starter' | 'Confirmed' | 'Expert' | 'Native'
}

// ─── Team Member ─────────────────────────────────────────────────────────────
export interface TeamMember {
  id: string
  firstName: string
  lastName: string
  role: string
  department: string
  office: 'lisbon' | 'luxembourg' | 'geneva'
  avatarUrl?: string
  discProfile?: string
  expertise: string[]
  hobbies: string[]
  bio: string
  videoUrl?: string
  videoWatched?: boolean
  linkedinUrl?: string
  email: string
}

// ─── Buddy Point ─────────────────────────────────────────────────────────────
export interface BuddyPoint {
  id: string
  day: 5 | 10 | 30
  scheduledDate: string
  completedAt?: string
  answers?: Record<string, string>
}

// ─── PC Tracker ──────────────────────────────────────────────────────────────
export type PCStatus = 'ordered' | 'preparing' | 'shipped' | 'delivered'

export interface PCTracker {
  status: PCStatus
  eta?: string
  lastUpdated: string
  model?: string
}

// ─── Notification ─────────────────────────────────────────────────────────────
export interface Notification {
  id: string
  type: 'badge' | 'points' | 'task' | 'message' | 'alert'
  title: string
  body: string
  read: boolean
  createdAt: string
  link?: string
}

// ─── Commander Message ────────────────────────────────────────────────────────
export interface CommanderMessage {
  id: string
  trigger: string
  title: string
  body: string
  type: 'intro' | 'challenge' | 'congrats' | 'final'
}

// ─── Lexique Entry ────────────────────────────────────────────────────────────
export type LexiqueCategory = 'Finance' | 'Juridique' | 'RH' | 'Tech' | 'Rise' | 'H4' | 'Entités'

export interface LexiqueEntry {
  id: string
  term: string
  definition: string
  category: LexiqueCategory
  createdBy: string
  validatedBy?: string
  createdAt: string
}

// ─── Innovation ───────────────────────────────────────────────────────────────
export type InnovationStatus = 'pending' | 'validated' | 'in_progress' | 'done'
export type InnovationCategory = 'Process' | 'Tech' | 'Culture' | 'Client' | 'RH'

export interface Innovation {
  id: string
  title: string
  description: string
  category: InnovationCategory
  authorId: string
  authorName: string
  votes: number
  userVoted: boolean
  status: InnovationStatus
  createdAt: string
}
