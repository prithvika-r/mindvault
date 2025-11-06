import { useEffect, useState } from 'react'
import { getSkillsAnalytics, getAchievementsAnalytics, getEvents, shareLinkedIn } from '../services/api'
import SkillChart from '../components/dashboard/SkillChart'
import { useAuth } from '../context/useAuth'
import Badge from '../components/ui/Badge'
import { Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

export default function Dashboard() {
  const { user } = useAuth()
  const [skills, setSkills] = useState<any>(null)
  const [ach, setAch] = useState<any>(null)
  const [events, setEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [sharing, setSharing] = useState(false)

  useEffect(() => {
    Promise.all([getSkillsAnalytics(), getAchievementsAnalytics(), getEvents()])
      .then(([s, a, ev]) => {
        setSkills(s.data)
        setAch(a.data)
        setEvents(ev.data?.events || ev.data || [])
      })
      .finally(() => setLoading(false))
  }, [])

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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-2">Total Unique Skills</p>
              <p className="text-3xl font-bold text-gray-900">{skills?.total_unique_skills ?? 0}</p>
              <p className="text-xs text-gray-500 mt-1">Skills mastered</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-2">Certificates</p>
              <p className="text-3xl font-bold text-gray-900">{ach?.summary?.total_certificates ?? 0}</p>
              <p className="text-xs text-gray-500 mt-1">Achievements earned</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-2">Authenticity</p>
              <p className="text-3xl font-bold text-gray-900">
                {Math.round((ach?.authenticity?.authentic_ratio ?? 0) * 100)}%
              </p>
              <p className="text-xs text-gray-500 mt-1">Verification rate</p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="text-lg font-semibold text-gray-900">Skill Distribution</div>
            <div className="text-sm text-gray-500">Top performing areas</div>
          </div>
          {skills?.skill_distribution ? (
            <div className="h-64">
              <SkillChart dataMap={skills.skill_distribution} maxBars={10} />
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500 bg-gray-50 rounded-lg">
              <div className="text-center">
                <svg className="w-12 h-12 mx-auto mb-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <p className="text-sm">No skill data available</p>
                <p className="text-xs text-gray-400 mt-1">Start by uploading certificates</p>
              </div>
            </div>
          )}
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="text-lg font-semibold text-gray-900">Authenticity Breakdown</div>
            <div className="text-sm text-gray-500">Certificate verification status</div>
          </div>
          {ach?.authenticity ? (
            <div className="h-64 flex items-center justify-center">
              <Doughnut
                data={{
                  labels: ['Verified', 'Review Needed', 'Likely Fake'],
                  datasets: [{
                    data: [
                      Math.round((ach.authenticity.authentic_ratio||0)*100),
                      Math.round((ach.authenticity.unverified_ratio||0)*100),
                      Math.round((ach.authenticity.fake_ratio||0)*100),
                    ],
                    backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
                    borderWidth: 0,
                  }],
                }}
                options={{ 
                  plugins: { 
                    legend: { 
                      position: 'bottom',
                      labels: {
                        padding: 20,
                        usePointStyle: true,
                        font: {
                          size: 12
                        }
                      }
                    } 
                  },
                  maintainAspectRatio: false
                }}
              />
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500 bg-gray-50 rounded-lg">
              <div className="text-center">
                <svg className="w-12 h-12 mx-auto mb-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <p className="text-sm">No authenticity data</p>
                <p className="text-xs text-gray-400 mt-1">Upload certificates to see analysis</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AI Insights Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="text-lg font-semibold text-gray-900">AI Insights</div>
            <div className="text-sm text-gray-500 mt-1">Personalized learning analytics</div>
          </div>
          <button
            disabled={sharing}
            onClick={async()=>{
              try{
                setSharing(true)
                const total = ach?.summary?.total_certificates ?? 0
                const authPct = Math.round((ach?.authenticity?.authentic_ratio ?? 0)*100)
                const topSkill = Object.keys(skills?.skill_distribution||{})[0] || 'N/A'
                const text = `My MindVault progress: ${total} certificates, ${authPct}% verified. Strongest area: ${topSkill}. #MindVault #LearningJourney`
                await shareLinkedIn(text)
                alert('Shared to LinkedIn!')
              }catch(e:any){
                alert('Share failed: ' + (e?.response?.data?.error || e.message))
              }finally{
                setSharing(false)
              }
            }}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
            </svg>
            {sharing? 'Sharing...' : 'Share Progress'}
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center mb-2">
              <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-medium text-blue-900">Certificates Earned</span>
            </div>
            <p className="text-2xl font-bold text-blue-900">{ach?.summary?.total_certificates ?? 0}</p>
            <p className="text-sm text-blue-700 mt-1">Total achievements</p>
          </div>
          
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center mb-2">
              <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span className="font-medium text-green-900">Verification Rate</span>
            </div>
            <p className="text-2xl font-bold text-green-900">{Math.round((ach?.authenticity?.authenticity_ratio ?? 0) * 100)}%</p>
            <p className="text-sm text-green-700 mt-1">Authentic certificates</p>
          </div>
          
          <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
            <div className="flex items-center mb-2">
              <svg className="w-5 h-5 text-purple-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span className="font-medium text-purple-900">Top Skill</span>
            </div>
            <p className="text-xl font-bold text-purple-900 truncate">{Object.keys(skills?.skill_distribution||{})[0] || 'N/A'}</p>
            <p className="text-sm text-purple-700 mt-1">Strongest area</p>
          </div>
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="text-lg font-semibold text-gray-900">Upcoming Events</div>
            <div className="text-sm text-gray-500 mt-1">Stay updated with learning opportunities</div>
          </div>
          <button className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center">
            View All Events
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {(events || []).slice(0,2).map((ev: any) => (
            <div key={ev.id || ev.title} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="font-semibold text-gray-900 mb-1">{ev.title}</div>
                  <div className="text-sm text-gray-600 mb-2">{ev.date}</div>
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="text-xs text-gray-500">{ev.source || 'event'}</span>
                  </div>
                </div>
                <div className="ml-3">
                  <Badge color="blue">{ev.source || 'event'}</Badge>
                </div>
              </div>
            </div>
          ))}
          {(!events || events.length===0) && (
            <div className="col-span-2 text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
              <svg className="w-12 h-12 mx-auto mb-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-sm">No upcoming events</p>
              <p className="text-xs text-gray-400 mt-1">Check back later for new opportunities</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
