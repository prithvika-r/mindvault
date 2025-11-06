import { useState, useEffect } from 'react'
import { useAuth } from '../context/useAuth'
import { getSkillsAnalytics, getAchievementsAnalytics, getEvents, getReminders, getPerformanceAnalytics } from '../services/api'
import Calendar from '../components/ui/Calendar'
import { ReminderForm, ReminderList } from '../components/reminders/ReminderComponents'
import PerformanceGraph, { PerformanceStats } from '../components/analytics/PerformanceGraph'

interface Skill {
  name: string
  count?: number
  level?: number
}

interface Achievement {
  name: string
  type: string
  value?: number
  count?: number
}

interface Event {
  title: string
  date: string
  source?: string
  id?: number
}

interface Reminder {
  id: number
  event_id: number
  reminder_date: string
  reminder_time: string
  message: string
  is_sent: boolean
  created_at: string
  event: {
    title: string
    date: string
    source: string
  }
}

interface PerformanceData {
  date: string
  certificates: number
  skills: number
  score: number
}

export default function StudentDashboard() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [skills, setSkills] = useState<Skill[]>([])
  const [ach, setAch] = useState<Achievement[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([])
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [showReminderForm, setShowReminderForm] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([])
  const [performancePeriod, setPerformancePeriod] = useState<'weekly' | 'monthly' | 'quarterly'>('monthly')

  const handleSetReminder = (event: Event) => {
    setSelectedEvent(event)
    setShowReminderForm(true)
  }

  const handleReminderCreated = () => {
    // Refresh reminders
    getReminders().then(response => {
      setReminders(response.data?.reminders || [])
    })
    setShowReminderForm(false)
    setSelectedEvent(null)
  }

  const handleReminderDeleted = () => {
    // Refresh reminders
    getReminders().then(response => {
      setReminders(response.data?.reminders || [])
    })
  }

  useEffect(() => {
    const loadData = async () => {
      try {
        const [skillsResponse, achievementsResponse, eventsResponse, remindersResponse, performanceResponse] = await Promise.all([
          getSkillsAnalytics(),
          getAchievementsAnalytics(),
          getEvents(),
          getReminders(),
          getPerformanceAnalytics({ period: performancePeriod })
        ])
        
        setSkills(skillsResponse.data || [])
        setAch(achievementsResponse.data || [])
        setReminders(remindersResponse.data?.reminders || [])
        setPerformanceData(performanceResponse.data?.data || [])
        
        const allEvents = eventsResponse.data?.events || eventsResponse.data || []
        
        // Separate events into upcoming and recent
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
        setEvents(recent)
      } catch (error) {
        console.error('Failed to load dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }
    
    loadData()
  }, [performancePeriod])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-sm text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="text-blue-100 text-sm font-medium mb-1">Welcome back{user?.email ? ',' : ''}</div>
            <h1 className="text-3xl font-bold mb-2">{user?.email ? user.email.split('@')[0] : 'AI Growth Platform'}</h1>
            <div className="text-blue-100">Track your learning journey and achieve your goals.</div>
          </div>
          <div className="flex gap-2">
            <div className="px-3 py-1 bg-white/20 backdrop-blur rounded-full text-sm font-medium">Dashboard</div>
            <div className="px-3 py-1 bg-white/20 backdrop-blur rounded-full text-sm font-medium">{user?.role || 'Student'}</div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Certificates</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{ach.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Authenticity</p>
              <p className="text-2xl font-bold text-green-600 mt-1">98%</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Skills</p>
              <p className="text-2xl font-bold text-purple-600 mt-1">{skills.length}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Goals</p>
              <p className="text-2xl font-bold text-orange-600 mt-1">3</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <PerformanceStats data={performanceData} type="student" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Graph */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Performance Trends</h3>
            <select 
              value={performancePeriod} 
              onChange={(e) => setPerformancePeriod(e.target.value as 'weekly' | 'monthly' | 'quarterly')}
              className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="weekly">Last 12 Weeks</option>
              <option value="monthly">Last 6 Months</option>
              <option value="quarterly">Last 4 Quarters</option>
            </select>
          </div>
          <PerformanceGraph 
            data={performanceData} 
            title="My Learning Progress" 
            type="student"
          />
        </div>

        {/* Skills Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Skills Progress</h2>
          {skills.length > 0 ? (
            <div className="space-y-3">
              {skills.slice(0, 5).map((skill: Skill, index: number) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">{skill.name}</span>
                  <span className="text-sm text-gray-600">{skill.count || skill.level} certificates</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p className="text-gray-600">No skills data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Achievements Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Achievement Overview</h2>
        {ach.length > 0 ? (
          <div className="space-y-3">
            {ach.slice(0, 5).map((achievement: Achievement, index: number) => (
              <div key={index} className="flex items-center justify-between">
                <span className="font-medium text-gray-900">{achievement.name || achievement.type}</span>
                <span className="text-sm text-gray-600">{achievement.count || achievement.value}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-gray-600">No achievements data available</p>
          </div>
        )}
      </div>

      {/* AI Insights */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
        <h2 className="text-xl font-bold mb-4 flex items-center">
          <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          AI Learning Insights
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 backdrop-blur rounded-lg p-4">
            <h3 className="font-semibold text-white mb-2">Recommended Next Step</h3>
            <p className="text-blue-100 text-sm">Focus on advanced Python programming to strengthen your core skills</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-4">
            <h3 className="font-semibold text-white mb-2">Learning Path</h3>
            <p className="text-blue-100 text-sm">You're on track! Complete 2 more certificates to reach your goal</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-4">
            <h3 className="font-semibold text-white mb-2">Skill Gap Analysis</h3>
            <p className="text-blue-100 text-sm">Consider adding cloud computing skills to complement your profile</p>
          </div>
        </div>
      </div>

      {/* Calendar Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <Calendar 
          events={[...upcomingEvents, ...events]} 
          title="Learning Events Calendar"
          userRole="student"
          onEventClick={(event) => {
            console.log('Event clicked:', event)
          }}
          onSetReminder={handleSetReminder}
        />
      </div>

      {/* Reminder Form */}
      {showReminderForm && selectedEvent && (
        <ReminderForm 
          eventId={selectedEvent.id || 0}
          eventTitle={selectedEvent.title}
          eventDate={selectedEvent.date}
          onReminderCreated={handleReminderCreated}
          onCancel={() => {
            setShowReminderForm(false)
            setSelectedEvent(null)
          }}
        />
      )}

      {/* My Reminders */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          My Reminders
        </h2>
        <ReminderList reminders={reminders} onReminderDeleted={handleReminderDeleted} />
      </div>
    </div>
  )
}
