'use client'

import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { supabase } from '@/lib/supabase'
import { DiagnosticTest } from '@/lib/supabase'
import { format } from 'date-fns'

export default function TestResultsPage() {
  const [tests, setTests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadTests()
  }, [])

  async function loadTests() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: patient } = await supabase
      .from('patients')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (patient) {
      const { data: testData, error } = await supabase
        .from('diagnostic_tests')
        .select(`
          *,
          doctors (
            name,
            specialization
          )
        `)
        .eq('patient_id', patient.id)
        .order('test_date', { ascending: false })

      if (!error && testData) {
        setTests(testData)
      }
    }

    setLoading(false)
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="px-4 py-6 sm:px-0">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Test Results</h1>

        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {tests.length === 0 ? (
              <li className="px-6 py-4 text-center text-gray-500">
                No test results found
              </li>
            ) : (
              tests.map((test) => (
                <li key={test.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{test.test_name}</p>
                      <p className="text-sm text-gray-500">Type: {test.test_type}</p>
                      <p className="text-sm text-gray-500">
                        Date: {format(new Date(test.test_date), 'MMMM dd, yyyy')}
                      </p>
                      {test.doctors && (
                        <p className="text-sm text-gray-500">
                          Ordered by: Dr. {test.doctors.name}
                        </p>
                      )}
                      {test.results && (
                        <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm font-medium text-gray-700 mb-1">Results:</p>
                          <pre className="text-xs text-gray-600 whitespace-pre-wrap">
                            {JSON.stringify(test.results, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                    <span
                      className={`ml-4 px-3 py-1 text-xs font-semibold rounded-full ${
                        test.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {test.status}
                    </span>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </DashboardLayout>
  )
}

