'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

type ChronoEvent = {
  id: string
  type: 'request' | 'face_verified' | 'status_change' | 'admin_action'
  title: string
  subtitle: string
  timestamp: string
  userName: string
  userNid: string | null
  documentType: string | null
  organization: string | null
  status: string | null
  matchScore: number | null
  verificationCode: string | null
  adminNotes: string | null
  icon: string
  color: string
}

function ChronoContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [events, setEvents] = useState<ChronoEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [filterOrg, setFilterOrg] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [supabaseReady, setSupabaseReady] = useState<boolean | null>(null)

  useEffect(() => {
    setSupabaseReady(!!process.env.NEXT_PUBLIC_SUPABASE_URL)
    loadEvents()
  }, [filterOrg, filterType, filterStatus])

  async function loadEvents() {
    if (!supabaseReady) {
      setLoading(false)
      return
    }
    try {
      // Load document requests with profiles
      const { data: requests } = await supabase
        .from('document_requests')
        .select(
          '*, profiles(full_name, nid_number, phone, role, organization)'
        )
        .order('created_at', { ascending: false })

      // Load face verification sessions
      const { data: sessions } = await supabase
        .from('face_verification_sessions')
        .select('*, profiles(full_name, nid_number)')
        .order('created_at', { ascending: false })

      const chronoEvents: ChronoEvent[] = []

      // Convert document requests to chrono events
      ;(requests || []).forEach((req: any) => {
        const profile = req.profiles
        const created = new Date(req.created_at).toISOString()

        // Request created event
        chronoEvents.push({
          id: `req-${req.id}`,
          type: 'request',
          title: 'Document Verification Requested',
          subtitle: `${req.document_type} → ${req.organization_category}`,
          timestamp: created,
          userName: profile?.full_name || 'Unknown',
          userNid: profile?.nid_number || null,
          documentType: req.document_type,
          organization: req.organization_category,
          status: req.status,
          matchScore: req.face_match_score,
          verificationCode: req.verification_code,
          adminNotes: req.admin_notes,
          icon: '📄',
          color: 'text-blue-600 border-blue-200 bg-blue-50',
        })

        // Status change events
        if (req.status === 'verified' && req.verified_at) {
          chronoEvents.push({
            id: `verify-${req.id}`,
            type: 'status_change',
            title: 'Document Verified',
            subtitle: `Verification code issued: ${req.verification_code || '—'}`,
            timestamp: req.verified_at,
            userName: profile?.full_name || 'Unknown',
            userNid: profile?.nid_number || null,
            documentType: req.document_type,
            organization: req.organization_category,
            status: 'verified',
            matchScore: req.face_match_score,
            verificationCode: req.verification_code,
            adminNotes: req.admin_notes,
            icon: '✅',
            color: 'text-green-600 border-green-200 bg-green-50',
          })
        } else if (req.status === 'rejected' && req.updated_at) {
          chronoEvents.push({
            id: `reject-${req.id}`,
            type: 'status_change',
            title: 'Document Rejected',
            subtitle: req.admin_notes || 'No reason provided',
            timestamp: req.updated_at,
            userName: profile?.full_name || 'Unknown',
            userNid: profile?.nid_number || null,
            documentType: req.document_type,
            organization: req.organization_category,
            status: 'rejected',
            matchScore: req.face_match_score,
            verificationCode: req.verification_code,
            adminNotes: req.admin_notes,
            icon: '❌',
            color: 'text-red-600 border-red-200 bg-red-50',
          })
        }

        // Face verified event
        if (req.face_verified && req.created_at) {
          chronoEvents.push({
            id: `face-${req.id}`,
            type: 'face_verified',
            title: 'Face Verified Against NID',
            subtitle: `Match score: ${req.face_match_score ? (req.face_match_score * 100).toFixed(0) + '%' : 'N/A'}`,
            timestamp: req.created_at,
            userName: profile?.full_name || 'Unknown',
            userNid: profile?.nid_number || null,
            documentType: req.document_type,
            organization: req.organization_category,
            status: req.status,
            matchScore: req.face_match_score,
            verificationCode: req.verification_code,
            adminNotes: req.admin_notes,
            icon: '👤',
            color: 'text-purple-600 border-purple-200 bg-purple-50',
          })
        }
      })

      // Convert face verification sessions to chrono events
      ;(sessions || []).forEach((s: any) => {
        const profile = s.profiles
        chronoEvents.push({
          id: `session-${s.id}`,
          type: 'face_verified',
          title: 'Face Verification Session',
          subtitle: `Device: ${s.device_type} • Status: ${s.status}`,
          timestamp: s.created_at,
          userName: profile?.full_name || 'Unknown',
          userNid: profile?.nid_number || null,
          documentType: null,
          organization: null,
          status: s.status,
          matchScore: s.match_score,
          verificationCode: null,
          adminNotes: null,
          icon: '📱',
          color: 'text-indigo-600 border-indigo-200 bg-indigo-50',
        })
      })

      // Sort all events chronologically (newest first)
      chronoEvents.sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )

      // Apply filters
      let filtered = chronoEvents
      if (filterOrg !== 'all') {
        filtered = filtered.filter((e) => e.organization === filterOrg)
      }
      if (filterType !== 'all') {
        filtered = filtered.filter((e) => e.documentType === filterType)
      }
      if (filterStatus !== 'all') {
        filtered = filtered.filter((e) => e.status === filterStatus)
      }

      setEvents(filtered)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (!supabaseReady) {
    return (
      <div className="max-w-md mx-auto py-12 px-4 text-center">
        <div className="bg-linear-surface p-8 rounded-lg shadow-dialog border border-white/8">
          <h2 className="text-xl font-590 mb-2 text-linear-text-primary tracking-tight">
            Supabase Not Configured
          </h2>
          <p className="text-linear-text-tertiary text-sm mb-6">
            Copy .env.example to .env.local and add your Supabase credentials.
          </p>
          <a href="/" className="text-linear-brand-violet hover:text-linear-brand-hover hover:underline">
            Back to home
          </a>
        </div>
      </div>
    )
  }

  if (loading) return <div className="p-8 text-center">Loading chronology...</div>

  const DOCUMENT_LABELS: Record<string, string> = {
    transcript: 'Academic Transcript',
    driving_license: 'Driving License',
    family_card: 'Family Card',
    result: 'Result / Marksheet',
  }

  const STATUS_LABELS: Record<string, string> = {
    pending: 'Pending',
    verified: 'Verified',
    rejected: 'Rejected',
    initiated: 'Initiated',
    captured: 'Captured',
    failed: 'Failed',
    expired: 'Expired',
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-2xl font-510 mb-2 tracking-tight">Verification Chronology</h1>
          <p className="text-linear-text-secondary text-sm">
            Complete chronological audit trail of all document requests,
            face verifications, and admin actions.
          </p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <select
            value={filterOrg}
            onChange={(e) => setFilterOrg(e.target.value)}
            className="input-linear"
          >
            <option value="all">All Organizations</option>
            <option value="registrar">Registrar Office</option>
            <option value="brta">BRTA</option>
            <option value="desco">DESCO</option>
            <option value="dpdc">DPDC</option>
            <option value="university_admin">University Admin</option>
          </select>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="input-linear"
          >
            <option value="all">All Document Types</option>
            <option value="transcript">Academic Transcript</option>
            <option value="driving_license">Driving License</option>
            <option value="family_card">Family Card</option>
            <option value="result">Result / Marksheet</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input-linear"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
            <option value="initiated">Initiated</option>
            <option value="captured">Captured</option>
          </select>
        </div>
      </div>

      <div className="bg-linear-surface rounded-lg shadow-dialog border border-white/8 overflow-hidden">
        <div className="relative border-l-2 border-white/8 pl-8">
          {/* Timeline line */}
          <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-white/8" />

          {events.length === 0 ? (
            <div className="p-8 text-center text-linear-text-tertiary">
              No verification events match the selected filters.
            </div>
          ) : (
            events.map((event, index) => {
              const isFirst = index === 0
              const isLast = index === events.length - 1
              const dateStr = new Date(event.timestamp).toLocaleString(
                'en-BD',
                {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                }
              )

              return (
                <div
                  key={event.id}
                  className="relative py-6 pl-4 border-b border-white/5 last:border-b-0"
                >
                  {/* Timeline dot */}
                  <div className="absolute left-[-8px] top-6 w-4 h-4 rounded-full border-2 border-white bg-white shadow-sm">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: 'currentColor' }}
                    ></div>
                  </div>

                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={event.color}>{event.icon}</span>
                        <h3 className="font-590 text-linear-text-primary text-sm md:text-base">
                          {event.title}
                        </h3>
                        <span className="text-[10px] font-510 text-linear-text-tertiary bg-white/5 px-2 py-0.5 rounded-sm">
                          {event.type.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-linear-text-tertiary text-sm mb-2">
                        {event.subtitle}
                      </p>

                      <div className="flex flex-wrap gap-3 text-xs">
                        {event.userName && (
                          <span className="font-510 text-linear-text-primary">
                            {event.userName}
                          </span>
                        )}
                        {event.userNid && (
                          <span className="font-mono text-linear-text-tertiary">
                            NID: {event.userNid}
                          </span>
                        )}
                        {event.documentType && (
                          <span className="text-linear-brand-violet font-510">
                            {DOCUMENT_LABELS[event.documentType || ''] || event.documentType}
                          </span>
                        )}
                        {event.organization && (
                          <span className="text-linear-text-tertiary">
                            {event.organization}
                          </span>
                        )}
                        {event.status && (
                          <span
                            className={`font-510 ${
                              event.status === 'verified'
                                ? 'text-linear-brand-violet'
                                : event.status === 'rejected'
                                ? 'text-red-400'
                                : event.status === 'pending'
                                ? 'text-linear-text-tertiary'
                                : 'text-linear-text-secondary'
                            }`}
                          >
                            {STATUS_LABELS[event.status || ''] || event.status}
                          </span>
                        )}
                        {event.matchScore && (
                          <span className="text-linear-brand-violet font-510">
                            Match: {(event.matchScore * 100).toFixed(0)}%
                          </span>
                        )}
                        {event.verificationCode && (
                          <span className="font-mono text-linear-text-primary bg-white/5 px-1.5 py-0.5 rounded-sm">
                            Code: {event.verificationCode}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0 mt-2 md:mt-0">
                      <div className="text-[10px] font-mono text-linear-text-tertiary">
                        {dateStr}
                      </div>
                    </div>
                  </div>

                  {event.adminNotes && (
                    <div className="mt-3 pl-8 text-linear-text-tertiary text-sm italic border-l-2 border-white/8 ml-4">
                      Admin note: {event.adminNotes}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>

        <div className="border-t border-white/8 bg-linear-panel p-4">
          <div className="flex items-center gap-2 text-[10px] text-linear-text-tertiary">
            <span className="text-linear-brand-violet">📄</span>
            <span>Document Request</span>
            <span className="text-linear-brand-violet">✅</span>
            <span>Verified</span>
            <span className="text-red-400">❌</span>
            <span>Rejected</span>
            <span className="text-linear-brand-violet">👤</span>
            <span>Face Verified</span>
            <span className="text-linear-brand-indigo">📱</span>
            <span>Face Session</span>
          </div>
        </div>
      </div>

      {events.length > 0 && (
        <div className="mt-6 text-center">
          <button
            onClick={() => {
              window.print()
            }}
            className="btn-primary px-6 py-2 rounded-sm text-sm font-510"
          >
            🖨️ Print Audit Trail
          </button>
        </div>
      )}
    </div>
  )
}

export default function ChronoPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading chronology...</div>}>
      <ChronoContent />
    </Suspense>
  )
}
