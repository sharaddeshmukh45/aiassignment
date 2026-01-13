import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'License Management System',
  description: 'Comprehensive license and subscription management platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}
