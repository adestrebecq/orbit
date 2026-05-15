export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          first_name: string
          last_name: string
          email: string
          role: string
          user_role: 'newcomer' | 'manager' | 'buddy' | 'hr' | 'it' | 'admin'
          department: string | null
          start_date: string | null
          trial_end_date: string | null
          manager_id: string | null
          buddy_id: string | null
          office: 'lisbon' | 'luxembourg' | 'geneva' | null
          avatar_url: string | null
          rise_score: number
          orbit_points: number
          current_room_id: number
          disc_profile: string | null
          rise_iq_level: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
      tasks: {
        Row: {
          id: string
          newcomer_id: string
          phase_id: number
          room_id: number
          title: string
          description: string | null
          owner: string
          system: string | null
          status: 'todo' | 'in_progress' | 'done' | 'blocked'
          target_date: string | null
          completed_at: string | null
          points: number
          required: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['tasks']['Row'], 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['tasks']['Insert']>
      }
      badges: {
        Row: {
          id: string
          newcomer_id: string
          badge_id: string
          name: string
          description: string
          icon: string
          unlocked_at: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['badges']['Row'], 'created_at'>
        Update: Partial<Database['public']['Tables']['badges']['Insert']>
      }
      team_members: {
        Row: {
          id: string
          first_name: string
          last_name: string
          role: string
          department: string
          office: 'lisbon' | 'luxembourg' | 'geneva'
          avatar_url: string | null
          disc_profile: string | null
          expertise: string[]
          hobbies: string[]
          bio: string
          video_url: string | null
          linkedin_url: string | null
          email: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['team_members']['Row'], 'created_at'>
        Update: Partial<Database['public']['Tables']['team_members']['Insert']>
      }
      lexique: {
        Row: {
          id: string
          term: string
          definition: string
          category: string
          created_by: string
          validated_by: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['lexique']['Row'], 'created_at'>
        Update: Partial<Database['public']['Tables']['lexique']['Insert']>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}
