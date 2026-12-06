'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import CameraCapture from '@/components/CameraCapture'
import FaceVerification from '@/components/FaceVerification'

export default function FaceSetupPage() {
  const [step, setStep] = useState<'nid' | 'face' | 'done'>('nid')
  const [nidImageUrl, setNidImageUrl] = useState<string | null>(null)
  const [nidBinary, setNidBinary] = useState<string | null>(null)
  const [faceBinary, setFaceBinary] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleNidCapture = (binaryData: string, mimeType: string, imageUrl: string) => {
    setNidBinary(binaryData)
    setNidImageUrl(imageUrl)
    setStep('face')
  }

  const handleFaceVerified = async (matchScore: number, faceBinaryData: string) => {
    setLoading(true)
    try {
      if (!supabase) throw new Error('Supabase not initialized')
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Encrypt NID photo for storage
      let nidEncrypted = ''
      if (nidBinary) {
        nidEncrypted = binaryDataToEncrypted(nidBinary)
      }

      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          face_verified: true,
          nid_photo_url: nidImageUrl || null,
          face_verification_data: {
            match_score: matchScore,
            verified_at: new Date().toISOString(),
          },
        })
        .eq('id', user.id)

      if (profileError) throw profileError

      setFaceBinary(faceBinaryData)
      setStep('done')
    } catch (err: any) {
      setError(err.message || 'Face verification setup failed')
      setLoading(false)
    }
  }

  const finishSetup = async () => {
    router.push('/dashboard')
  }

  const binaryDataToEncrypted = (binary: string): string => {
    // Simple XOR encrypt - in production use proper encryption
    const key = 'AURU-NID-2026'
    let result = ''
    const keyBinary = key.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join('')
    for (let i = 0; i < binary.length; i++) {
      const b = binary[i] === '1' ? 1 : 0
      const k = keyBinary[i % keyBinary.length] === '1' ? 1 : 0
      result += (b ^ k).toString()
    }
    return result
  }

  return (
    <div className="max-w-lg mx-auto py-8 px-4">
      {step === 'nid' && (
        <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
          <h2 className="text-xl font-bold mb-2">Upload NID Photo</h2>
          <p className="text-slate-600 text-sm mb-6">
            Capture a photo of your NID card. This will be used as the reference for face verification.
          </p>
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 text-sm rounded">
              {error}
            </div>
          )}
          <CameraCapture
            onCapture={handleNidCapture}
            facingMode="environment"
          />
        </div>
      )}

      {step === 'face' && (
        <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
          <h2 className="text-xl font-bold mb-2">Verify Your Face</h2>
          <p className="text-slate-600 text-sm mb-6">
            Move your head left, right, up, and down to verify your live face matches your NID photo.
          </p>
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 text-sm rounded">
              {error}
            </div>
          )}
          <FaceVerification
            nidPhotoUrl={nidImageUrl}
            onVerified={handleFaceVerified}
            onCancel={() => setStep('nid')}
          />
        </div>
      )}

      {step === 'done' && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-green-700 font-bold text-2xl">✓</span>
          </div>
          <h2 className="text-2xl font-bold text-green-800 mb-2">Account Secured</h2>
          <p className="text-green-600 text-sm mb-6">
            Your face is now verified against your NID. You can access your documents securely.
          </p>
          <button
            onClick={finishSetup}
            className="bg-blue-900 hover:bg-blue-800 text-white px-6 py-2 rounded font-medium"
          >
            Go to Dashboard
          </button>
        </div>
      )}
    </div>
  )
}
