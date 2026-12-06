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
    if (!supabase) return
    supabase.auth.getSession().then(({ data }: { data: { session: Session | null } }) => {
      setSession(data.session)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: string, s: Session | null) => {
      setSession(s)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const isAuthPage = pathname === '/login' || pathname === '/register'

  return (
    <nav className="border-b border-bd-border bg-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link href="/" className="flex items-center gap-2">
            <div className="seal-icon">
              A
            </div>
            <span className="font-bold text-xl tracking-tight">AURU</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-bd-mute hover:text-bd-green font-medium">
              Home
            </Link>{' '}
            {session && (
              <Link href="/dashboard" className="text-bd-mute hover:text-bd-green font-medium">
                Dashboard
              </Link>
            )}
          </div>

          <div className="flex items-center gap-4">
            {session ? (
              <button
                onClick={handleLogout}
                className="btn-ghost text-sm px-4 py-2"
              >
                Sign out
              </button>
            ) : !isAuthPage ? (
              <>
                <Link href="/login" className="text-bd-mute hover:text-bd-green font-medium">
                  Sign in
                </Link>{' '}
                <Link href="/register" className="text-bd-green font-medium hover:text-bd-greenDark">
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
