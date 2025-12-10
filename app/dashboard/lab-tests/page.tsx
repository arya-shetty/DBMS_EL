'use client'

import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { supabase } from '@/lib/supabase'
import { DiagnosticTest } from '@/lib/supabase'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

export default function LabTestsPage() {
  const [tests, setTests] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [doctors, setDoctors] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    test_name: '',
    test_type: '',
    test_date: new Date().toISOString().split('T')[0],
    results: '',
    status: 'pending' as 'pending' | 'completed',
  })

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const [testsRes, patientsRes, doctorsRes] = await Promise.all([
      supabase.from('diagnostic_tests').select(`
        *,
        patients (
          id,
          name
        ),
        doctors (
          id,
          name,
          specialization
        )
      `).order('test_date', { ascending: false }),
      supabase.from('patients').select('id, name'),
      supabase.from('doctors').select('id, name, specialization'),
    ])

    if (testsRes.data) setTests(testsRes.data)
    if (patientsRes.data) setPatients(patientsRes.data)
    if (doctorsRes.data) setDoctors(doctorsRes.data)
    setLoading(false)
  }

  const handleAddTest = async (e: React.FormEvent) => {
    e.preventDefault()

    let resultsJson = null
    if (formData.results) {
      try {
        resultsJson = JSON.parse(formData.results)
      } catch {
        resultsJson = { raw: formData.results }
      }
    }

    const { error } = await supabase.from('diagnostic_tests').insert({
      patient_id: formData.patient_id,
      doctor_id: formData.doctor_id || null,
      test_name: formData.test_name,
      test_type: formData.test_type,
      test_date: formData.test_date,
      results: resultsJson,
      status: formData.status,
    })

    if (error) {
      toast.error('Failed to add test')
    } else {
      toast.success('Test added successfully!')
      setShowModal(false)
      setFormData({
        patient_id: '',
        doctor_id: '',
        test_name: '',
        test_type: '',
        test_date: new Date().toISOString().split('T')[0],
        results: '',
        status: 'pending',
      })
      loadData()
    }
  }

  const handleUpdateStatus = async (testId: string, newStatus: 'pending' | 'completed') => {
    const { error } = await supabase
      .from('diagnostic_tests')
      .update({ status: newStatus })
      .eq('id', testId)

    if (error) {
      toast.error('Failed to update status')
    } else {
      toast.success('Status updated')
      loadData()
    }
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
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Lab Tests</h1>
          <button
            onClick={() => setShowModal(true)}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700"
          >
            Add Test
          </button>
        </div>

        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {tests.length === 0 ? (
              <li className="px-6 py-4 text-center text-gray-500">
                No tests found
              </li>
            ) : (
              tests.map((test) => (
                <li key={test.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{test.test_name}</p>
                      <p className="text-sm text-gray-500">Type: {test.test_type}</p>
                      <p className="text-sm text-gray-500">
                        Patient: {test.patients?.name || 'N/A'}
                      </p>
                      {test.doctors && (
                        <p className="text-sm text-gray-500">
                          Doctor: Dr. {test.doctors.name}
                        </p>
                      )}
                      <p className="text-sm text-gray-500">
                        Date: {format(new Date(test.test_date), 'MMMM dd, yyyy')}
                      </p>
                      {test.results && (
                        <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm font-medium text-gray-700 mb-1">Results:</p>
                          <pre className="text-xs text-gray-600 whitespace-pre-wrap">
                            {JSON.stringify(test.results, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={`px-3 py-1 text-xs font-semibold rounded-full ${
                          test.status === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {test.status}
                      </span>
                      <button
                        onClick={() => handleUpdateStatus(test.id, test.status === 'pending' ? 'completed' : 'pending')}
                        className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                      >
                        {test.status === 'pending' ? 'Mark Complete' : 'Mark Pending'}
                      </button>
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Test</h3>
                <form onSubmit={handleAddTest} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Patient</label>
                    <select
                      required
                      value={formData.patient_id}
                      onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="">Select patient</option>
                      {patients.map((patient) => (
                        <option key={patient.id} value={patient.id}>
                          {patient.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Doctor (Optional)</label>
                    <select
                      value={formData.doctor_id}
                      onChange={(e) => setFormData({ ...formData, doctor_id: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="">Select doctor</option>
                      {doctors.map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>
                          Dr. {doctor.name} - {doctor.specialization}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Test Name</label>
                    <input
                      type="text"
                      required
                      value={formData.test_name}
                      onChange={(e) => setFormData({ ...formData, test_name: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Test Type</label>
                    <input
                      type="text"
                      required
                      value={formData.test_type}
                      onChange={(e) => setFormData({ ...formData, test_type: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Test Date</label>
                    <input
                      type="date"
                      required
                      value={formData.test_date}
                      onChange={(e) => setFormData({ ...formData, test_date: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Results (JSON)</label>
                    <textarea
                      value={formData.results}
                      onChange={(e) => setFormData({ ...formData, results: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                      rows={3}
                      placeholder='{"key": "value"} or plain text'
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg"
                    >
                      Add Test
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

