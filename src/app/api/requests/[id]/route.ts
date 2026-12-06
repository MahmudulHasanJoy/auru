import { NextResponse } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { supabase } from '@/lib/supabase'

/**
 * Extract the authenticated user ID from the request cookies.
 */
async function getAuthUserId(request: Request): Promise<string | null> {
  try {
    const cookieHeader = request.headers.get('cookie') || ''
    const cookies: Record<string, string> = {}
    cookieHeader.split(';').forEach((part) => {
      const [name, ...valueParts] = part.split('=')
      if (name) cookies[name.trim()] = valueParts.join('=')
    })

    const supabaseServer = createServerClient(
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

    const { data: { user } } = await supabaseServer.auth.getUser()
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

/**
 * Check if the user can access a specific document request.
 * Admins can access all; regular users can only access their own.
 */
async function canAccessRequest(userId: string, requestId: string): Promise<boolean> {
  if (await isAdmin(userId)) return true

  const { data } = await supabase!
    .from('document_requests')
    .select('id')
    .eq('id', requestId)
    .eq('user_id', userId)
    .single()
  return !!data
}

/**
 * Fields that are allowed to be updated via PATCH.
 */
const ALLOWED_UPDATE_FIELDS = [
  'status',
  'admin_notes',
  'verified_by',
  'verified_at',
]

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const userId = await getAuthUserId(request)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!(await canAccessRequest(userId, params.id))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { data, error } = await supabase!
    .from('document_requests')
    .select('*, profiles(full_name, email, role, organization)')
    .eq('id', params.id)
    .single()

  if (error) {
    return NextResponse.json({ error: 'Failed to fetch request' }, { status: 500 })
  }
  if (!data) {
    return NextResponse.json({ error: 'Request not found' }, { status: 404 })
  }

  return NextResponse.json(data)
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const userId = await getAuthUserId(request)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!(await canAccessRequest(userId, params.id))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  let body: any
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  // Only allow specific fields to be updated
  const updatePayload: Record<string, any> = { updated_at: new Date().toISOString() }
  for (const field of ALLOWED_UPDATE_FIELDS) {
    if (body[field] !== undefined) {
      updatePayload[field] = body[field]
    }
  }

  // If status is being set to verified, set verified_at and verified_by
  if (body.status === 'verified') {
    updatePayload.verified_at = new Date().toISOString()
    updatePayload.verified_by = userId
  }

  const { data, error } = await supabase!
    .from('document_requests')
    .update(updatePayload)
    .eq('id', params.id)
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: 'Failed to update request' }, { status: 500 })
  }

  return NextResponse.json(data)
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const userId = await getAuthUserId(request)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!(await canAccessRequest(userId, params.id))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { error } = await supabase!
    .from('document_requests')
    .delete()
    .eq('id', params.id)

  if (error) {
    return NextResponse.json({ error: 'Failed to delete request' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
