'use client'

import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { supabase } from '@/lib/supabase'
import { MedicalRecord } from '@/lib/supabase'
import { format } from 'date-fns'

export default function MedicalHistoryPage() {
  const [records, setRecords] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRecords()
  }, [])

  async function loadRecords() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: patient } = await supabase
      .from('patients')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (patient) {
      const { data: recordData, error } = await supabase
        .from('medical_records')
        .select(`
          *,
          doctors (
            name,
            specialization
          )
        `)
        .eq('patient_id', patient.id)
        .order('visit_date', { ascending: false })

      if (!error && recordData) {
        setRecords(recordData)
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
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Medical History</h1>

        <div className="space-y-4">
          {records.length === 0 ? (
            <div className="bg-white shadow rounded-lg p-6 text-center text-gray-500">
              No medical records found
            </div>
          ) : (
            records.map((record) => (
              <div key={record.id} className="bg-white shadow rounded-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {format(new Date(record.visit_date), 'MMMM dd, yyyy')}
                    </h3>
                    {record.doctors && (
                      <p className="text-sm text-gray-500">
                        Dr. {record.doctors.name} - {record.doctors.specialization}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <h4 className="text-sm font-medium text-gray-700">Diagnosis</h4>
                    <p className="text-sm text-gray-600">{record.diagnosis}</p>
                  </div>

                  {record.symptoms && record.symptoms.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700">Symptoms</h4>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {record.symptoms.map((symptom: string, idx: number) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                          >
                            {symptom}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {record.treatment && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700">Treatment</h4>
                      <p className="text-sm text-gray-600">{record.treatment}</p>
                    </div>
                  )}

                  {record.medications && record.medications.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700">Medications</h4>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {record.medications.map((med: string, idx: number) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full"
                          >
                            {med}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {record.notes && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700">Notes</h4>
                      <p className="text-sm text-gray-600">{record.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

