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
    const email = `${phone.replace(/[^0-9]/g, '')}@auru.test`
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
    <div className="min-h-screen flex items-center justify-center bg-linear-black px-4">
      <div className="bg-linear-panel p-8 rounded-lg shadow-dialog border border-white/8 w-full max-w-md">
        <h2 className="text-xl font-590 mb-2 text-center tracking-tight">
          Create Account
        </h2>
        <p className="text-linear-text-tertiary text-sm text-center mb-8">
          Register with your NID or Birth Certificate number. Face verification will secure your account.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-510 mb-2 text-linear-text-secondary">
              NID Number
            </label>
            <input
              type="text"
              autoComplete="off"
              value={nid}
              onChange={(e) => setNid(e.target.value)}
              placeholder="e.g. 199012345678901"
              className="input-linear"
            />
          </div>
          <div>
            <label className="block text-sm font-510 mb-2 text-linear-text-secondary">
              Birth Certificate Number (optional)
            </label>
            <input
              type="text"
              autoComplete="off"
              value={birthCert}
              onChange={(e) => setBirthCert(e.target.value)}
              placeholder="e.g. BC-2005-12345"
              className="input-linear"
            />
          </div>
          <div>
            <label className="block text-sm font-510 mb-2 text-linear-text-secondary">
              Phone Number
            </label>
            <input
              type="tel"
              autoComplete="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+8801XXXXXXXXX"
              className="input-linear"
            />
          </div>
          <div>
            <label className="block text-sm font-510 mb-2 text-linear-text-secondary">
              Full Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="input-linear"
            />
          </div>
          <div>
            <label className="block text-sm font-510 mb-2 text-linear-text-secondary">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
              className="input-linear"
            >
              <option value="student">Student / Citizen</option>
              <option value="super_admin">Super Admin (Ministerial)</option>
              <option value="sub_admin">Sub-org Admin (BRTA, Registrar, etc.)</option>
            </select>
          </div>
          {isAdmin && (
            <div>
              <label className="block text-sm font-510 mb-2 text-linear-text-secondary">
                Organization
              </label>
              <input
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g. BRTA, Registrar Office, DESCO"
                className="input-linear"
              />
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-linear-text-tertiary">
          Already have an account?{' '}
          <Link href="/login" className="text-linear-brand-violet hover:text-linear-brand-hover hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
