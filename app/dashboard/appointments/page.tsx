'use client'

import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { supabase } from '@/lib/supabase'
import { getUserRole } from '@/lib/auth'
import { Appointment, Doctor, Patient } from '@/lib/supabase'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(true)
  const [role, setRole] = useState<'patient' | 'doctor' | 'admin' | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    doctor_id: '',
    appointment_date: '',
    appointment_time: '',
    reason: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const userRole = await getUserRole(user.id)
    setRole(userRole?.role || null)

    if (userRole?.role === 'patient') {
      const { data: patient } = await supabase
        .from('patients')
        .select('id')
        .eq('user_id', user.id)
        .single()

      if (patient) {
        const { data: apps, error } = await supabase
          .from('appointments')
          .select(`
            *,
            doctors (
              id,
              name,
              specialization
            )
          `)
          .eq('patient_id', patient.id)
          .order('appointment_date', { ascending: true })

        if (!error && apps) {
          setAppointments(apps)
        }
      }

      // Load doctors for booking
      const { data: docs } = await supabase
        .from('doctors')
        .select('*')
        .eq('available', true)

      if (docs) setDoctors(docs)
    } else if (userRole?.role === 'doctor') {
      const { data: doctor } = await supabase
        .from('doctors')
        .select('id')
        .eq('user_id', user.id)
        .single()

      if (doctor) {
        const { data: apps, error } = await supabase
          .from('appointments')
          .select(`
            *,
            patients (
              id,
              name,
              phone
            )
          `)
          .eq('doctor_id', doctor.id)
          .order('appointment_date', { ascending: true })

        if (!error && apps) {
          setAppointments(apps)
        }
      }
    }

    setLoading(false)
  }

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: patient } = await supabase
      .from('patients')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (!patient) {
      toast.error('Patient profile not found')
      return
    }

    const { error } = await supabase
      .from('appointments')
      .insert({
        patient_id: patient.id,
        doctor_id: formData.doctor_id,
        appointment_date: formData.appointment_date,
        appointment_time: formData.appointment_time,
        reason: formData.reason,
        status: 'scheduled',
      })

    if (error) {
      toast.error('Failed to book appointment')
    } else {
      toast.success('Appointment booked successfully!')
      setShowModal(false)
      setFormData({ doctor_id: '', appointment_date: '', appointment_time: '', reason: '' })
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
          <h1 className="text-3xl font-bold text-gray-900">Appointments</h1>
          {role === 'patient' && (
            <button
              onClick={() => setShowModal(true)}
              className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700"
            >
              Book Appointment
            </button>
          )}
        </div>

        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {appointments.length === 0 ? (
              <li className="px-6 py-4 text-center text-gray-500">
                No appointments found
              </li>
            ) : (
              appointments.map((appointment) => (
                <li key={appointment.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {role === 'patient'
                          ? `Dr. ${appointment.doctors?.name} - ${appointment.doctors?.specialization}`
                          : `Patient: ${appointment.patients?.name}`}
                      </p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(appointment.appointment_date), 'MMMM dd, yyyy')} at{' '}
                        {appointment.appointment_time}
                      </p>
                      {appointment.reason && (
                        <p className="text-sm text-gray-500 mt-1">Reason: {appointment.reason}</p>
                      )}
                    </div>
                    <span
                      className={`px-3 py-1 text-xs font-semibold rounded-full ${
                        appointment.status === 'scheduled'
                          ? 'bg-yellow-100 text-yellow-800'
                          : appointment.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {appointment.status}
                    </span>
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
                <h3 className="text-lg font-medium text-gray-900 mb-4">Book New Appointment</h3>
                <form onSubmit={handleBookAppointment} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Doctor</label>
                    <select
                      required
                      value={formData.doctor_id}
                      onChange={(e) => setFormData({ ...formData, doctor_id: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="">Select a doctor</option>
                      {doctors.map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>
                          Dr. {doctor.name} - {doctor.specialization}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Date</label>
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split('T')[0]}
                      value={formData.appointment_date}
                      onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Time</label>
                    <input
                      type="time"
                      required
                      value={formData.appointment_time}
                      onChange={(e) => setFormData({ ...formData, appointment_time: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Reason</label>
                    <textarea
                      value={formData.reason}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      rows={3}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                    >
                      Book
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

