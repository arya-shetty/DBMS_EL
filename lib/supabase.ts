import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database Types
export interface Patient {
  id: string
  user_id: string
  name: string
  date_of_birth: string
  gender: string
  phone: string
  address: string
  emergency_contact: string
  created_at: string
}

export interface Doctor {
  id: string
  user_id: string
  name: string
  specialization: string
  qualification: string
  experience_years: number
  phone: string
  email: string
  available: boolean
  created_at: string
}

export interface Appointment {
  id: string
  patient_id: string
  doctor_id: string
  appointment_date: string
  appointment_time: string
  status: 'scheduled' | 'completed' | 'cancelled'
  reason: string
  notes: string
  created_at: string
}

export interface DiagnosticTest {
  id: string
  patient_id: string
  test_name: string
  test_type: string
  test_date: string
  results: any
  status: 'pending' | 'completed'
  doctor_id: string
  created_at: string
}

export interface MedicalRecord {
  id: string
  patient_id: string
  doctor_id: string
  diagnosis: string
  symptoms: string[]
  treatment: string
  medications: string[]
  visit_date: string
  notes: string
  created_at: string
}

export interface Billing {
  id: string
  patient_id: string
  appointment_id: string
  amount: number
  status: 'pending' | 'paid' | 'cancelled'
  payment_method: string
  created_at: string
}

