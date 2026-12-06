import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-linear-black text-linear-text-primary">
      {/* Hero */ }
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-510 mb-6 tracking-tighter">
            Secure Document Verification
          </h1>
          <p className="text-linear-text-secondary text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
            Submit your documents for government verification. Photos are encoded to
            binary, transmitted securely to the issuing authority, and returned with
            an encrypted verification badge.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard"
              className="btn-primary"
            >
              Start Verification
            </Link>
            <Link
              href="/login"
              className="btn-ghost"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-510 text-center mb-16 tracking-tight">
            How it works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="card-linear">
              <div className="w-8 h-8 bg-linear-brand-indigo text-white rounded-sm flex items-center justify-center text-sm font-590 mb-5">
                1
              </div>
              <h3 className="font-590 mb-2">Upload document</h3>
              <p className="text-linear-text-tertiary text-sm leading-relaxed">
                Student uploads a photo of their document (transcript, ID, license).
              </p>
            </div>
            <div className="card-linear">
              <div className="w-8 h-8 bg-linear-brand-indigo text-white rounded-sm flex items-center justify-center text-sm font-590 mb-5">
                2
              </div>
              <h3 className="font-590 mb-2">Binary encode</h3>
              <p className="text-linear-text-tertiary text-sm leading-relaxed">
                Photo is converted to binary code and XOR-encrypted before transmission
                to the government authority.
              </p>
            </div>
            <div className="card-linear">
              <div className="w-8 h-8 bg-linear-brand-indigo text-white rounded-sm flex items-center justify-center text-sm font-590 mb-5">
                3
              </div>
              <h3 className="font-590 mb-2">Verify &amp; badge</h3>
              <p className="text-linear-text-tertiary text-sm leading-relaxed">
                Sub-organization admin verifies and returns the photo with an encrypted
                verification code.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Supported documents */}
      <section className="py-24 px-4 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-510 text-center mb-16 tracking-tight">
            Supported documents
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              ['Academic Transcript', 'Registrar Office'],
              ['Student ID Card', 'University Admin'],
              ['Driving License', 'BRTA'],
            ].map(([doc, org]) => (
              <div
                key={doc}
                className="card-linear"
              >
                <h4 className="font-590 mb-1">{doc}</h4>
                <p className="text-linear-text-tertiary text-sm">Verified by: {org}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
