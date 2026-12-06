'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { encryptBinary } from '@/lib/binary'

interface CameraCaptureProps {
  onCapture: (binaryData: string, mimeType: string, imageUrl: string) => void
  facingMode?: 'user' | 'environment'
  autoStart?: boolean
}

export default function CameraCapture({
  onCapture,
  facingMode = 'environment',
  autoStart = true,
}: CameraCaptureProps) {
  const [isReady, setIsReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  useEffect(() => {
    if (!autoStart) return
    startCamera()
    return () => stopCamera()
  }, [autoStart, facingMode])

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
      })
      if (videoRef.current) {
        ;(videoRef.current as any).srcObject = mediaStream
      }
      streamRef.current = mediaStream
      setIsReady(true)
      setError(null)
    } catch (err: any) {
      setError(err.message || 'Camera access denied')
    }
  }

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track: MediaStreamTrack) => track.stop())
      streamRef.current = null
    }
    setIsReady(false)
  }, [])

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !streamRef.current) return null

    const video = videoRef.current
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return null

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    const imageUrl = canvas.toDataURL('image/jpeg', 0.85)

    fetch(imageUrl)
      .then((res) => res.blob())
      .then(async (blob) => {
        const arrayBuffer = await blob.arrayBuffer()
        const bytes = new Uint8Array(arrayBuffer)
        let binary = ''
        for (let i = 0; i < bytes.length; i++) {
          binary += bytes[i].toString(2).padStart(8, '0')
        }
        const encrypted = encryptBinary(binary)
        onCapture(encrypted, 'image/jpeg', imageUrl)
      })

    return imageUrl
  }, [onCapture])

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
        {error}
      </div>
    )
  }

  return (
    <div className="bg-black rounded-lg overflow-hidden relative aspect-video w-full max-w-md mx-auto">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover"
      />

      {!isReady && autoStart && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 text-white">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mb-4"></div>
          <p>Starting camera...</p>
        </div>
      )}

      <div className="absolute inset-0 flex items-end justify-center p-4 pb-6">
        <button
          onClick={capturePhoto}
          disabled={!isReady}
          className="w-16 h-16 rounded-full border-4 border-white bg-white/20 backdrop-blur hover:bg-white/40 transition"
          aria-label="Capture photo"
        />
      </div>

      {streamRef.current && (
        <button
          onClick={() => {
            stopCamera()
            startCamera()
          }}
          className="absolute top-4 left-4 text-white text-xs bg-black/40 px-2 py-1 rounded backdrop-blur"
        >
          Switch camera
        </button>
      )}
    </div>
  )
}
