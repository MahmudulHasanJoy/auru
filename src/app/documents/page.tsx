import Link from 'next/link'

const DOCUMENT_TYPES = [
  {
    key: 'transcript',
    title: 'Academic Transcript',
    authority: 'Registrar Office',
    description: 'Verify your academic transcript issued by the university registrar',
    icon: '📄',
  },
  {
    key: 'driving_license',
    title: 'Driving License',
    authority: 'BRTA',
    description: 'Verify your driving license issued by Bangladesh Road Transport Authority',
    icon: '🪪',
  },
  {
    key: 'family_card',
    title: 'Family Card',
    authority: 'DESCO / DPDC',
    description: 'Verify your family utility card issued by DESCO or DPDC',
    icon: '👨‍👩‍👧‍👦',
  },
  {
    key: 'result',
    title: 'Result / Marksheet',
    authority: 'Education Board / University',
    description: 'Verify your examination result or marksheet',
    icon: '📊',
  },
]

export default function DocumentsPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Request Document Verification</h1>
        <p className="text-slate-600">
          Select the document type you want to verify. Each request goes to the relevant government authority.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {DOCUMENT_TYPES.map((doc) => (
          <Link
            key={doc.key}
            href={`/capture?doc=${doc.key}`}
            className="group block"
          >
            <div className="bg-white p-6 rounded-lg shadow border border-slate-200 hover:border-blue-500 hover:shadow-md transition">
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-2xl mb-4 group-hover:bg-blue-100 transition">
                {doc.icon}
              </div>
              <h3 className="font-bold text-lg mb-2">{doc.title}</h3>
              <p className="text-sm text-slate-500 mb-4">{doc.authority}</p>
              <p className="text-xs text-slate-600 mb-4">{doc.description}</p>
              <span className="text-blue-700 text-xs font-medium">
                Request verification →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
