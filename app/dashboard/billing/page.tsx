'use client'

import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { supabase } from '@/lib/supabase'
import { Billing } from '@/lib/supabase'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

export default function BillingPage() {
  const [bills, setBills] = useState<any[]>([])
  const [appointments, setAppointments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    patient_id: '',
    appointment_id: '',
    amount: '',
    payment_method: 'cash',
    status: 'pending' as 'pending' | 'paid' | 'cancelled',
  })

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const [billsRes, appointmentsRes] = await Promise.all([
      supabase.from('billing').select(`
        *,
        patients (
          id,
          name
        ),
        appointments (
          id,
          appointment_date,
          appointment_time
        )
      `).order('created_at', { ascending: false }),
      supabase.from('appointments').select(`
        id,
        appointment_date,
        appointment_time,
        patients (
          id,
          name
        )
      `).eq('status', 'completed'),
    ])

    if (billsRes.data) setBills(billsRes.data)
    if (appointmentsRes.data) setAppointments(appointmentsRes.data)
    setLoading(false)
  }

  const handleAddBill = async (e: React.FormEvent) => {
    e.preventDefault()

    const { error } = await supabase.from('billing').insert({
      patient_id: formData.patient_id,
      appointment_id: formData.appointment_id || null,
      amount: parseFloat(formData.amount),
      payment_method: formData.payment_method,
      status: formData.status,
    })

    if (error) {
      toast.error('Failed to create bill')
    } else {
      toast.success('Bill created successfully!')
      setShowModal(false)
      setFormData({
        patient_id: '',
        appointment_id: '',
        amount: '',
        payment_method: 'cash',
        status: 'pending',
      })
      loadData()
    }
  }

  const handleUpdateStatus = async (billId: string, newStatus: 'pending' | 'paid' | 'cancelled') => {
    const { error } = await supabase
      .from('billing')
      .update({ status: newStatus })
      .eq('id', billId)

    if (error) {
      toast.error('Failed to update status')
    } else {
      toast.success('Status updated')
      loadData()
    }
  }

  const totalRevenue = bills
    .filter((bill) => bill.status === 'paid')
    .reduce((sum, bill) => sum + parseFloat(bill.amount), 0)

  const pendingAmount = bills
    .filter((bill) => bill.status === 'pending')
    .reduce((sum, bill) => sum + parseFloat(bill.amount), 0)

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
          <h1 className="text-3xl font-bold text-gray-900">Billing</h1>
          <button
            onClick={() => setShowModal(true)}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700"
          >
            Create Bill
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="text-4xl">💰</div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Revenue</dt>
                    <dd className="text-lg font-medium text-gray-900">${totalRevenue.toFixed(2)}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="text-4xl">⏳</div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Pending Amount</dt>
                    <dd className="text-lg font-medium text-gray-900">${pendingAmount.toFixed(2)}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="text-4xl">📄</div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Bills</dt>
                    <dd className="text-lg font-medium text-gray-900">{bills.length}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {bills.length === 0 ? (
              <li className="px-6 py-4 text-center text-gray-500">
                No bills found
              </li>
            ) : (
              bills.map((bill) => (
                <li key={bill.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Patient: {bill.patients?.name || 'N/A'}
                      </p>
                      {bill.appointments && (
                        <p className="text-sm text-gray-500">
                          Appointment: {format(new Date(bill.appointments.appointment_date), 'MMM dd, yyyy')} at{' '}
                          {bill.appointments.appointment_time}
                        </p>
                      )}
                      <p className="text-sm text-gray-500">
                        Amount: ${parseFloat(bill.amount).toFixed(2)}
                      </p>
                      <p className="text-sm text-gray-500">
                        Payment Method: {bill.payment_method}
                      </p>
                      <p className="text-sm text-gray-500">
                        Created: {format(new Date(bill.created_at), 'MMM dd, yyyy')}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={`px-3 py-1 text-xs font-semibold rounded-full ${
                          bill.status === 'paid'
                            ? 'bg-green-100 text-green-800'
                            : bill.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {bill.status}
                      </span>
                      {bill.status !== 'paid' && (
                        <button
                          onClick={() => handleUpdateStatus(bill.id, 'paid')}
                          className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                        >
                          Mark Paid
                        </button>
                      )}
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
                <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Bill</h3>
                <form onSubmit={handleAddBill} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Patient</label>
                    <select
                      required
                      value={formData.patient_id}
                      onChange={(e) => {
                        setFormData({ ...formData, patient_id: e.target.value })
                        // Auto-select appointment if available
                        const appointment = appointments.find(
                          (apt) => apt.patients?.id === e.target.value
                        )
                        if (appointment) {
                          setFormData((prev) => ({ ...prev, appointment_id: appointment.id }))
                        }
                      }}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="">Select patient</option>
                      {Array.from(new Set(appointments.map((apt) => apt.patients?.id)))
                        .map((patientId) => {
                          const appointment = appointments.find((apt) => apt.patients?.id === patientId)
                          return appointment?.patients
                        })
                        .filter(Boolean)
                        .map((patient: any) => (
                          <option key={patient.id} value={patient.id}>
                            {patient.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Appointment (Optional)</label>
                    <select
                      value={formData.appointment_id}
                      onChange={(e) => setFormData({ ...formData, appointment_id: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="">Select appointment</option>
                      {appointments
                        .filter((apt) => apt.patients?.id === formData.patient_id)
                        .map((appointment) => (
                          <option key={appointment.id} value={appointment.id}>
                            {format(new Date(appointment.appointment_date), 'MMM dd, yyyy')} at{' '}
                            {appointment.appointment_time}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Amount</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      min="0"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Payment Method</label>
                    <select
                      value={formData.payment_method}
                      onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="cash">Cash</option>
                      <option value="card">Card</option>
                      <option value="online">Online</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="cancelled">Cancelled</option>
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
                      Create Bill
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

