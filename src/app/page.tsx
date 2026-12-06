import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <section className="bg-blue-900 text-white py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Secure Document Verification
          </h1>
          <p className="text-blue-100 text-lg md:text-xl mb-8 max-w-2xl mx-auto">
            Submit your documents for government verification. Photos are encoded to
            binary, transmitted securely to the issuing authority, and returned with
            an encrypted verification badge.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard"
              className="bg-white text-blue-900 px-8 py-3 rounded font-semibold hover:bg-blue-100 transition"
            >
              Start Verification
            </Link>
            <Link
              href="/login"
              className="border border-white text-white px-8 py-3 rounded font-semibold hover:bg-white/10 transition"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-4 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-12">How it works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow border border-slate-200">
              <div className="w-12 h-12 bg-blue-100 rounded flex items-center justify-center text-blue-700 font-bold mb-4">
                1
              </div>
              <h3 className="font-bold mb-2">Upload document</h3>
              <p className="text-slate-600 text-sm">
                Student uploads a photo of their document (transcript, ID, license).
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow border border-slate-200">
              <div className="w-12 h-12 bg-blue-100 rounded flex items-center justify-center text-blue-700 font-bold mb-4">
                2
              </div>
              <h3 className="font-bold mb-2">Binary encode</h3>
              <p className="text-slate-600 text-sm">
                Photo is converted to binary code and XOR-encrypted before
                transmission to the government authority.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow border border-slate-200">
              <div className="w-12 h-12 bg-blue-100 rounded flex items-center justify-center text-blue-700 font-bold mb-4">
                3
              </div>
              <h3 className="font-bold mb-2">Verify &amp; badge</h3>
              <p className="text-slate-600 text-sm">
                Sub-organization admin (BRTA, Registrar, etc.) verifies and returns
                the photo with an encrypted verification code.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Supported documents */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-12">Supported documents</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[['Academic Transcript', 'Registrar Office'], ['Student ID Card', 'University Admin'], ['Driving License', 'BRTA']].map(([doc, org]) => (
              <div key={doc} className="p-4 rounded-lg border border-slate-200 bg-slate-50">
                <h4 className="font-bold">{doc}</h4>
                <p className="text-sm text-slate-500">Verified by: {org}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
