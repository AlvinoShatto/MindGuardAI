import Link from 'next/link'
import { Shield } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-semibold text-neutral-900">MindGuard AI</span>
            </Link>
            <p className="text-sm text-neutral-600">
              Enterprise-grade AI mental health support platform. Available 24/7 for personalized care.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-neutral-900 mb-4">Product</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/features" className="text-neutral-600 hover:text-neutral-900 transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="text-neutral-600 hover:text-neutral-900 transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/security" className="text-neutral-600 hover:text-neutral-900 transition-colors">
                  Security
                </Link>
              </li>
              <li>
                <Link href="/integrations" className="text-neutral-600 hover:text-neutral-900 transition-colors">
                  Integrations
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-neutral-900 mb-4">Resources</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/resources" className="text-neutral-600 hover:text-neutral-900 transition-colors">
                  Library
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-neutral-600 hover:text-neutral-900 transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/support" className="text-neutral-600 hover:text-neutral-900 transition-colors">
                  Support
                </Link>
              </li>
              <li>
                <Link href="/docs" className="text-neutral-600 hover:text-neutral-900 transition-colors">
                  Documentation
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-neutral-900 mb-4">Company</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/about" className="text-neutral-600 hover:text-neutral-900 transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/careers" className="text-neutral-600 hover:text-neutral-900 transition-colors">
                  Careers
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-neutral-600 hover:text-neutral-900 transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-neutral-600 hover:text-neutral-900 transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-neutral-200 pt-8">
          <p className="text-sm text-neutral-600 text-center">
            © {new Date().getFullYear()} MindGuard AI. All rights reserved. HIPAA compliant. SOC 2 certified.
          </p>
        </div>
      </div>
    </footer>
  )
}
