'use client'

import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { supabase } from '@/lib/supabase'
import { getUserRole } from '@/lib/auth'
import { User } from '@supabase/supabase-js'
import Link from 'next/link'

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [role, setRole] = useState<'patient' | 'doctor' | 'admin' | null>(null)
  const [stats, setStats] = useState<any>({})

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      setUser(user)
      const userRole = await getUserRole(user.id)
      setRole(userRole?.role || null)

      // Load stats based on role
      if (userRole?.role === 'patient') {
        const { data: appointments } = await supabase
          .from('appointments')
          .select('*', { count: 'exact' })
          .eq('patient_id', (await supabase.from('patients').select('id').eq('user_id', user.id).single()).data?.id)

        const { data: tests } = await supabase
          .from('diagnostic_tests')
          .select('*', { count: 'exact' })
          .eq('patient_id', (await supabase.from('patients').select('id').eq('user_id', user.id).single()).data?.id)

        setStats({
          appointments: appointments?.length || 0,
          tests: tests?.length || 0,
        })
      } else if (userRole?.role === 'doctor') {
        const { data: appointments } = await supabase
          .from('appointments')
          .select('*', { count: 'exact' })
          .eq('doctor_id', (await supabase.from('doctors').select('id').eq('user_id', user.id).single()).data?.id)

        setStats({
          appointments: appointments?.length || 0,
        })
      } else if (userRole?.role === 'admin') {
        const { data: doctors } = await supabase.from('doctors').select('*', { count: 'exact' })
        const { data: patients } = await supabase.from('patients').select('*', { count: 'exact' })
        const { data: appointments } = await supabase.from('appointments').select('*', { count: 'exact' })

        setStats({
          doctors: doctors?.length || 0,
          patients: patients?.length || 0,
          appointments: appointments?.length || 0,
        })
      }
    }
  }

  return (
    <DashboardLayout>
      <div className="px-4 py-6 sm:px-0">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back{user?.email ? `, ${user.email.split('@')[0]}` : ''}!
          </h1>
          <p className="mt-2 text-gray-600">
            {role === 'patient' && 'Manage your appointments and view your medical records'}
            {role === 'doctor' && 'View patient records and manage appointments'}
            {role === 'admin' && 'Manage the healthcare system'}
          </p>
        </div>

        {role === 'patient' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="text-4xl">📅</div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Appointments</dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.appointments || 0}</dd>
                    </dl>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-5 py-3">
                <Link href="/dashboard/appointments" className="text-sm font-medium text-primary-600 hover:text-primary-500">
                  View all appointments
                </Link>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="text-4xl">🔬</div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Test Results</dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.tests || 0}</dd>
                    </dl>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-5 py-3">
                <Link href="/dashboard/test-results" className="text-sm font-medium text-primary-600 hover:text-primary-500">
                  View test results
                </Link>
              </div>
            </div>
          </div>
        )}

        {role === 'doctor' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="text-4xl">📅</div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Upcoming Appointments</dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.appointments || 0}</dd>
                    </dl>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-5 py-3">
                <Link href="/dashboard/appointments" className="text-sm font-medium text-primary-600 hover:text-primary-500">
                  Manage appointments
                </Link>
              </div>
            </div>
          </div>
        )}

        {role === 'admin' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="text-4xl">👨‍⚕️</div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Doctors</dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.doctors || 0}</dd>
                    </dl>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-5 py-3">
                <Link href="/dashboard/doctors" className="text-sm font-medium text-primary-600 hover:text-primary-500">
                  Manage doctors
                </Link>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="text-4xl">👤</div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Patients</dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.patients || 0}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="text-4xl">📅</div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Appointments</dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.appointments || 0}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

