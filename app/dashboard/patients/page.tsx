'use client'

import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { supabase } from '@/lib/supabase'
import { getUserRole } from '@/lib/auth'
import { Patient, MedicalRecord, DiagnosticTest } from '@/lib/supabase'
import { format } from 'date-fns'
import Link from 'next/link'

export default function PatientsPage() {
  const [patients, setPatients] = useState<any[]>([])
  const [selectedPatient, setSelectedPatient] = useState<any>(null)
  const [patientRecords, setPatientRecords] = useState<any[]>([])
  const [patientTests, setPatientTests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPatients()
  }, [])

  async function loadPatients() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const userRole = await getUserRole(user.id)
    if (userRole?.role !== 'doctor') {
      setLoading(false)
      return
    }

    // Get all patients who have appointments with this doctor
    const { data: doctor } = await supabase
      .from('doctors')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (doctor) {
      const { data: appointments } = await supabase
        .from('appointments')
        .select('patient_id, patients (*)')
        .eq('doctor_id', doctor.id)

      if (appointments) {
        // Get unique patients
        const uniquePatients = Array.from(
          new Map(
            appointments
              .filter((apt) => apt.patients)
              .map((apt) => [apt.patients.id, apt.patients])
          ).values()
        )
        setPatients(uniquePatients)
      }
    }

    setLoading(false)
  }

  async function loadPatientDetails(patientId: string) {
    const [recordsRes, testsRes] = await Promise.all([
      supabase
        .from('medical_records')
        .select('*')
        .eq('patient_id', patientId)
        .order('visit_date', { ascending: false }),
      supabase
        .from('diagnostic_tests')
        .select('*')
        .eq('patient_id', patientId)
        .order('test_date', { ascending: false }),
    ])

    if (recordsRes.data) setPatientRecords(recordsRes.data)
    if (testsRes.data) setPatientTests(testsRes.data)
  }

  const handleSelectPatient = (patient: any) => {
    setSelectedPatient(patient)
    loadPatientDetails(patient.id)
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
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Patients</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Patient List */}
          <div className="bg-white shadow rounded-lg">
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-4">Patient List</h2>
              <div className="space-y-2">
                {patients.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No patients found</p>
                ) : (
                  patients.map((patient) => (
                    <button
                      key={patient.id}
                      onClick={() => handleSelectPatient(patient)}
                      className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${
                        selectedPatient?.id === patient.id
                          ? 'border-primary-600 bg-primary-50'
                          : 'border-gray-200 hover:border-primary-300'
                      }`}
                    >
                      <p className="font-medium text-gray-900">{patient.name}</p>
                      {patient.phone && (
                        <p className="text-sm text-gray-500">Phone: {patient.phone}</p>
                      )}
                      {patient.date_of_birth && (
                        <p className="text-sm text-gray-500">
                          DOB: {format(new Date(patient.date_of_birth), 'MMM dd, yyyy')}
                        </p>
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Patient Details */}
          {selectedPatient && (
            <div className="bg-white shadow rounded-lg">
              <div className="p-6">
                <h2 className="text-xl font-semibold mb-4">Patient Details</h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium text-gray-900">{selectedPatient.name}</h3>
                    <div className="mt-2 space-y-1 text-sm text-gray-600">
                      {selectedPatient.phone && <p>Phone: {selectedPatient.phone}</p>}
                      {selectedPatient.email && <p>Email: {selectedPatient.email}</p>}
                      {selectedPatient.date_of_birth && (
                        <p>Date of Birth: {format(new Date(selectedPatient.date_of_birth), 'MMMM dd, yyyy')}</p>
                      )}
                      {selectedPatient.gender && <p>Gender: {selectedPatient.gender}</p>}
                      {selectedPatient.address && <p>Address: {selectedPatient.address}</p>}
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <h3 className="font-medium text-gray-900 mb-2">Medical Records</h3>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {patientRecords.length === 0 ? (
                        <p className="text-sm text-gray-500">No records found</p>
                      ) : (
                        patientRecords.slice(0, 5).map((record) => (
                          <div key={record.id} className="p-2 bg-gray-50 rounded text-sm">
                            <p className="font-medium">{record.diagnosis}</p>
                            <p className="text-gray-500 text-xs">
                              {format(new Date(record.visit_date), 'MMM dd, yyyy')}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <h3 className="font-medium text-gray-900 mb-2">Recent Tests</h3>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {patientTests.length === 0 ? (
                        <p className="text-sm text-gray-500">No tests found</p>
                      ) : (
                        patientTests.slice(0, 5).map((test) => (
                          <div key={test.id} className="p-2 bg-gray-50 rounded text-sm">
                            <p className="font-medium">{test.test_name}</p>
                            <p className="text-gray-500 text-xs">
                              {format(new Date(test.test_date), 'MMM dd, yyyy')} - {test.status}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <Link
                      href={`/dashboard/ai-recommendations?patient=${selectedPatient.id}`}
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                    >
                      View AI Recommendations →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

