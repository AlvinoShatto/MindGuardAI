'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { Shield } from 'lucide-react'
import Button from '@/components/ui/Button'

type AuthState = {
  authenticated: boolean
  role: 'student' | 'admin' | null
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export default function Header() {
  const router = useRouter()
  const pathname = usePathname()

  const [auth, setAuth] = useState<AuthState>({
    authenticated: false,
    role: null,
  })

  const [loading, setLoading] = useState(true)

  // 🔐 Check auth on mount and when route changes (to catch login/logout)
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/me`, {
          credentials: 'include',
        })
        
        if (res.ok) {
          const data = await res.json()
          setAuth({
            authenticated: true,
            role: data.role,
          })
        } else {
          // If /auth/me fails, try student login-check as fallback
          const studentCheck = await fetch(`${API_BASE_URL}/student/login-check`, {
            credentials: 'include',
          })
          
          if (studentCheck.ok) {
            setAuth({
              authenticated: true,
              role: 'student',
            })
          } else {
            setAuth({ authenticated: false, role: null })
          }
        }
      } catch (err) {
        console.error('Auth check failed:', err)
        setAuth({ authenticated: false, role: null })
      } finally {
        setLoading(false)
      }
    }
    
    checkAuth()
  }, [pathname]) // Re-check auth when route changes

  // 🚪 Logout (student or admin)
  const handleLogout = async () => {
    const url =
      auth.role === 'admin'
        ? `${API_BASE_URL}/admin/logout`
        : `${API_BASE_URL}/student/logout`

    await fetch(url, { credentials: 'include' })
    setAuth({ authenticated: false, role: null })
    router.push('/') // Redirect to home page after logout
  }

  // Only show header when authenticated (after login)
  if (!loading && !auth.authenticated) {
    return null
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-semibold">MindGuard AI</span>
        </Link>

        <div className="flex items-center gap-6">
          {loading ? (
            <span className="text-sm text-gray-400">Loading...</span>
          ) : auth.authenticated ? (
            <>
              {auth.role === 'admin' ? (
                <Link href="/admin/dashboard" className="text-sm font-medium hover:text-primary-600">
                  Admin Dashboard
                </Link>
              ) : (
                <>
                  <Link href="/chat" className="text-sm font-medium hover:text-primary-600">
                    Chat
                  </Link>
                  <Link href="/dashboard" className="text-sm font-medium hover:text-primary-600">
                    Dashboard
                  </Link>
                  <Link href="/resources" className="text-sm font-medium hover:text-primary-600">
                    Resources
                  </Link>
                </>
              )}

              <span className="text-sm text-gray-500">
                {auth.role === 'admin' ? 'Admin' : 'Student'} mode
              </span>

              <Button
                variant="ghost"
                onClick={handleLogout}
                className="text-red-600 hover:text-red-700"
              >
                Logout
              </Button>
            </>
          ) : null}
        </div>
      </nav>
    </header>
  )
}
