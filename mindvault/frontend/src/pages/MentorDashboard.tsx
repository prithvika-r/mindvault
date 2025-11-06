import { useState, useEffect } from 'react'
import { getCertificates, mentorApprove, mentorReject, getSkillsAnalytics, getAchievementsAnalytics, getEvents, generateEvents, getPerformanceAnalytics, getStudentsPerformance } from '../services/api'
import Calendar from '../components/ui/Calendar'
import EventForm from '../components/events/EventForm'
import PerformanceGraph, { PerformanceStats } from '../components/analytics/PerformanceGraph'

interface Certificate {
  filename: string
  student: string
  event_date?: string
  verified?: boolean
  reason?: string
}

interface Skill {
  name: string
  count: number
}

interface Event {
  title: string
  date: string
  source?: string
}

interface Analytics {
  skills: Skill[]
  achievements: Achievement[]
}

interface Achievement {
  name: string
  type: string
  value?: number
  count?: number
}

interface PerformanceData {
  date: string
  certificates: number
  skills: number
  score: number
}

interface StudentPerformance {
  student: string
  certificates: number
  skills: number
  score: number
}

export default function MentorDashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalStudents: 0,
    pendingCertificates: 0,
    approvedCertificates: 0,
    totalCertificates: 0
  })
  const [pendingCertificates, setPendingCertificates] = useState<Certificate[]>([])
  const [analytics, setAnalytics] = useState<Analytics>({ skills: [], achievements: [] })
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({})
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([])
  const [recentEvents, setRecentEvents] = useState<Event[]>([])
  const [showEventForm, setShowEventForm] = useState(false)
  const [generatingEvents, setGeneratingEvents] = useState(false)
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([])
  const [studentsPerformance, setStudentsPerformance] = useState<StudentPerformance[]>([])
  const [performancePeriod, setPerformancePeriod] = useState<'weekly' | 'monthly' | 'quarterly'>('monthly')
  const [selectedStudent, setSelectedStudent] = useState<string>('')

  const handleEventCreated = () => {
    // Refresh the events data
    loadMentorData()
    setShowEventForm(false)
  }

  const handleGenerateEvents = async () => {
    setGeneratingEvents(true)
    try {
      await generateEvents({
        event_types: ["workshop", "seminar", "bootcamp", "course"],
        frequency: "weekly"
      })
      // Refresh events after generation
      loadMentorData()
    } catch (error) {
      console.error('Failed to generate events:', error)
    } finally {
      setGeneratingEvents(false)
    }
  }

  const loadMentorData = async () => {
    try {
      // Load certificates for review
      const certResponse = await getCertificates('')
      const allCerts: Certificate[] = certResponse.data?.certificates || certResponse.data || []
      const pending = allCerts.filter((cert: Certificate) => !cert.verified && cert.reason !== 'rejected_by_mentor')
      const approved = allCerts.filter((cert: Certificate) => cert.verified)
      
      setPendingCertificates(pending)
      setStats({
        totalStudents: new Set(allCerts.map((cert: Certificate) => cert.student)).size,
        pendingCertificates: pending.length,
        approvedCertificates: approved.length,
        totalCertificates: allCerts.length
      })
      
      // Load analytics, events, and performance data
      const [skillsData, achievementsData, eventsResponse, studentsPerfResponse] = await Promise.all([
        getSkillsAnalytics(''),
        getAchievementsAnalytics(''),
        getEvents(),
        getStudentsPerformance({ period: performancePeriod })
      ])
      setAnalytics({
        skills: skillsData.data || [],
        achievements: achievementsData.data || []
      })
      
      // Separate events into upcoming and recent
      const allEvents = eventsResponse.data?.events || eventsResponse.data || []
      const today = new Date()
      const upcoming = allEvents.filter((event: Event) => {
        const eventDate = new Date(event.date)
        return eventDate >= today
      })
      
      const recent = allEvents.filter((event: Event) => {
        const eventDate = new Date(event.date)
        return eventDate < today
      }).sort((a: Event, b: Event) => new Date(b.date).getTime() - new Date(a.date).getTime())
      
      setUpcomingEvents(upcoming)
      setRecentEvents(recent)
      setStudentsPerformance(studentsPerfResponse.data?.students || [])
      
      // Load performance data for selected student or overall
      if (selectedStudent) {
        const perfResponse = await getPerformanceAnalytics({ student_id: selectedStudent, period: performancePeriod })
        setPerformanceData(perfResponse.data?.data || [])
      } else {
        // Show overall performance (aggregated)
        setPerformanceData([])
      }
    } catch (error) {
      console.error('Failed to load mentor data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadMentorData()
  }, [performancePeriod, selectedStudent])

  const handleApprove = async (cert: Certificate) => {
    setActionLoading({ ...actionLoading, [cert.filename]: true })
    try {
      await mentorApprove(cert.filename, cert.student)
      setPendingCertificates(pendingCertificates.filter((c: Certificate) => c.filename !== cert.filename))
      setStats({
        ...stats,
        pendingCertificates: stats.pendingCertificates - 1,
        approvedCertificates: stats.approvedCertificates + 1
      })
    } catch (error) {
      console.error('Failed to approve certificate:', error)
    } finally {
      setActionLoading({ ...actionLoading, [cert.filename]: false })
    }
  }

  const handleReject = async (cert: Certificate, reason = 'Rejected by mentor') => {
    setActionLoading({ ...actionLoading, [cert.filename]: true })
    try {
      await mentorReject(cert.filename, cert.student, reason)
      setPendingCertificates(pendingCertificates.filter((c: Certificate) => c.filename !== cert.filename))
      setStats({
        ...stats,
        pendingCertificates: stats.pendingCertificates - 1
      })
    } catch (error) {
      console.error('Failed to reject certificate:', error)
    } finally {
      setActionLoading({ ...actionLoading, [cert.filename]: false })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-sm text-gray-600">Loading mentor dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl shadow-lg p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">Mentor Dashboard</h1>
        <p className="text-purple-100">Review certificates and monitor student progress</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Students</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.totalStudents}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Review</p>
              <p className="text-2xl font-bold text-orange-600 mt-1">{stats.pendingCertificates}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Approved</p>
              <p className="text-2xl font-bold text-green-600 mt-1">{stats.approvedCertificates}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Certificates</p>
              <p className="text-2xl font-bold text-blue-600 mt-1">{stats.totalCertificates}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Certificates */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Pending Certificates</h2>
          {pendingCertificates.length === 0 ? (
            <div className="text-center py-8">
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-gray-600">No pending certificates to review</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingCertificates.slice(0, 5).map((cert: Certificate) => (
                <div key={cert.filename} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{cert.filename}</h4>
                      <p className="text-sm text-gray-600 mt-1">Student: {cert.student}</p>
                      {cert.event_date && (
                        <p className="text-sm text-gray-500">Event: {cert.event_date}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(cert)}
                        disabled={actionLoading[cert.filename]}
                        className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                      >
                        {actionLoading[cert.filename] ? '...' : 'Approve'}
                      </button>
                      <button
                        onClick={() => handleReject(cert)}
                        disabled={actionLoading[cert.filename]}
                        className="px-3 py-1 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                      >
                        {actionLoading[cert.filename] ? '...' : 'Reject'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {pendingCertificates.length > 5 && (
                <p className="text-sm text-gray-600 text-center">
                  And {pendingCertificates.length - 5} more pending certificates...
                </p>
              )}
            </div>
          )}
        </div>

        {/* Skills Overview */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Popular Skills</h2>
          {analytics.skills.length > 0 ? (
            <div className="space-y-3">
              {analytics.skills.slice(0, 6).map((skill: Skill, index: number) => (
                <div key={skill.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-sm font-medium text-purple-600">
                      {index + 1}
                    </div>
                    <span className="font-medium text-gray-900">{skill.name}</span>
                  </div>
                  <span className="text-sm text-gray-600">{skill.count} students</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              <p className="text-gray-600">No skills data available</p>
            </div>
          )}
        </div>

        {/* Students Performance Overview */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Students Performance</h2>
            <select 
              value={performancePeriod} 
              onChange={(e) => setPerformancePeriod(e.target.value as 'weekly' | 'monthly' | 'quarterly')}
              className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="weekly">This Week</option>
              <option value="monthly">This Month</option>
              <option value="quarterly">This Quarter</option>
            </select>
          </div>
          
          {studentsPerformance.length > 0 ? (
            <div className="space-y-3">
              {studentsPerformance.slice(0, 10).map((student, index) => (
                <div key={student.student} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-600">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{student.student}</div>
                      <div className="text-sm text-gray-600">{student.certificates} certificates • {student.skills} skills</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-semibold text-gray-900">{student.score}%</div>
                    <div className="text-xs text-gray-500">Performance Score</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <p className="text-gray-600">No student performance data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button 
            onClick={() => setShowEventForm(true)}
            className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <div className="text-left">
              <div className="font-medium text-gray-900">Create Event</div>
              <div className="text-sm text-gray-600">Add new learning event</div>
            </div>
          </button>

          <button 
            onClick={handleGenerateEvents}
            disabled={generatingEvents}
            className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              {generatingEvents ? (
                <svg className="w-5 h-5 text-green-600 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              )}
            </div>
            <div className="text-left">
              <div className="font-medium text-gray-900">Auto-Generate</div>
              <div className="text-sm text-gray-600">Create events schedule</div>
            </div>
          </button>

          <button className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div className="text-left">
              <div className="font-medium text-gray-900">View Analytics</div>
              <div className="text-sm text-gray-600">Student progress insights</div>
            </div>
          </button>

          <button className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div className="text-left">
              <div className="font-medium text-gray-900">All Students</div>
              <div className="text-sm text-gray-600">Manage student accounts</div>
            </div>
          </button>
        </div>
      </div>

      {/* Event Creation Form */}
      {showEventForm && (
        <EventForm 
          onEventCreated={handleEventCreated}
          onCancel={() => setShowEventForm(false)}
        />
      )}

      {/* Calendar Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <Calendar 
          events={[...upcomingEvents, ...recentEvents]} 
          title="Mentor Events Calendar"
          onEventClick={(event) => {
            console.log('Mentor event clicked:', event)
          }}
        />
      </div>
    </div>
  )
}
