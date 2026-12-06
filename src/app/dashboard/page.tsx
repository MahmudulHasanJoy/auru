'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    async function load() {
      if (!supabase) {
        setLoading(false)
        return
      }
      const { data: { user: u } } = await supabase.auth.getUser()
      if (!mounted) return
      setUser(u)
      if (!u) {
        setLoading(false)
        return
      }

      const { data: p } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', u.id)
        .single()
      if (mounted) setProfile(p)

      const { data: r } = await supabase
        .from('document_requests')
        .select('*')
        .eq('user_id', u.id)
        .order('created_at', { ascending: false })
      if (mounted) setRequests(r || [])
      if (mounted) setLoading(false)
    }

    load()
    return () => { mounted = false }
  }, [])

  if (loading) return <div className="p-8 text-center text-bd-mute">Loading...</div>
  if (!user) return <div className="p-8 text-bd-ink">Not authenticated. <a href="/login" className="text-bd-green font-medium hover:text-bd-greenDark hover:underline">Sign in</a></div>

  const isAdmin = profile?.role === 'super_admin' || profile?.role === 'sub_admin'
  const faceVerified = profile?.face_verified

  // Redirect to face setup if not verified
  if (!faceVerified && !isAdmin) {
    return (
      <div className="max-w-md mx-auto py-12 px-4">
        <div className="card-official text-center">
          <div className="seal-icon-red mx-auto mb-4">
            !
          </div>
          <h2 className="text-xl font-bold text-bd-ink mb-2">Face Verification Required</h2>
          <p className="text-bd-mute text-sm mb-6">
            You must verify your face against your NID before accessing documents.
          </p>
          <a href="/face-setup" className="btn-primary">
            Set Up Face Verification
          </a>
        </div>
      </div>
    )
  }

  const DOCUMENT_LABELS: Record<string, string> = {
    transcript: 'Academic Transcript',
    driving_license: 'Driving License',
    family_card: 'Family Card',
    result: 'Result / Marksheet',
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-2xl font-bold text-bd-ink mb-2 tracking-tight">Dashboard</h1>
          <p className="text-bd-mute text-sm">
            Welcome, {profile?.full_name || user.email}
          </p>
          <span className={`ml-4 px-2 py-0.5 rounded-sm text-xs font-medium ${
            faceVerified ? 'bg-bd-greenLighter border-bd-green/20 text-bd-greenDark' : 'bg-bd-redLighter border-bd-red/20 text-bd-redDark'
          }`}>
            {faceVerified ? '✓ Face Verified' : '⚠ Face Not Verified'}
          </span>
        </div>
        {!isAdmin && (
          <Link href="/documents" className="btn-primary">
            + Request Document Verification
          </Link>
        )}
      </div>

      {isAdmin ? (
        <div className="card-official p-6">
          <h2 className="text-xl font-bold mb-2 tracking-tight">Admin Queue — All Requests</h2>
          <p className="text-bd-mute text-sm mb-4">
            Review document verification requests from users across all sub-organizations.
          </p>
          <AdminQueuePlaceholder />
        </div>
      ) : (
        <>
          <section className="mb-8">
            <h2 className="text-xl font-bold mb-4 tracking-tight">Your Verification Requests</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(requests || []).map((req) => (
                <div key={req.id} className="card-official p-5">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-sm font-medium">{DOCUMENT_LABELS[req.document_type] || req.document_type}</span>
                    <span className={`px-2 py-0.5 rounded-sm text-xs font-medium ${
                      req.status === 'verified' ? 'bg-bd-greenLighter border-bd-green/20 text-bd-greenDark' :
                      req.status === 'rejected' ? 'bg-bd-redLighter border-bd-red/20 text-bd-redDark' :
                      'bg-white border-bd-border text-bd-mute'
                    }`}>
                      {req.status}
                    </span>
                  </div>
                  <p className="text-bd-mute text-sm mb-3">
                    Authority: {req.organization_category}
                  </p>
                  {req.face_verified && (
                    <div className="mb-3 p-2 bg-bd-greenLighter rounded-sm border border-bd-green/20">
                      <span className="text-[10px] font-mono text-bd-greenDark block">
                        {req.verification_code}
                      </span>
                      <span className="text-[10px] text-bd-greenDark">Verification code</span>
                    </div>
                  )}
                  <p className="text-[10px] text-bd-mute mt-3">
                    {new Date(req.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
              {(requests?.length || 0) === 0 && (
                <div className="col-span-full text-center py-8 text-bd-mute">
                  No requests yet. Request your first document verification above.
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  )
}

function AdminQueuePlaceholder() {
  return (
    <div className="card-official p-6">
      <p className="text-bd-mute">
        Full admin queue with face verification comparison is available at <code className="font-mono text-sm text-bd-ink">/admin</code>
      </p>
    </div>
  )
}
