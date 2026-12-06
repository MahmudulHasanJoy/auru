import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

let supabase: SupabaseClient | null = null

if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient(supabaseUrl, supabaseAnonKey)
} else {
  supabase = new Proxy({}, {
    get(_target: any, prop: string) {
      throw new Error(
        'Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Copy .env.example to .env.local and fill in your Supabase credentials.'
      )
    },
  })
}

export { supabase }

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          phone: string | null
          nid_number: string | null
          birth_certificate_number: string | null
          full_name: string | null
          role: 'student' | 'super_admin' | 'sub_admin'
          organization: string | null
          face_verified: boolean
          nid_photo_url: string | null
          face_verification_data: any
          created_at: string
        }
        Insert: {
          id: string
          email?: string
          phone?: string
          nid_number?: string
          birth_certificate_number?: string
          full_name?: string
          role?: 'student' | 'super_admin' | 'sub_admin'
          organization?: string
          face_verified?: boolean
          nid_photo_url?: string
          face_verification_data?: any
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          phone?: string
          nid_number?: string
          birth_certificate_number?: string
          full_name?: string
          role?: 'student' | 'super_admin' | 'sub_admin'
          organization?: string
          face_verified?: boolean
          nid_photo_url?: string
          face_verification_data?: any
          created_at?: string
        }
      }
      document_requests: {
        Row: {
          id: string
          user_id: string
          document_type: 'transcript' | 'driving_license' | 'family_card' | 'result'
          organization_category: string
          status: 'pending' | 'verified' | 'rejected'
          document_photo_binary: string | null
          face_photo_binary: string | null
          face_verified: boolean
          face_match_score: number | null
          verification_code: string | null
          verified_by: string | null
          admin_notes: string | null
          cross_device_session_id: string | null
          created_at: string
          updated_at: string
          verified_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          document_type: 'transcript' | 'driving_license' | 'family_card' | 'result'
          organization_category: string
          status?: 'pending' | 'verified' | 'rejected'
          document_photo_binary?: string | null
          face_photo_binary?: string | null
          face_verified?: boolean
          face_match_score?: number | null
          verification_code?: string | null
          verified_by?: string | null
          admin_notes?: string | null
          cross_device_session_id?: string | null
          created_at?: string
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          document_type?: 'transcript' | 'driving_license' | 'family_card' | 'result'
          organization_category?: string
          status?: 'pending' | 'verified' | 'rejected'
          document_photo_binary?: string | null
          face_photo_binary?: string | null
          face_verified?: boolean
          face_match_score?: number | null
          verification_code?: string | null
          verified_by?: string | null
          admin_notes?: string | null
          cross_device_session_id?: string | null
          created_at?: string
          updated_at?: string
          verified_at?: string | null
        }
      }
      organizations: {
        Row: {
          id: string
          name: string
          code: string
          type: 'super' | 'sub'
          description: string | null
        }
        Insert: {
          id?: string
          name: string
          code: string
          type: 'super' | 'sub'
          description?: string | null
        }
        Update: {
          id?: string
          name?: string
          code?: string
          type?: 'super' | 'sub'
          description?: string | null
        }
      }
      face_verification_sessions: {
        Row: {
          id: string
          user_id: string
          session_token: string
          device_type: 'laptop' | 'mobile'
          status: 'initiated' | 'captured' | 'verified' | 'failed' | 'expired'
          face_photo_binary: string | null
          nid_photo_binary: string | null
          match_score: number | null
          head_movement_completed: boolean
          movements: any
          created_at: string
          expires_at: string
        }
        Insert: {
          id?: string
          user_id: string
          session_token: string
          device_type: 'laptop' | 'mobile'
          status?: 'initiated' | 'captured' | 'verified' | 'failed' | 'expired'
          face_photo_binary?: string | null
          nid_photo_binary?: string | null
          match_score?: number | null
          head_movement_completed?: boolean
          movements?: any
          created_at?: string
          expires_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          session_token?: string
          device_type?: 'laptop' | 'mobile'
          status?: 'initiated' | 'captured' | 'verified' | 'failed' | 'expired'
          face_photo_binary?: string | null
          nid_photo_binary?: string | null
          match_score?: number | null
          head_movement_completed?: boolean
          movements?: any
          created_at?: string
          expires_at?: string
        }
      }
    }
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type DocumentRequest = Database['public']['Tables']['document_requests']['Row']
export type Organization = Database['public']['Tables']['organizations']['Row']
export type FaceSession = Database['public']['Tables']['face_verification_sessions']['Row']
