'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import BinaryImage from '@/components/BinaryImage'
import { decryptBinary, encryptBinary, generateVerificationCode, embedVerificationCode } from '@/lib/binary'

interface AdminQueueProps {
  initialOrg?: string
}

export default function AdminQueue({ initialOrg = '' }: AdminQueueProps) {
  const [requests, setRequests] = useState<any[]>([])
  const [org, setOrg] = useState(initialOrg)
  const [loading, setLoading] = useState(false)
  const [statusFilter, setStatusFilter] = useState('pending')

  useEffect(() => {
    fetchRequests()
  }, [org, statusFilter])

  async function fetchRequests() {
    setLoading(true)
    if (!supabase) {
      setLoading(false)
      return
    }
    let query = supabase
      .from('document_requests')
      .select('*, profiles(full_name, email)')
      .order('created_at', { ascending: false })

    if (statusFilter !== 'all') {
      query = query.eq('status', statusFilter as any)
    }

    if (org) {
      query = query.eq('organization_category', org)
    }

    const { data, error } = await query
    if (!error) setRequests(data || [])
    setLoading(false)
  }

  const [apiError, setApiError] = useState<string | null>(null)

  async function handleAction(requestId: string, action: 'verify' | 'reject') {
    setLoading(true)
    const verificationCode = generateVerificationCode()

    const update: any = {
      status: action === 'verify' ? 'verified' : 'rejected',
      verified_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    if (action === 'verify') {
      // Decrypt incoming binary, embed verification code, re-encrypt
      const req = requests.find((r) => r.id === requestId)
      if (req?.document_photo_binary) {
        const decrypted = decryptBinary(req.document_photo_binary)
        const withCode = embedVerificationCode(decrypted, verificationCode)
        update.document_photo_binary = encryptBinary(withCode)
        update.verification_code = verificationCode
      }
    }

    const { error } = await supabase!
      .from('document_requests')
      .update(update)
      .eq('id', requestId)

    if (!error) {
      fetchRequests()
      setApiError(null)
    } else {
      setApiError(error.message)
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200">
      <div className="p-4 border-b border-slate-200 flex justify-between items-center">
        <h3 className="font-bold">Verification queue</h3>
        <div className="flex gap-2">
          <select
            value={org || 'all'}
            onChange={(e) => setOrg(e.target.value)}
            className="px-2 py-1 border border-slate-300 rounded text-sm"
          >
            <option value="all">All organizations</option>
            <option value="brta">BRTA</option>
            <option value="registrar">Registrar Office</option>
            <option value="university_admin">University Admin</option>
            <option value="desco">DESCO</option>
            <option value="dpdc">DPDC</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2 py-1 border border-slate-300 rounded text-sm"
          >
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
            <option value="all">All</option>
          </select>
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {(requests || []).map((req) => (
          <div key={req.id} className="p-4">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-medium">{req.profiles?.full_name || 'Unknown'}</p>
                <p className="text-sm text-slate-500">{req.document_type}</p>
              </div>
              <span className={`px-2 py-0.5 rounded text-xs ${
                req.status === 'verified' ? 'bg-green-100 text-green-800' :
                req.status === 'rejected' ? 'bg-red-100 text-red-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {req.status}
              </span>
            </div>

            {req.binary_data && req.status === 'pending' && (
              <div className="mb-3">
                <BinaryImage
                  binary={req.binary_data}
                  mimeType="image/jpeg"
                  showCode={false}
                />
              </div>
            )}

            {req.status === 'verified' && req.verification_code && (
              <div className="mb-3 p-2 bg-green-50 rounded border border-green-200">
                <span className="text-xs font-mono text-green-800 block">
                  {req.verification_code}
                </span>
                <span className="text-[10px] text-green-600">Verification code issued</span>
              </div>
            )}

            {req.status === 'pending' && (
              <div className="flex gap-2">
                <button
                  onClick={() => handleAction(req.id, 'verify')}
                  disabled={loading}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-1.5 px-3 rounded text-sm font-medium disabled:opacity-50"
                >
                  Verify
                </button>
                <button
                  onClick={() => handleAction(req.id, 'reject')}
                  disabled={loading}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-1.5 px-3 rounded text-sm font-medium disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        ))}
        {(requests?.length || 0) === 0 && (
          <div className="p-8 text-center text-slate-500">
            No {statusFilter} requests for {org || 'all organizations'}.
          </div>
        )}
      </div>
    </div>
  )
}
