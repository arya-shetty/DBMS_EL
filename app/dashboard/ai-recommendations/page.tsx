'use client'

import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { supabase } from '@/lib/supabase'
import { getUserRole } from '@/lib/auth'
import toast from 'react-hot-toast'

export default function AIRecommendationsPage() {
  const [patientId, setPatientId] = useState('')
  const [patients, setPatients] = useState<any[]>([])
  const [recommendations, setRecommendations] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadPatients()
  }, [])

  async function loadPatients() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const userRole = await getUserRole(user.id)
    if (userRole?.role !== 'doctor') return

    const { data: patientData } = await supabase
      .from('patients')
      .select('id, name, user_id')

    if (patientData) {
      setPatients(patientData)
    }
  }

  async function generateRecommendations() {
    if (!patientId) {
      toast.error('Please select a patient')
      return
    }

    setLoading(true)

    try {
      // Fetch patient's medical history
      const { data: records } = await supabase
        .from('medical_records')
        .select('*')
        .eq('patient_id', patientId)
        .order('visit_date', { ascending: false })
        .limit(10)

      const { data: tests } = await supabase
        .from('diagnostic_tests')
        .select('*')
        .eq('patient_id', patientId)
        .eq('status', 'completed')
        .order('test_date', { ascending: false })
        .limit(10)

      // Simple AI-like analysis (in production, this would call an actual AI service)
      const analysis = analyzePatientData(records || [], tests || [])
      setRecommendations(analysis)
    } catch (error) {
      toast.error('Failed to generate recommendations')
    } finally {
      setLoading(false)
    }
  }

  function analyzePatientData(records: any[], tests: any[]) {
    // Simple pattern analysis
    const commonSymptoms = new Map<string, number>()
    const commonDiagnoses = new Map<string, number>()
    const medications = new Set<string>()

    records.forEach((record) => {
      record.symptoms?.forEach((symptom: string) => {
        commonSymptoms.set(symptom, (commonSymptoms.get(symptom) || 0) + 1)
      })
      if (record.diagnosis) {
        commonDiagnoses.set(record.diagnosis, (commonDiagnoses.get(record.diagnosis) || 0) + 1)
      }
      record.medications?.forEach((med: string) => medications.add(med))
    })

    const topSymptoms = Array.from(commonSymptoms.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([symptom]) => symptom)

    const topDiagnoses = Array.from(commonDiagnoses.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([diagnosis]) => diagnosis)

    // Generate recommendations based on patterns
    const recommendations = []
    
    if (topSymptoms.length > 0) {
      recommendations.push({
        type: 'warning',
        title: 'Recurring Symptoms Detected',
        description: `Patient frequently reports: ${topSymptoms.join(', ')}. Consider comprehensive evaluation.`,
      })
    }

    if (topDiagnoses.length > 0) {
      recommendations.push({
        type: 'info',
        title: 'Common Diagnoses',
        description: `Most frequent diagnoses: ${topDiagnoses.join(', ')}. Monitor for recurrence.`,
      })
    }

    if (medications.size > 0) {
      recommendations.push({
        type: 'info',
        title: 'Current Medications',
        description: `Patient has been prescribed: ${Array.from(medications).join(', ')}. Check for interactions.`,
      })
    }

    if (tests.length > 0) {
      recommendations.push({
        type: 'success',
        title: 'Recent Test Results Available',
        description: `Review ${tests.length} recent test results for comprehensive assessment.`,
      })
    }

    return {
      summary: {
        totalRecords: records.length,
        totalTests: tests.length,
        topSymptoms,
        topDiagnoses,
      },
      recommendations: recommendations.length > 0 ? recommendations : [{
        type: 'info',
        title: 'Insufficient Data',
        description: 'Not enough historical data available. Continue monitoring patient.',
      }],
    }
  }

  return (
    <DashboardLayout>
      <div className="px-4 py-6 sm:px-0">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">AI Recommendations</h1>

        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Patient
            </label>
            <select
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">Choose a patient...</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.name}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={generateRecommendations}
            disabled={loading || !patientId}
            className="bg-primary-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50"
          >
            {loading ? 'Analyzing...' : 'Generate Recommendations'}
          </button>
        </div>

        {recommendations && (
          <div className="space-y-4">
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Patient Summary</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Total Records</p>
                  <p className="text-2xl font-bold">{recommendations.summary.totalRecords}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Tests</p>
                  <p className="text-2xl font-bold">{recommendations.summary.totalTests}</p>
                </div>
              </div>
            </div>

            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4">AI Recommendations</h2>
              <div className="space-y-3">
                {recommendations.recommendations.map((rec: any, idx: number) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-lg border-l-4 ${
                      rec.type === 'warning'
                        ? 'bg-yellow-50 border-yellow-400'
                        : rec.type === 'success'
                        ? 'bg-green-50 border-green-400'
                        : 'bg-blue-50 border-blue-400'
                    }`}
                  >
                    <h3 className="font-semibold text-gray-900">{rec.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{rec.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

