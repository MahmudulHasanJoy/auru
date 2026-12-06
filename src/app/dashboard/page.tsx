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

  if (loading) return <div className="p-8 text-center">Loading...</div>
  if (!user) return <div className="p-8">Not authenticated. <a href="/login">Sign in</a></div>

  const isAdmin = profile?.role === 'super_admin' || profile?.role === 'sub_admin'
  const faceVerified = profile?.face_verified

  // Redirect to face setup if not verified
  if (!faceVerified && !isAdmin) {
    return (
      <div className="max-w-md mx-auto py-12 px-4">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
          <h2 className="text-xl font-bold text-yellow-900 mb-2">Face Verification Required</h2>
          <p className="text-yellow-700 text-sm mb-6">
            You must verify your face against your NID before accessing documents.
          </p>
          <a href="/face-setup" className="bg-yellow-600 hover:bg-yellow-700 text-white px-6 py-2 rounded font-medium">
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
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-slate-600">
            Welcome, {profile?.full_name || user.email}
          </p>
          <span className={`ml-4 px-2 py-0.5 rounded text-xs ${
            faceVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
          }`}>
            {faceVerified ? '✓ Face Verified' : '⚠ Face Not Verified'}
          </span>
        </div>
        {!isAdmin && (
          <Link href="/documents" className="bg-blue-900 hover:bg-blue-800 text-white px-6 py-2 rounded font-medium">
            + Request Document Verification
          </Link>
        )}
      </div>

      {isAdmin ? (
        <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
          <h2 className="text-xl font-bold mb-4">Admin Queue — All Requests</h2>
          <p className="text-slate-600 text-sm mb-4">
            Review document verification requests from users across all sub-organizations.
          </p>
          <AdminQueuePlaceholder />
        </div>
      ) : (
        <>
          <section className="mb-8">
            <h2 className="text-xl font-bold mb-4">Your Verification Requests</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(requests || []).map((req) => (
                <div key={req.id} className="bg-white p-5 rounded-lg shadow border border-slate-200">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-sm font-semibold">{DOCUMENT_LABELS[req.document_type] || req.document_type}</span>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      req.status === 'verified' ? 'bg-green-100 text-green-800' :
                      req.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {req.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mb-3">
                    Authority: {req.organization_category}
                  </p>
                  {req.face_verified && (
                    <div className="mb-3 p-2 bg-blue-50 rounded border border-blue-200">
                      <span className="text-xs font-mono text-blue-800 block">
                        {req.verification_code}
                      </span>
                      <span className="text-[10px] text-blue-600">Verification code</span>
                    </div>
                  )}
                  <p className="text-[10px] text-slate-400 mt-3">
                    {new Date(req.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
              {(requests?.length || 0) === 0 && (
                <div className="col-span-full text-center py-8 text-slate-500">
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
    <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
      <p className="text-slate-600">
        Full admin queue with face verification comparison is available at <code className="font-mono text-sm">/admin</code>
      </p>
    </div>
  )
}
