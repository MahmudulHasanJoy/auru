import { NextResponse } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { supabase } from '@/lib/supabase'

/**
 * Extract the authenticated user ID from the request cookies.
 * Returns null if no valid session exists.
 */
async function getAuthUserId(request: Request): Promise<string | null> {
  try {
    const cookieHeader = request.headers.get('cookie') || ''
    const cookies: Record<string, string> = {}
    cookieHeader.split(';').forEach((part) => {
      const [name, ...valueParts] = part.split('=')
      if (name) cookies[name.trim()] = valueParts.join('=')
    })

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookies[name]
          },
          set(name: string, value: string, options?: CookieOptions) {
            cookies[name] = value
          },
          remove(name: string, options?: CookieOptions) {
            delete cookies[name]
          },
        },
      }
    )

    const { data: { user } } = await supabase.auth.getUser()
    return user?.id ?? null
  } catch {
    return null
  }
}

/**
 * Check if the authenticated user is an admin (super_admin or sub_admin).
 */
async function isAdmin(userId: string): Promise<boolean> {
  if (!supabase) return false
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .single()
  return profile?.role === 'super_admin' || profile?.role === 'sub_admin'
}

export async function GET(request: Request) {
  const userId = await getAuthUserId(request)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userIsAdmin = await isAdmin(userId)

  let query = supabase!
    .from('document_requests')
    .select('*, profiles(full_name, email, role, organization)')
    .order('created_at', { ascending: false })

  // Non-admins can only see their own requests
  if (!userIsAdmin) {
    query = query.eq('user_id', userId)
  }

  const { data, error } = await query

  if (error) {
    // Don't expose internal error details to the client
    return NextResponse.json({ error: 'Failed to fetch requests' }, { status: 500 })
  }

  return NextResponse.json(data)
}

export async function POST(request: Request) {
  const userId = await getAuthUserId(request)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: any
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  // Validate required fields
  const allowedDocumentTypes = ['transcript', 'driving_license', 'family_card', 'result']
  if (!body.document_type || !allowedDocumentTypes.includes(body.document_type)) {
    return NextResponse.json({ error: 'Invalid document_type' }, { status: 400 })
  }
  if (!body.organization_category || typeof body.organization_category !== 'string') {
    return NextResponse.json({ error: 'organization_category is required' }, { status: 400 })
  }

  // Never trust client-provided user_id — always use the authenticated user
  const insertPayload = {
    user_id: userId,
    document_type: body.document_type,
    organization_category: body.organization_category,
    status: 'pending' as const,
    document_photo_binary: body.document_photo_binary ?? null,
    face_photo_binary: body.face_photo_binary ?? null,
    face_verified: body.face_verified ?? false,
    face_match_score: body.face_match_score ?? null,
    verification_code: body.verification_code ?? null,
    cross_device_session_id: body.cross_device_session_id ?? null,
  }

  const { data, error } = await supabase!
    .from('document_requests')
    .insert(insertPayload)
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: 'Failed to create request' }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}
