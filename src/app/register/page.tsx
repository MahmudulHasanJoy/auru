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

    // Supabase Auth requires an email; we generate an opaque internal identifier
    // derived from the phone number. Users never see or enter an email address.
    const email = `user-${phone.replace(/[^0-9]/g, '')}@auru.internal`
    const password = nid || birthCert

    if (!supabase) throw new Error('Supabase not initialized')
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
    <div className="min-h-screen flex items-center justify-center bg-bd-surfaceAlt px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="seal-icon mx-auto mb-4">
            A
          </div>
          <h1 className="text-2xl font-bold text-bd-ink">Create Account</h1>
          <p className="text-bd-mute text-sm mt-2">
            Register with your NID or Birth Certificate number
          </p>
        </div>

        <div className="card-official">
          {error && (
            <div className="mb-4 p-3 bg-bd-redLighter border border-bd-red/20 text-bd-redDark text-sm rounded-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2 text-bd-mute">
                NID Number
              </label>
              <input
                type="text"
                autoComplete="off"
                value={nid}
                onChange={(e) => setNid(e.target.value)}
                placeholder="e.g. 199012345678901"
                className="input-official"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-bd-mute">
                Birth Certificate Number (optional)
              </label>
              <input
                type="text"
                autoComplete="off"
                value={birthCert}
                onChange={(e) => setBirthCert(e.target.value)}
                placeholder="e.g. BC-2005-12345"
                className="input-official"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-bd-mute">
                Phone Number
              </label>
              <input
                type="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+8801XXXXXXXXX"
                className="input-official"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-bd-mute">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-official"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-bd-mute">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="input-official"
              >
                <option value="student">Student / Citizen</option>
                <option value="super_admin">Super Admin (Ministerial)</option>
                <option value="sub_admin">Sub-org Admin (BRTA, Registrar, etc.)</option>
              </select>
            </div>
            {isAdmin && (
              <div>
                <label className="block text-sm font-medium mb-2 text-bd-mute">
                  Organization
                </label>
                <input
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="e.g. BRTA, Registrar Office, DESCO"
                  className="input-official"
                />
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create Account'}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-bd-mute">
          Already have an account?{' '}
          <Link href="/login" className="text-bd-green font-medium hover:text-bd-greenDark hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
