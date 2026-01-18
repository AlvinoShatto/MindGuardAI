import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'MindGuard AI - AI-Powered Mental Health Support',
  description:
    'Enterprise-grade AI mental health support platform providing 24/7 access to personalized care and resources.',
  keywords: [
    'mental health',
    'AI therapy',
    'wellness',
    'mental health support',
    'AI counseling',
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <div className="flex min-h-screen flex-col">
          {/* Header decides its own visibility */}
          <Header />

          <main className="flex-1">
            {children}
          </main>

          <Footer />
        </div>
      </body>
    </html>
  )
}
