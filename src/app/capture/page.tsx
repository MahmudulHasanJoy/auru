'use client'

import { useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import CameraCapture from '@/components/CameraCapture'
import { generateVerificationCode, encryptBinary } from '@/lib/binary'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

const DOCUMENT_CONFIG: Record<string, { title: string; org: string }> = {
  transcript: { title: 'Academic Transcript', org: 'registrar' },
  driving_license: { title: 'Driving License', org: 'brta' },
  family_card: { title: 'Family Card', org: 'desco' },
  result: { title: 'Result / Marksheet', org: 'reg' },
}

function CaptureContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const docType = searchParams.get('doc') || 'transcript'
  const config = DOCUMENT_CONFIG[docType] || DOCUMENT_CONFIG.transcript

  const [step, setStep] = useState<'camera' | 'success'>('camera')
  const [error, setError] = useState<string | null>(null)
  const [supabaseReady, setSupabaseReady] = useState<boolean | null>(null)

  if (typeof window === 'undefined') {
    setSupabaseReady(false)
  } else {
    setSupabaseReady(!!process.env.NEXT_PUBLIC_SUPABASE_URL)
  }

  if (supabaseReady === false) {
    return (
      <div className="max-w-md mx-auto py-12 px-4 text-center">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8">
          <h2 className="text-xl font-bold text-yellow-900 mb-2">Supabase Not Configured</h2>
          <p className="text-yellow-700 text-sm mb-6">
            Copy .env.example to .env.local and add your Supabase credentials.
          </p>
          <Link href="/" className="text-blue-700 hover:underline">
            Back to home
          </Link>
        </div>
      </div>
    )
  }

  const handleDocumentCapture = (binaryData: string, mimeType: string, imageUrl: string) => {
    setStep('success')
  }

  if (step === 'success') {
    return (
      <div className="max-w-md mx-auto py-8 px-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-green-700 font-bold text-2xl">✓</span>
          </div>
          <h2 className="text-2xl font-bold text-green-800 mb-2">Document Captured</h2>
          <p className="text-green-600 text-sm mb-6">
            Your {config.title} photo has been captured.
          </p>
          <Link href="/dashboard" className="bg-blue-900 hover:bg-blue-800 text-white px-6 py-2 rounded font-medium">
            Go to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto py-8 px-4">
      <div className="mb-6">
        <Link href="/documents" className="text-sm text-blue-700 hover:underline">
          ← Back to document types
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
        <h2 className="text-xl font-bold mb-2">Capture {config.title}</h2>
        <p className="text-slate-600 text-sm mb-6">
          Verified by: {config.org}
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 text-sm rounded">
            {error}
          </div>
        )}
        <CameraCapture
          onCapture={handleDocumentCapture}
          facingMode="environment"
        />
        <p className="mt-4 text-xs text-slate-500 text-center">
          Position the {config.title} in the frame and tap to capture.
        </p>
      </div>
    </div>
  )
}

export default function CapturePage() {
  return (
    <Suspense fallback={<div className="p-8">Loading...</div>}>
      <CaptureContent />
    </Suspense>
  )
}
