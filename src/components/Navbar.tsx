'use client'

import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Session } from '@supabase/supabase-js'

export default function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const [session, setSession] = useState<Session | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }: { data: { session: Session | null } }) => {
      setSession(data.session)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: string, s: Session | null) => {
      setSession(s)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const isAuthPage = pathname === '/login' || pathname === '/register'

  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-900 rounded flex items-center justify-center text-white font-bold text-sm">
              A
            </div>
            <span className="font-bold text-xl tracking-tight">AURU</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-slate-600 hover:text-blue-900 font-medium">
              Home
            </Link>{' '}
            <Link href="/dashboard" className="text-slate-600 hover:text-blue-900 font-medium">
              Dashboard
            </Link>
          </div>

          <div className="flex items-center gap-4">
            {session ? (
              <button
                onClick={handleLogout}
                className="text-slate-600 hover:text-red-600 text-sm font-medium px-3 py-1.5 rounded hover:bg-slate-100"
              >
                Sign out
              </button>
            ) : !isAuthPage ? (
              <>
                <Link href="/login" className="text-slate-600 hover:text-blue-900 text-sm font-medium">
                  Sign in
                </Link>{' '}
                <Link href="/register" className="text-blue-700 hover:text-blue-900 text-sm font-medium">
                  Register
                </Link>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </nav>
  )
}
