'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function Navbar() {
  const router = useRouter()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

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
            </Link>
            <Link href="/dashboard" className="text-slate-600 hover:text-blue-900 font-medium">
              Dashboard
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={handleLogout}
              className="text-slate-600 hover:text-red-600 text-sm font-medium"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
