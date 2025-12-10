'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { getUserRole } from '@/lib/auth'
import { User } from '@supabase/supabase-js'
import { signOut } from '@/lib/auth'
import toast from 'react-hot-toast'

interface DashboardLayoutProps {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [role, setRole] = useState<'patient' | 'doctor' | 'admin' | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkUser()
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUser(session.user)
        const userRole = await getUserRole(session.user.id)
        setRole(userRole?.role || null)
      } else {
        setUser(null)
        setRole(null)
        router.push('/auth/login')
      }
    })

    return () => subscription.unsubscribe()
  }, [router])

  async function checkUser() {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      setUser(user)
      const userRole = await getUserRole(user.id)
      setRole(userRole?.role || null)
    } else {
      router.push('/auth/login')
    }
    setLoading(false)
  }

  const handleSignOut = async () => {
    await signOut()
    toast.success('Logged out successfully')
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const navItems = {
    patient: [
      { href: '/dashboard', label: 'Dashboard' },
      { href: '/dashboard/appointments', label: 'My Appointments' },
      { href: '/dashboard/test-results', label: 'Test Results' },
      { href: '/dashboard/medical-history', label: 'Medical History' },
    ],
    doctor: [
      { href: '/dashboard', label: 'Dashboard' },
      { href: '/dashboard/appointments', label: 'Appointments' },
      { href: '/dashboard/patients', label: 'Patients' },
      { href: '/dashboard/ai-recommendations', label: 'AI Recommendations' },
    ],
    admin: [
      { href: '/dashboard', label: 'Dashboard' },
      { href: '/dashboard/doctors', label: 'Manage Doctors' },
      { href: '/dashboard/lab-tests', label: 'Lab Tests' },
      { href: '/dashboard/billing', label: 'Billing' },
    ],
  }

  const currentNavItems = role ? navItems[role] : []

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <Link href="/dashboard" className="text-xl font-bold text-primary-600">
                  Healthcare System
                </Link>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                {currentNavItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex items-center">
              <span className="text-sm text-gray-700 mr-4">{user?.email}</span>
              <button
                onClick={handleSignOut}
                className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  )
}

