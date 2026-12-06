'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function RegisterPage() {
  const [nid, setNid] = useState('')
  const [phone, setPhone] = useState('')
  const [fullName, setFullName] = useState('')
  const [birthCert, setBirthCert] = useState('')
  const [role, setRole] = useState('student')
  const [organization, setOrganization] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (!nid && !birthCert) {
      setError('NID or Birth Certificate number is required')
      setLoading(false)
      return
    }
    if (!phone) {
      setError('Phone number is required')
      setLoading(false)
      return
    }

    // Sign up with Supabase Auth using phone+email-less approach
    const email = `${phone.replace(/[^0-9]/g, '')}@auru.local`
    const password = nid || birthCert

    const { error: signUpError, data } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role,
          organization,
          phone,
          nid_number: nid || null,
          birth_certificate_number: birthCert || null,
        },
      },
    })

    if (signUpError) {
      setError(signUpError.message)
      setLoading(false)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { error: profileError } = await supabase.from('profiles').insert({
        id: user.id,
        email,
        phone,
        nid_number: nid || null,
        birth_certificate_number: birthCert || null,
        full_name: fullName,
        role: role as 'student' | 'super_admin' | 'sub_admin',
        organization: organization || null,
        face_verified: false,
      })
      if (profileError) {
        setError(profileError.message)
        setLoading(false)
        return
      }
    }

    router.push('/face-setup')
  }

  const isAdmin = role === 'super_admin' || role === 'sub_admin'

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="bg-white p-8 rounded-lg shadow border border-slate-200 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center">Create Account</h2>
        <p className="text-sm text-slate-600 text-center mb-6">
          Register with your NID or Birth Certificate number. Face verification will secure your account.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 text-sm rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">NID Number</label>
            <input
              type="text"
              value={nid}
              onChange={(e) => setNid(e.target.value)}
              placeholder="e.g. 199012345678901"
              className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Birth Certificate Number (optional)</label>
            <input
              type="text"
              value={birthCert}
              onChange={(e) => setBirthCert(e.target.value)}
              placeholder="e.g. BC-2005-12345"
              className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Phone Number</label>
            <input
              type="tel"
              autoComplete="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+8801XXXXXXXXX"
              className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
            >
              <option value="student">Student / Citizen</option>
              <option value="super_admin">Super Admin (Ministerial)</option>
              <option value="sub_admin">Sub-org Admin (BRTA, Registrar, etc.)</option>
            </select>
          </div>
          {isAdmin && (
            <div>
              <label className="block text-sm font-medium mb-1">Organization</label>
              <input
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g. BRTA, Registrar Office, DESCO"
                className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-900 hover:bg-blue-800 text-white py-2 rounded font-medium disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link href="/login" className="text-blue-700 font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
