'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (!email) {
      setError('Email address is required')
      setLoading(false)
      return
    }

    if (!supabase) throw new Error('Supabase not initialized')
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
    <div className="min-h-screen flex items-center justify-center bg-bd-surfaceAlt px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="seal-icon mx-auto mb-4">
            A
          </div>
          <h1 className="text-2xl font-bold text-bd-ink">Sign In</h1>
          <p className="text-bd-mute text-sm text-center mb-8">
            Sign in with your email address. Face verification is required before accessing documents.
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
                Email Address
              </label>
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. name@example.com"
                className="input-official"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-bd-mute">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-official"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-bd-mute">
          Don't have an account?{' '}
          <Link href="/register" className="text-bd-green font-medium hover:text-bd-greenDark hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}
