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

  if (loading) return <div className="p-8 text-center text-linear-text-secondary">Loading...</div>
  if (!user) return <div className="p-8 text-linear-text-primary">Not authenticated. <a href="/login" className="text-linear-brand-violet hover:text-linear-brand-hover hover:underline">Sign in</a></div>

  const isAdmin = profile?.role === 'super_admin' || profile?.role === 'sub_admin'
  const faceVerified = profile?.face_verified

  // Redirect to face setup if not verified
  if (!faceVerified && !isAdmin) {
    return (
      <div className="max-w-md mx-auto py-12 px-4">
        <div className="bg-linear-surface p-8 rounded-lg shadow-dialog border border-white/8 text-center">
          <h2 className="text-xl font-590 mb-2 text-linear-text-primary tracking-tight">Face Verification Required</h2>
          <p className="text-linear-text-tertiary text-sm mb-6">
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
          <h1 className="text-2xl font-510 mb-2 tracking-tight">Dashboard</h1>
          <p className="text-linear-text-secondary text-sm">
            Welcome, {profile?.full_name || user.email}
          </p>
          <span className={`ml-4 px-2 py-0.5 rounded-sm text-xs font-510 ${
            faceVerified ? 'bg-linear-brand-indigo/20 text-linear-brand-violet border border-linear-brand-indigo/40' : 'bg-red-500/20 text-red-400 border border-red-500/40'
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
        <div className="card-linear p-6">
          <h2 className="text-xl font-510 mb-2 tracking-tight">Admin Queue — All Requests</h2>
          <p className="text-linear-text-tertiary text-sm mb-4">
            Review document verification requests from users across all sub-organizations.
          </p>
          <AdminQueuePlaceholder />
        </div>
      ) : (
        <>
          <section className="mb-8">
            <h2 className="text-xl font-510 mb-4 tracking-tight">Your Verification Requests</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(requests || []).map((req) => (
                <div key={req.id} className="card-linear p-5">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-sm font-510">{DOCUMENT_LABELS[req.document_type] || req.document_type}</span>
                    <span className={`px-2 py-0.5 rounded-sm text-xs font-510 ${
                      req.status === 'verified' ? 'bg-linear-success-emerald text-white' :
                      req.status === 'rejected' ? 'bg-red-500/20 text-red-400 border border-red-500/40' :
                      'bg-white/10 text-linear-text-tertiary border border-white/10'
                    }`}>
                      {req.status}
                    </span>
                  </div>
                  <p className="text-linear-text-tertiary text-sm mb-3">
                    Authority: {req.organization_category}
                  </p>
                  {req.face_verified && (
                    <div className="mb-3 p-2 bg-linear-brand-indigo/10 rounded-sm border border-linear-brand-indigo/20">
                      <span className="text-[10px] font-mono text-linear-brand-violet block">
                        {req.verification_code}
                      </span>
                      <span className="text-[10px] text-linear-brand-violet">Verification code</span>
                    </div>
                  )}
                  <p className="text-[10px] text-linear-text-quaternary mt-3">
                    {new Date(req.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
              {(requests?.length || 0) === 0 && (
                <div className="col-span-full text-center py-8 text-linear-text-tertiary">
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
    <div className="bg-linear-surface p-6 rounded-lg shadow-dialog border border-white/8">
      <p className="text-linear-text-tertiary">
        Full admin queue with face verification comparison is available at <code className="font-mono text-sm text-linear-text-primary">/admin</code>
      </p>
    </div>
  )
}
