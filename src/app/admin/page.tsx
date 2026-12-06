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

  async function handleAction(requestId: string, action: 'verify' | 'reject') {
    const update: any = {
      status: action === 'verify' ? 'verified' : 'rejected',
      updated_at: new Date().toISOString(),
    }
    if (action === 'verify') {
      update.verified_at = new Date().toISOString()
    }

    const { error } = await supabase
      .from('document_requests')
      .update(update)
      .eq('id', requestId)
    if (!error) {
      loadData()
    } else {
      alert(error.message)
    }
  }

  if (loading) return <div className="p-8 text-center">Loading...</div>

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-2xl font-510 mb-2 tracking-tight">Admin Verification Queue</h1>
          <p className="text-linear-text-secondary text-sm">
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
              className="input-linear"
            >
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
              <option value="all">All</option>
            </select>
            <select
              value={orgFilter}
              onChange={(e) => setOrgFilter(e.target.value)}
              className="input-linear"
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

      <div className="divide-y divide-white/5">
        {(requests || []).map((req) => {
          const profile = profiles.find((p) => p.id === req.user_id)
          return (
            <div key={req.id} className="card-linear p-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                <div>
                  <p className="font-510 text-linear-text-primary">
                    {req.profiles?.full_name || 'Unknown'}
                  </p>
                  <p className="text-linear-text-tertiary text-sm">
                    NID: {profile?.nid_number || 'N/A'} | {req.document_type}
                  </p>
                </div>
                <span className={`px-2 py-0.5 rounded-sm text-xs font-510 ${
                  req.status === 'verified'
                    ? 'bg-linear-success-emerald text-white'
                    : req.status === 'rejected'
                    ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                    : 'bg-white/10 text-linear-text-tertiary border border-white/10'
                }`}>
                  {req.status}
                </span>
              </div>

              <div className="grid md:grid-cols-4 gap-4 mb-4">
                <div className="bg-linear-surface rounded-sm p-3 border border-white/8">
                  <p className="text-[10px] font-510 text-linear-text-quaternary mb-1">
                    Authority
                  </p>
                  <p className="text-sm font-590 text-linear-text-primary">
                    {req.organization_category}
                  </p>
                </div>
                <div className="bg-linear-surface rounded-sm p-3 border border-white/8">
                  <p className="text-[10px] font-510 text-linear-text-quaternary mb-1">
                    Face Verified
                  </p>
                  <p className={`text-sm font-590 ${
                    req.face_verified ? 'text-linear-brand-violet' : 'text-red-400'
                  }`}>
                    {req.face_verified ? 'Yes' : 'No'}
                  </p>
                </div>
                <div className="bg-linear-surface rounded-sm p-3 border border-white/8">
                  <p className="text-[10px] font-510 text-linear-text-quaternary mb-1">
                    Match Score
                  </p>
                  <p className="text-sm font-590 text-linear-text-primary">
                    {req.face_match_score
                      ? (req.face_match_score * 100).toFixed(0) + '%'
                      : 'N/A'}
                  </p>
                </div>
                <div className="bg-linear-surface rounded-sm p-3 border border-white/8">
                  <p className="text-[10px] font-510 text-linear-text-quaternary mb-1">
                    Code
                  </p>
                  <p className="text-sm font-mono font-590 text-linear-text-primary">
                    {req.verification_code || '—'}
                  </p>
                </div>
              </div>

              {req.status === 'pending' && (
                <div className="flex gap-3">
                  <button
                    onClick={() => handleAction(req.id, 'verify')}
                    className="flex-1 btn-primary py-2 px-4 rounded-sm text-sm font-510"
                  >
                    Verify Document
                  </button>
                  <button
                    onClick={() => handleAction(req.id, 'reject')}
                    className="flex-1 bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30 py-2 px-4 rounded-sm text-sm font-510 transition-colors duration-150"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          )
        })}
        {(requests?.length || 0) === 0 && (
          <div className="p-8 text-center text-linear-text-tertiary">
            No {statusFilter} requests for {orgFilter}.
          </div>
        )}
      </div>
    </div>
  )
}
