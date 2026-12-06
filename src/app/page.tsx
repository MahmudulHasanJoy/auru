'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function HomePage() {
  const router = useRouter()
  const [session, setSession] = useState<any>(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    let mounted = true

    async function checkSession() {
      if (!supabase) {
        setChecking(false)
        return
      }
      const { data: { session } } = await supabase.auth.getSession()
      if (mounted) {
        setSession(session)
        setChecking(false)
      }
    }

    checkSession()

    if (!supabase) {
      setChecking(false)
      return
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      if (s) {
        router.push('/dashboard')
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [router])

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-bd-green"></div>
      </div>
    )
  }

  if (session) {
    return null
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-bd-ink">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 px-6 bg-bd-gradient">
        <div className="relative z-10 max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bd-redLighter border border-bd-red/20 text-bd-red font-medium text-xs mb-6">
            <span className="w-2 h-2 rounded-full bg-bd-red"></span>
            Government of Bangladesh — Official Platform
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight leading-tight">
            Secure Document<br />Verification Platform
          </h1>
          <p className="text-white/90 text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
            Verify your identity with NID and face verification. Submit documents for government
            attestation and receive encrypted digital badges — all in one secure platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/login" className="btn-secondary w-full sm:w-auto">
              Sign In
            </Link>
            <Link href="/register" className="btn-primary w-full sm:w-auto">
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Trust indicators */}
      <section className="py-10 px-6 border-b border-bd-border bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 items-center opacity-60 grayscale hover:grayscale-0 transition-all duration-300">
            <span className="text-sm font-medium text-bd-mute">NID Verified</span>
            <span className="text-sm font-medium text-bd-mute">Face Liveness</span>
            <span className="text-sm font-medium text-bd-mute">Encrypted Storage</span>
            <span className="text-sm font-medium text-bd-mute">Govt Attested</span>
            <span className="text-sm font-medium text-bd-mute">256-bit SSL</span>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6 bg-bd-greenLighter">
        <div className="max-w-7xl mx-auto">
          <div className="section-header text-center">
            <h2 className="section-title">How AURU Works</h2>
            <p className="section-subtitle">
              Complete your document verification in four simple steps
            </p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { num: '01', title: 'Register', desc: 'Sign up with NID + phone number' },
              { num: '02', title: 'Verify Face', desc: 'Face verification with head-movement liveness' },
              { num: '03', title: 'Submit Document', desc: 'Upload document photo for attestation' },
              { num: '04', title: 'Get Badge', desc: 'Receive encrypted verification badge' },
            ].map((step) => (
              <div key={step.num} className="card-official text-center">
                <div className="seal-icon mx-auto mb-4">
                  {step.num}
                </div>
                <h3 className="font-bold text-bd-ink mb-2">{step.title}</h3>
                <p className="text-bd-mute text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported documents */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="section-header">
            <h2 className="section-title">Supported Documents</h2>
            <p className="section-subtitle">
              Verify any government-issued document across Bangladesh
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              ['Academic Transcript', 'Registrar Office', '📄'],
              ['Driving License', 'BRTA', '🪪'],
              ['Family Card', 'DESCO / DPDC', '🏠'],
              ['Result / Marksheet', 'Education Board', '📊'],
              ['National ID', 'Election Commission', '🆔'],
              ['Birth Certificate', 'Local Govt.', '📋'],
            ].map(([doc, org, icon]) => (
              <div key={doc} className="card-official">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-2xl">{icon}</span>
                  <h4 className="font-bold text-bd-ink">{doc}</h4>
                </div>
                <p className="text-bd-mute text-sm">Verified by: {org}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 bg-bd-green">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight">
            Ready to verify your documents?
          </h2>
          <p className="text-bd-greenLight text-lg mb-8">
            Join thousands of citizens using AURU for secure government document verification.
          </p>
          <Link href="/register" className="btn-secondary">
            Create Your Account
          </Link>
        </div>
      </section>
    </div>
  )
}
