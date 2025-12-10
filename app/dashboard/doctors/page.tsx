'use client'

import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { supabase } from '@/lib/supabase'
import { Doctor } from '@/lib/supabase'
import toast from 'react-hot-toast'

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    qualification: '',
    experience_years: 0,
    phone: '',
    email: '',
    available: true,
  })

  useEffect(() => {
    loadDoctors()
  }, [])

  async function loadDoctors() {
    const { data, error } = await supabase
      .from('doctors')
      .select('*')
      .order('name', { ascending: true })

    if (!error && data) {
      setDoctors(data)
    }
    setLoading(false)
  }

  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault()

    // First create user account
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: formData.email,
      password: Math.random().toString(36).slice(-8), // Random password
      email_confirm: true,
    })

    if (authError) {
      toast.error('Failed to create user account')
      return
    }

    if (authData.user) {
      // Set role
      await supabase.from('user_roles').insert({
        user_id: authData.user.id,
        role: 'doctor',
      })

      // Create doctor profile
      const { error } = await supabase.from('doctors').insert({
        user_id: authData.user.id,
        ...formData,
      })

      if (error) {
        toast.error('Failed to create doctor profile')
      } else {
        toast.success('Doctor added successfully!')
        setShowModal(false)
        setFormData({
          name: '',
          specialization: '',
          qualification: '',
          experience_years: 0,
          phone: '',
          email: '',
          available: true,
        })
        loadDoctors()
      }
    }
  }

  const toggleAvailability = async (doctorId: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from('doctors')
      .update({ available: !currentStatus })
      .eq('id', doctorId)

    if (error) {
      toast.error('Failed to update availability')
    } else {
      toast.success('Availability updated')
      loadDoctors()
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
          <h1 className="text-3xl font-bold text-gray-900">Manage Doctors</h1>
          <button
            onClick={() => setShowModal(true)}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700"
          >
            Add Doctor
          </button>
        </div>

        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {doctors.map((doctor) => (
              <li key={doctor.id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{doctor.name}</p>
                    <p className="text-sm text-gray-500">{doctor.specialization}</p>
                    <p className="text-sm text-gray-500">{doctor.qualification}</p>
                    <p className="text-sm text-gray-500">{doctor.experience_years} years experience</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span
                      className={`px-3 py-1 text-xs font-semibold rounded-full ${
                        doctor.available
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {doctor.available ? 'Available' : 'Unavailable'}
                    </span>
                    <button
                      onClick={() => toggleAvailability(doctor.id, doctor.available)}
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                    >
                      Toggle
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Doctor</h3>
                <form onSubmit={handleAddDoctor} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Specialization</label>
                    <input
                      type="text"
                      required
                      value={formData.specialization}
                      onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Qualification</label>
                    <input
                      type="text"
                      required
                      value={formData.qualification}
                      onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Experience (years)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.experience_years}
                      onChange={(e) => setFormData({ ...formData, experience_years: parseInt(e.target.value) })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Phone</label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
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
                      Add Doctor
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

