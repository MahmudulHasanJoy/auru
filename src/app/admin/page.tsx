'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function AdminPage() {
  const [requests, setRequests] = useState<any[]>([])
  const [profiles, setProfiles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('pending')
  const [orgFilter, setOrgFilter] = useState('all')

  useEffect(() => {
    loadData()
  }, [statusFilter, orgFilter])

  async function loadData() {
    setLoading(true)
    if (!supabase) {
      setLoading(false)
      return
    }
    let query = supabase
      .from('document_requests')
      .select('*, profiles(full_name, email, nid_number, phone, face_verified)')
      .order('created_at', { ascending: false })

    if (statusFilter !== 'all') {
      query = query.eq('status', statusFilter as any)
    }
    if (orgFilter !== 'all') {
      query = query.eq('organization_category', orgFilter)
    }

    const { data } = await query
    setRequests(data || [])

    const { data: profs } = await supabase.from('profiles').select('*')
    setProfiles(profs || [])
    setLoading(false)
  }

  const DOCUMENT_LABELS: Record<string, string> = {
    transcript: 'Academic Transcript',
    driving_license: 'Driving License',
    family_card: 'Family Card',
    result: 'Result / Marksheet',
  }

  const [apiError, setApiError] = useState<string | null>(null)

  async function handleAction(requestId: string, action: 'verify' | 'reject') {
    const update: any = {
      status: action === 'verify' ? 'verified' : 'rejected',
      updated_at: new Date().toISOString(),
    }
    if (action === 'verify') {
      update.verified_at = new Date().toISOString()
    }

    const { error } = await supabase!
      .from('document_requests')
      .update(update)
      .eq('id', requestId)
    if (!error) {
      loadData()
      setApiError(null)
    } else {
      setApiError(error.message)
    }
  }

  if (loading) return <div className="p-8 text-center">Loading...</div>

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-2xl font-bold text-bd-ink mb-2 tracking-tight">Admin Verification Queue</h1>
          <p className="text-bd-mute text-sm">
            Review document verification requests from users across all sub-organizations.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/chrono"
            className="btn-ghost"
          >
            📜 View Chronology
          </Link>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-official"
            >
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
              <option value="all">All</option>
            </select>
            <select
              value={orgFilter}
              onChange={(e) => setOrgFilter(e.target.value)}
              className="input-official"
            >
              <option value="all">All Organizations</option>
              <option value="registrar">Registrar Office</option>
              <option value="brta">BRTA</option>
              <option value="desco">DESCO</option>
              <option value="dpdc">DPDC</option>
            </select>
          </div>
        </div>
      </div>

      {apiError && (
        <div className="mb-4 p-3 bg-bd-redLighter border border-bd-red/20 text-bd-redDark rounded-sm">
          {apiError}
        </div>
      )}

      <div className="divide-y divide-bd-border">
        {(requests || []).map((req) => {
          const profile = profiles.find((p) => p.id === req.user_id)
          return (
            <div key={req.id} className="card-official p-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                <div>
                  <p className="font-medium text-bd-ink">
                    {req.profiles?.full_name || 'Unknown'}
                  </p>
                  <p className="text-bd-mute text-sm">
                    NID: {profile?.nid_number || 'N/A'} | {req.document_type}
                  </p>
                </div>
                <span className={`px-2 py-0.5 rounded-sm text-xs font-medium ${
                  req.status === 'verified'
                    ? 'bg-bd-greenLighter border-bd-green/20 text-bd-greenDark'
                    : req.status === 'rejected'
                    ? 'bg-bd-redLighter border-bd-red/20 text-bd-redDark'
                    : 'bg-white border-bd-border text-bd-mute'
                }`}>
                  {req.status}
                </span>
              </div>

              <div className="grid md:grid-cols-4 gap-4 mb-4">
                <div className="bg-bd-greenLighter rounded-sm p-3 border border-bd-green/20">
                  <p className="text-[10px] font-medium text-bd-mute mb-1">
                    Authority
                  </p>
                  <p className="text-sm font-semibold text-bd-ink">
                    {req.organization_category}
                  </p>
                </div>
                <div className="bg-bd-greenLighter rounded-sm p-3 border border-bd-green/20">
                  <p className="text-[10px] font-medium text-bd-mute mb-1">
                    Face Verified
                  </p>
                  <p className={`text-sm font-semibold ${
                    req.face_verified ? 'text-bd-greenDark' : 'text-bd-redDark'
                  }`}>
                    {req.face_verified ? 'Yes' : 'No'}
                  </p>
                </div>
                <div className="bg-bd-greenLighter rounded-sm p-3 border border-bd-green/20">
                  <p className="text-[10px] font-medium text-bd-mute mb-1">
                    Match Score
                  </p>
                  <p className="text-sm font-semibold text-bd-ink">
                    {req.face_match_score
                      ? (req.face_match_score * 100).toFixed(0) + '%'
                      : 'N/A'}
                  </p>
                </div>
                <div className="bg-bd-greenLighter rounded-sm p-3 border border-bd-green/20">
                  <p className="text-[10px] font-medium text-bd-mute mb-1">
                    Code
                  </p>
                  <p className="text-sm font-mono font-semibold text-bd-ink">
                    {req.verification_code || '—'}
                  </p>
                </div>
              </div>

              {req.status === 'pending' && (
                <div className="flex gap-3">
                  <button
                    onClick={() => handleAction(req.id, 'verify')}
                    className="flex-1 btn-primary py-2 px-4 rounded-sm text-sm font-medium"
                  >
                    Verify Document
                  </button>
                  <button
                    onClick={() => handleAction(req.id, 'reject')}
                    className="flex-1 bg-bd-red text-white hover:bg-bd-redDark border border-transparent py-2 px-4 rounded-sm text-sm font-medium transition-colors duration-150"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          )
        })}
        {(requests?.length || 0) === 0 && (
          <div className="p-8 text-center text-bd-mute">
            No {statusFilter} requests for {orgFilter}.
          </div>
        )}
      </div>
    </div>
  )
}
