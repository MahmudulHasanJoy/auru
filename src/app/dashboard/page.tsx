'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import DocumentUpload from '@/components/DocumentUpload'
import BinaryImage from '@/components/BinaryImage'
import AdminQueue from '@/components/AdminQueue'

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
        .select('*, profiles(full_name, email, role, organization)')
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
  const reqList: any[] = requests

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-slate-600">
            Welcome, {profile?.full_name || user.email}
          </p>
        </div>
        {!isAdmin && (
          <button
            onClick={() => document.getElementById('upload-form')?.scrollIntoView()}
            className="bg-blue-900 hover:bg-blue-800 text-white px-6 py-2 rounded font-medium"
          >
            + Submit document
          </button>
        )}
      </div>

      {isAdmin ? (
        <AdminQueue initialOrg={profile?.organization || ''} />
      ) : (
        <>
          <section id="upload-form" className="mb-8">
            <DocumentUpload onSuccess={() => {
              void supabase
                .from('document_requests')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })
                .then(({ data }: any) => setRequests(data || []))
            }} />
          </section>

          <section>
            <h2 className="text-xl font-bold mb-4">Your document requests</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reqList.map((req: any) => (
                <div key={req.id} className="bg-white p-5 rounded-lg shadow border border-slate-200">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-sm font-semibold">{req.document_type}</span>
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
                  {req.status === 'verified' && req.verification_code && (
                    <div className="mb-3 p-2 bg-blue-50 rounded border border-blue-200">
                      <span className="text-xs font-mono text-blue-800 block">
                        {req.verification_code}
                      </span>
                      <span className="text-[10px] text-blue-600">Verification code</span>
                    </div>
                  )}
                  {req.binary_data && req.status === 'verified' && (
                    <BinaryImage
                      binary={req.binary_data}
                      mimeType="image/jpeg"
                      showCode={false}
                    />
                  )}
                  <p className="text-[10px] text-slate-400 mt-3">
                    {new Date(req.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
              {reqList.length === 0 && (
                <div className="col-span-full text-center py-8 text-slate-500">
                  No requests yet. Submit your first document above.
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
