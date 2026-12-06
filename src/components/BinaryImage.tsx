'use client'

import { extractVerificationCode } from '@/lib/binary'

interface BinaryImageProps {
  binary: string | null
  mimeType: string
  showCode?: boolean
}

export default function BinaryImage({ binary, mimeType, showCode = true }: BinaryImageProps) {
  if (!binary) return <div className="text-slate-400 text-sm">No image data</div>

  let payload = binary
  let code: string | null = null

  try {
    const extracted = extractVerificationCode(binary)
    code = extracted.code
    payload = extracted.payload
  } catch {
    // ignore parse errors, show raw binary as image
  }

  const imageUrl = payload ? BinaryImage.binaryToUrl(payload, mimeType) : null

  return (
    <div className="border border-slate-200 rounded-lg p-2 bg-white">
      {imageUrl ? (
        <>
          <img
            src={imageUrl}
            alt="Document"
            className="max-h-64 mx-auto object-contain rounded"
            style={{ maxWidth: '100%', height: 'auto' }}
          />
          {showCode && code && (
            <div className="mt-2 p-2 bg-blue-50 rounded border border-blue-200 text-center">
              <span className="text-xs font-mono text-blue-800">{code}</span>
              <span className="text-[10px] text-blue-600 ml-1">verification code</span>
            </div>
          )}
        </>
      ) : (
        <div className="h-48 flex items-center justify-center text-slate-400 text-sm">
          Unable to render image
        </div>
      )}
    </div>
  )
}

BinaryImage.binaryToUrl = (binary: string, mimeType: string): string => {
  const byteCount = binary.length / 8
  const bytes = new Uint8Array(byteCount)
  for (let i = 0; i < byteCount; i++) {
    bytes[i] = parseInt(binary.substring(i * 8, i * 8 + 8), 2)
  }
  const blob = new Blob([bytes], { type: mimeType })
  return URL.createObjectURL(blob)
}
