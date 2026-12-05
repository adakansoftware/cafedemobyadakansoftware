import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque } from 'next/font/google'
import './globals.css'

const bricolage = Bricolage_Grotesque({ subsets: ['latin', 'latin-ext'], variable: '--font-bricolage', display: 'swap' })

export const metadata: Metadata = {
  title: 'Adakan Kafe — Güzel bir ara',
  description: 'Adakan Kafe menüsü, günün akışı ve ziyaret bilgileri.',
}

export const viewport: Viewport = { colorScheme: 'light', themeColor: '#f04432', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr" className="bg-background"><body className={`${bricolage.variable} font-sans antialiased`}>{children}{process.env.NODE_ENV === 'production' && process.env.ENABLE_VERCEL_ANALYTICS === 'true' && <Analytics />}</body></html>
}
