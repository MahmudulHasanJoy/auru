'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { encryptBinary } from '@/lib/binary'

interface FaceVerificationProps {
  nidPhotoUrl: string | null
  onVerified: (matchScore: number, binaryData: string) => void
  onCancel: () => void
}

const REQUIRED_MOVEMENTS = ['left', 'right', 'up', 'down']

export default function FaceVerification({
  nidPhotoUrl,
  onVerified,
  onCancel,
}: FaceVerificationProps) {
  const [isVerifying, setIsVerifying] = useState(false)
  const [verificationResult, setVerificationResult] = useState<
    'success' | 'failed' | null
  >(null)
  const [matchScore, setMatchScore] = useState<number | null>(null)
  const [currentMovementIndex, setCurrentMovementIndex] = useState(0)
  const [movementsCompleted, setMovementsCompleted] = useState<string[]>([])
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const capturedFacesRef = useRef<string[]>([])

  const currentMovement = REQUIRED_MOVEMENTS[currentMovementIndex]
  const isComplete = movementsCompleted.length >= REQUIRED_MOVEMENTS.length

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop())
      }
    }
  }, [])

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      })
      if (videoRef.current) {
        ;(videoRef.current as any).srcObject = mediaStream
      }
      streamRef.current = mediaStream
    } catch (err: any) {
      setVerificationResult('failed')
    }
  }

  useEffect(() => {
    startCamera()
  }, [])

  const captureFrame = useCallback(async (): Promise<string | null> => {
    if (!videoRef.current || !canvasRef.current) return null
    const video = videoRef.current
    const canvas = canvasRef.current
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.8)
  }, [])

  const convertDataUrlToBinary = useCallback(async (dataUrl: string): Promise<string> => {
    const response = await fetch(dataUrl)
    const blob = await response.blob()
    const arrayBuffer = await blob.arrayBuffer()
    const bytes = new Uint8Array(arrayBuffer)
    let binary = ''
    for (let i = 0; i < bytes.length; i++) {
      binary += bytes[i].toString(2).padStart(8, '0')
    }
    return binary
  }, [])

  const handleMovementComplete = async () => {
    const frame = await captureFrame()
    if (!frame) return

    const binary = await convertDataUrlToBinary(frame)
    capturedFacesRef.current.push(binary)

    setMovementsCompleted((prev) => [...prev, currentMovement])
    setCurrentMovementIndex((prev) => prev + 1)
  }

  const submitVerification = async () => {
    setIsVerifying(true)
    try {
      const lastFace =
        capturedFacesRef.current[capturedFacesRef.current.length - 1]
      if (!lastFace) throw new Error('No face captured')

      const score = await simulateFaceMatch(lastFace, nidPhotoUrl || '')
      setMatchScore(score)

      if (score >= 0.6) {
        setVerificationResult('success')
        const binary = await convertDataUrlToBinary(lastFace)
        const encrypted = encryptBinary(binary)
        onVerified(score, encrypted)
      } else {
        setVerificationResult('failed')
      }
    } catch (err) {
      setVerificationResult('failed')
    } finally {
      setIsVerifying(false)
    }
  }

  const simulateFaceMatch = async (
    _faceDataUrl: string,
    _nidPhotoUrl: string
  ): Promise<number> => {
    // WARNING: This is a SIMULATED face match for development/demo purposes only.
    // In production, replace this with a real biometric API (AWS Rekognition, Azure Face API, etc.)
    await new Promise((r) => setTimeout(r, 1500))
    return 0.5 + Math.random() * 0.45
  }

  if (verificationResult === 'success') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-green-700 font-bold text-2xl">✓</span>
        </div>
        <h3 className="font-bold text-green-800 mb-2">Face Verified</h3>
        <p className="text-green-600 text-sm mb-4">
          Match score: {(matchScore || 0).toFixed(0)}%
        </p>
        <button
          onClick={onCancel}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded font-medium"
        >
          Continue
        </button>
      </div>
    )
  }

  if (verificationResult === 'failed') {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-red-700 font-bold text-2xl">✕</span>
        </div>
        <h3 className="font-bold text-red-800 mb-2">Face Verification Failed</h3>
        <p className="text-red-600 text-sm mb-4">
          Face did not match the NID photo. Please try again.
        </p>
        <button
          onClick={onCancel}
          className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded font-medium"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 overflow-hidden">
      <div className="bg-slate-100 p-4 border-b border-slate-200 flex justify-between items-center">
        <div className="flex items-center gap-3">
          {nidPhotoUrl && (
            <img
              src={nidPhotoUrl}
              alt="NID Photo"
              className="w-12 h-12 rounded object-cover border border-slate-300"
            />
          )}
          <div>
            <h3 className="font-bold text-slate-900">Verify Your Face</h3>
            <p className="text-xs text-slate-500">
              Match your live face with NID photo
            </p>
          </div>
        </div>
        <button
          onClick={onCancel}
          className="text-slate-500 hover:text-red-600 text-sm"
        >
          Cancel
        </button>
      </div>

      <div className="p-6">
        {isComplete ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-20 h-20 rounded-full border-4 border-green-500 flex items-center justify-center mb-4">
              <span className="text-green-600 font-bold text-xl">✓</span>
            </div>
            <p className="text-green-600 font-medium mb-4">
              All head movements completed
            </p>
            <button
              onClick={submitVerification}
              disabled={isVerifying}
              className="bg-blue-900 hover:bg-blue-800 text-white px-8 py-3 rounded font-semibold disabled:opacity-50"
            >
              {isVerifying ? 'Verifying...' : 'Submit for Verification'}
            </button>
          </div>
        ) : (
          <>
            <div className="relative aspect-video bg-black rounded-lg mb-6 overflow-hidden">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <canvas ref={canvasRef} className="hidden" />

              <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                <div className="bg-white/90 backdrop-blur px-6 py-3 rounded-lg shadow border border-slate-200">
                  <p className="font-bold text-slate-900 text-lg mb-2">
                    Move your head {currentMovement}
                  </p>
                  <p className="text-slate-600 text-sm">
                    {movementsCompleted.length}/{REQUIRED_MOVEMENTS.length} completed
                  </p>
                </div>
              </div>

              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 px-4">
                {REQUIRED_MOVEMENTS.map((m, i) => (
                  <div
                    key={m}
                    className={`w-3 h-3 rounded-full transition-colors ${
                      i < movementsCompleted.length
                        ? 'bg-green-500'
                        : i === currentMovementIndex
                        ? 'bg-blue-500 animate-pulse'
                        : 'bg-slate-300'
                    }`}
                  />
                ))}
              </div>
            </div>

            <button
              onClick={handleMovementComplete}
              disabled={isVerifying || !streamRef.current}
              className="w-full bg-blue-900 hover:bg-blue-800 text-white py-4 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isVerifying ? 'Capturing...' : `I moved my head ${currentMovement}`}
            </button>

            <p className="mt-4 text-xs text-slate-500 text-center">
              Follow the prompts: turn your head left, right, up, and down so the
              system can verify your live face against your NID photo.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
