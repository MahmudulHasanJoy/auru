'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

interface CrossDeviceLinkProps {
  userId: string
  onSessionCreated: (sessionToken: string) => void
  onSessionVerified: () => void
}

export default function CrossDeviceLink({
  userId,
  onSessionCreated,
  onSessionVerified,
}: CrossDeviceLinkProps) {
  const [sessionToken, setSessionToken] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'created' | 'captured' | 'verified'>('idle')
  const [qrData, setQrData] = useState<string | null>(null)
  const [polling, setPolling] = useState(false)

  // Create a new cross-device session
  const createSession = async () => {
    const randomValues = new Uint8Array(16)
    crypto.getRandomValues(randomValues)
    const token = Array.from(randomValues)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')

    if (!supabase) return
    const { error } = await supabase
      .from('face_verification_sessions')
      .insert({
        user_id: userId,
        session_token: token,
        device_type: 'laptop',
        status: 'initiated',
        expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(), // 10 min expiry
      })

    if (!error) {
      setSessionToken(token)
      setStatus('created')
      setQrData(`${window.location.origin}/face-verify?session=${token}&device=mobile`)
      onSessionCreated(token)
      startPolling(token)
    }
  }

  // Poll for mobile capture completion
  const startPolling = async (token: string) => {
    if (!supabase) return
    setPolling(true)
    while (polling) {
      await new Promise((r) => setTimeout(r, 3000))
      const { data } = await supabase
        .from('face_verification_sessions')
        .select('status, face_photo_binary, match_score')
        .eq('session_token', token)
        .single()

      if (data?.status === 'captured') {
        setStatus('captured')
      }
      if (data?.status === 'verified') {
        setStatus('verified')
        setPolling(false)
        onSessionVerified()
      }
      if (data?.status === 'failed' || data?.status === 'expired') {
        setPolling(false)
        setStatus('idle')
      }
    }
  }

  const stopPolling = () => {
    setPolling(false)
  }

  useEffect(() => {
    return () => stopPolling()
  }, [])

  if (status === 'idle') {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
        <h3 className="font-bold text-blue-900 mb-2">Cross-Device Photo Capture</h3>
        <p className="text-blue-700 text-sm mb-4">
          Start the verification on this laptop, then capture your face photo using your mobile camera.
        </p>
        <button
          onClick={createSession}
          className="bg-blue-900 hover:bg-blue-800 text-white px-6 py-2 rounded font-medium"
        >
          Start Session
        </button>
      </div>
    )
  }

  if (status === 'created') {
    return (
      <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
        <h3 className="font-bold mb-2">Open this link on your mobile phone</h3>
        <p className="text-sm text-slate-600 mb-4">
          Scan the QR code or copy the link to open the mobile camera for face capture.
        </p>

        {/* Simple QR code representation using a data URI with a QR API */}
        <div className="flex flex-col items-center mb-6">
          {qrData && (
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}`}
              alt="QR Code"
              className="w-40 h-40 rounded bg-white p-2 border border-slate-200"
            />
          )}
          <p className="text-xs text-slate-500 mt-2">Scan with mobile camera</p>
        </div>

        <div className="bg-slate-100 rounded p-3 mb-4">
          <p className="text-xs font-medium text-slate-600 mb-1">Session link:</p>
          <input
            type="text"
            readOnly
            value={qrData || ''}
            className="w-full text-xs font-mono text-blue-700 bg-transparent border-0 focus:ring-0 truncate"
          />
        </div>

        <p className="text-sm text-slate-500 mb-4">
          Once your mobile captures and verifies your face, this screen will update automatically.
        </p>

        <button
          onClick={() => {
            setStatus('idle')
            setSessionToken(null)
          }}
          className="text-slate-500 hover:text-red-600 text-sm"
        >
          Cancel session
        </button>
      </div>
    )
  }

  if (status === 'captured') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-green-700 font-bold text-xl">📱</span>
        </div>
        <h3 className="font-bold text-green-800 mb-2">Mobile Captured</h3>
        <p className="text-green-600 text-sm mb-4">
          Your mobile device has captured your face photo. Verifying match against NID...
        </p>
      </div>
    )
  }

  if (status === 'verified') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-green-700 font-bold text-xl">✓</span>
        </div>
        <h3 className="font-bold text-green-800 mb-2">Face Verified</h3>
        <p className="text-green-600 text-sm">Your identity has been verified.</p>
      </div>
    )
  }

  return null
}
