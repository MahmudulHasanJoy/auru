'use client'

import { useState } from 'react'
import { fileToBinary, encryptBinary, generateVerificationCode } from '@/lib/binary'
import { supabase } from '@/lib/supabase'

interface DocumentUploadProps {
  onSuccess: (requestId: string) => void
}

export default function DocumentUpload({ onSuccess }: DocumentUploadProps) {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const documentTypes = [
    { value: 'transcript', label: 'Academic Transcript' },
    { value: 'driving_license', label: 'Driving License' },
    { value: 'family_card', label: 'Family Card' },
    { value: 'result', label: 'Result / Marksheet' },
  ]

  const organizationMap: Record<string, string> = {
    transcript: 'REG',
    driving_license: 'BRTA',
    family_card: 'DESC',
    result: 'UNI',
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return

    setUploading(true)
    setError(null)

    try {
      const formData = new FormData(e.currentTarget as HTMLFormElement)
      const documentType = formData.get('document_type') as string
      const orgCategory = organizationMap[documentType] || 'other'

      // Convert photo to binary and encrypt
      const binary = await fileToBinary(file)
      const encryptedBinary = encryptBinary(binary)
      const verificationCode = generateVerificationCode()

      if (!supabase) throw new Error('Supabase not initialized')
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error: dbError } = await supabase
        .from('document_requests')
        .insert({
          user_id: user.id,
          document_type: documentType,
          organization_category: orgCategory,
          status: 'pending',
          document_photo_binary: encryptedBinary,
          face_photo_binary: null,
          face_verified: false,
          face_match_score: null,
          verification_code: verificationCode,
        })
        .select('id')
        .single()

      if (dbError) throw dbError

      onSuccess(data.id)
    } catch (err: any) {
      setError(err.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow border border-slate-200">
      <h3 className="font-bold text-lg mb-4">Submit document for verification</h3>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Document type</label>
        <select
          name="document_type"
          className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {documentTypes.map((dt) => (
            <option key={dt.value} value={dt.value}>
              {dt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Upload document photo</label>
        <input
          type="file"
          accept="image/*"
          className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          onChange={(e) => {
            if (e.target.files?.[0]) setFile(e.target.files[0])
          }}
        />
        {file && <p className="text-xs text-slate-500 mt-1">{file.name}</p>}
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 text-sm rounded">{error}</div>}

      <button
        type="submit"
        disabled={uploading || !file}
        className="w-full bg-blue-900 hover:bg-blue-800 text-white px-4 py-2 rounded font-medium disabled:opacity-50 transition"
      >
        {uploading ? 'Submitting...' : 'Submit for verification'}
      </button>
    </form>
  )
}
