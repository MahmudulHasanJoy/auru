'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function LoginPage() {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const email = `${identifier.replace(/[^0-9]/g, '')}@auru.test`

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInError) {
      setError(signInError.message)
      setLoading(false)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('face_verified')
        .eq('id', user.id)
        .single()

      if (!profile?.face_verified) {
        router.push('/face-setup')
      } else {
        router.push('/dashboard')
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-black px-4">
      <div className="bg-linear-panel p-8 rounded-lg shadow-dialog border border-white/8 w-full max-w-md">
        <h2 className="text-xl font-590 mb-2 text-center tracking-tight">
          Sign In
        </h2>
        <p className="text-linear-text-tertiary text-sm text-center mb-8">
          Sign in with your NID or phone number. Face verification is required before accessing documents.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-510 mb-2 text-linear-text-secondary">
              NID or Phone Number
            </label>
            <input
              type="text"
              autoComplete="tel"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. 199012345678901 or +8801XXXXXXXXX"
              className="input-linear"
            />
          </div>
          <div>
            <label className="block text-sm font-510 mb-2 text-linear-text-secondary">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-linear"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-linear-text-tertiary">
          Don't have an account?{' '}
          <Link href="/register" className="text-linear-brand-violet hover:text-linear-brand-hover hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}
