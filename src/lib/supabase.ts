import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

let supabase: any = null

if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient(supabaseUrl, supabaseAnonKey)
} else {
  // Lazy client that throws a clear error at runtime, not build time
  supabase = new Proxy({}, {
    get(_target, prop) {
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
          email: string
          full_name: string
          role: 'student' | 'super_admin' | 'sub_admin'
          organization: string | null
          n_id: string | null
          created_at: string
        }
        Insert: {
          id: string
          email: string
          full_name: string
          role: 'student' | 'super_admin' | 'sub_admin'
          organization: string | null
          n_id: string | null
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          role?: 'student' | 'super_admin' | 'sub_admin'
          organization?: string | null
          n_id?: string | null
          created_at?: string
        }
      }
      document_requests: {
        Row: {
          id: string
          user_id: string
          document_type: string
          organization_category: string
          status: 'pending' | 'verified' | 'rejected'
          binary_data: string | null
          verification_code: string | null
          verified_by: string | null
          admin_notes: string | null
          created_at: string
          updated_at: string
          verified_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          document_type: string
          organization_category: string
          status?: 'pending' | 'verified' | 'rejected'
          binary_data?: string | null
          verification_code?: string | null
          verified_by?: string | null
          admin_notes?: string | null
          created_at?: string
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          document_type?: string
          organization_category?: string
          status?: 'pending' | 'verified' | 'rejected'
          binary_data?: string | null
          verification_code?: string | null
          verified_by?: string | null
          admin_notes?: string | null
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
    }
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type DocumentRequest = Database['public']['Tables']['document_requests']['Row']
export type Organization = Database['public']['Tables']['organizations']['Row']
