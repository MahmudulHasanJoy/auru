'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import CrossDeviceLink from '@/components/CrossDeviceLink'
import FaceVerification from '@/components/FaceVerification'

export const dynamic = 'force-dynamic'

function FaceVerifyContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const sessionToken = searchParams.get('session')
  const device = searchParams.get('device') || 'laptop'
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [supabaseReady, setSupabaseReady] = useState<boolean | null>(null)

  useEffect(() => {
    setSupabaseReady(!!process.env.NEXT_PUBLIC_SUPABASE_URL)
    loadProfile()
  }, [])

  const loadProfile = async () => {
    if (!supabaseReady || !supabase) {
      setLoading(false)
      return
    }
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: p } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        setProfile(p)
      }
    } catch (e) {
      // ignore
    }
    setLoading(false)
  }

  if (!supabaseReady) {
    return (
      <div className="max-w-md mx-auto py-12 px-4 text-center">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8">
          <h2 className="text-xl font-bold text-yellow-900 mb-2">Supabase Not Configured</h2>
          <p className="text-yellow-700 text-sm mb-6">
            Copy .env.example to .env.local and add your Supabase credentials.
          </p>
          <a href="/" className="text-blue-700 hover:underline">
            Back to home
          </a>
        </div>
      </div>
    )
  }

  if (loading) return <div className="p-8 text-center">Loading...</div>
  if (!profile) return <div className="p-8">Not authenticated. <a href="/login">Sign in</a></div>

  if (device === 'mobile' && sessionToken) {
    return (
      <div className="max-w-md mx-auto py-8 px-4">
        <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
          <h2 className="text-xl font-bold mb-6">Mobile Face Capture</h2>
          <p className="text-slate-600 text-sm mb-6">
            Capture your face to verify against your NID photo on file.
          </p>
          <FaceVerification
            nidPhotoUrl={profile.nid_photo_url}
            onVerified={async (_matchScore, faceBinary) => {
              if (!supabase) return
              const { error } = await supabase
                .from('face_verification_sessions')
                .update({
                  status: 'verified',
                  face_photo_binary: faceBinary,
                  head_movement_completed: true,
                })
                .eq('session_token', sessionToken)

              if (!error) {
                await supabase
                  .from('profiles')
                  .update({ face_verified: true })
                  .eq('id', profile.id)
              }
            }}
            onCancel={() => router.push('/dashboard')}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto py-8 px-4">
      <h2 className="text-xl font-bold mb-6">Face Verification</h2>
      <p className="text-slate-600 mb-6">
        Secure your account by verifying your face against your NID photo.
      </p>
      <CrossDeviceLink
        userId={profile.id}
        onSessionCreated={() => {}}
        onSessionVerified={() => router.push('/dashboard')}
      />
    </div>
  )
}

export default function FaceVerifyPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading...</div>}>
      <FaceVerifyContent />
    </Suspense>
  )
}
