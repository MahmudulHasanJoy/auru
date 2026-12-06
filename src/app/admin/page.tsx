import AdminQueue from '@/components/AdminQueue'

export default function AdminPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Super Admin — Ministerial Administration</h1>
      <p className="text-slate-600 mb-6">
        Oversees all sub-organizations. Can view and act on verification requests
        across BRTA, Registrar, University Admin, DESCO, DPDC, and more.
      </p>
      <AdminQueue />
    </div>
  )
}
