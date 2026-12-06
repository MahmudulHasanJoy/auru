import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/Navbar'

export const metadata: Metadata = {
  title: 'AURU — Secure Document Verification',
  description: 'Government document verification platform with NID-based identity and face verification',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  )
}
