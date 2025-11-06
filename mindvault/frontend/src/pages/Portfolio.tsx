import { useEffect, useState } from 'react'
import { getPortfolio, shareLinkedIn } from '../services/api'
import Badge from '../components/ui/Badge'
import { useAuth } from '../context/useAuth'

interface Certificate {
  filename: string
  student: string
  event_date?: string
  verified?: boolean
  reason?: string
}

interface Achievement {
  total_certificates: number
  verified_certificates: number
  pending_certificates: number
  total_events: number
}

interface Authenticity {
  authentic_ratio: number
}

interface PortfolioData {
  certificates: Certificate[]
  skills: string[]
  achievements: Achievement
  authenticity: Authenticity
  goal?: string
}

const DEFAULT_STUDENT = 'student123'

export default function Portfolio() {
  const { user } = useAuth()
  const [data, setData] = useState<PortfolioData | null>(null)
  const [posting, setPosting] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    const studentId = user?.email || DEFAULT_STUDENT
    getPortfolio(studentId)
      .then(r => setData(r.data))
      .catch(() => setError('Failed to load portfolio data'))
      .finally(() => setLoading(false))
  }, [user])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="text-red-800">{error}</div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
        <div className="text-gray-600">No portfolio data available</div>
      </div>
    )
  }

  const onShare = async () => {
    try {
      setPosting(true)
      const total = data?.achievements?.total_certificates ?? 0
      const authPct = Math.round(((data?.authenticity?.authentic_ratio ?? 0) * 100))
      const text = `Proud to share my MindVault portfolio! Verified certificates: ${total}, authenticity: ${authPct}%. #MindVault #LearningJourney`
      await shareLinkedIn(text)
      alert('Shared to LinkedIn!')
    } catch (e: any) {
      alert('Share failed: ' + (e?.response?.data?.error || e.message))
    } finally {
      setPosting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Portfolio</h1>
            <p className="text-blue-100">Track your learning journey and achievements</p>
          </div>
          <div className="flex gap-3">
            <a
              href={`/api/portfolio/${user?.email || DEFAULT_STUDENT}?format=pdf`}
              className="inline-flex items-center px-4 py-2 bg-white/20 backdrop-blur border border-white/30 rounded-lg text-sm font-medium hover:bg-white/30 transition-colors"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export PDF
            </a>
            <button 
              onClick={onShare} 
              disabled={posting} 
              className="inline-flex items-center px-4 py-2 bg-white text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-50 disabled:opacity-50 transition-colors"
            >
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
              </svg>
              {posting ? 'Sharing...' : 'Share to LinkedIn'}
            </button>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Certificates</p>
              <p className="text-2xl font-bold text-gray-900">{data?.achievements?.total_certificates ?? 0}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Authenticity Score</p>
              <p className="text-2xl font-bold text-gray-900">{Math.round(((data?.authenticity?.authentic_ratio ?? 0) * 100))}%</p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Skills Mastered</p>
              <p className="text-2xl font-bold text-gray-900">{data?.skills?.length ?? 0}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Goal</p>
              <p className="text-lg font-bold text-gray-900 truncate">{data?.goal || 'Not set'}</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-lg">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Skills Section */}
      {data?.skills && data.skills.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Skills & Expertise</h2>
          <div className="flex flex-wrap gap-2">
            {data.skills.map((skill: string, index: number) => (
              <Badge key={index} color="blue">{skill}</Badge>
            ))}
          </div>
        </div>
      )}

      {/* Certificates Section */}
      {data?.certificates && data.certificates.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Certificates</h2>
          <div className="space-y-3">
            {data.certificates.slice(0, 5).map((cert: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{cert.title || cert.file_path || cert.filename}</p>
                  <p className="text-sm text-gray-600 mt-1">
                    {cert.issuing_organization && `${cert.issuing_organization} • `}
                    {cert.issue_date || cert.event_date}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {cert.verification_status && (
                    <Badge color={cert.verification_status === 'verified' ? 'green' : 'yellow'}>
                      {cert.verification_status}
                    </Badge>
                  )}
                  {typeof cert.authenticity_score !== 'undefined' && (
                    <Badge color="blue">Score {Math.round((cert.authenticity_score ?? 0) * 100) / 100}</Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
          {data.certificates.length > 5 && (
            <div className="mt-4 text-center">
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                View all {data.certificates.length} certificates →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Achievement Summary */}
      {data?.achievements && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Achievement Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">{data.achievements.verified_certificates || 0}</p>
              <p className="text-sm text-green-800 mt-1">Verified Certificates</p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <p className="text-2xl font-bold text-yellow-600">{data.achievements.pending_certificates || 0}</p>
              <p className="text-sm text-yellow-800 mt-1">Pending Review</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">{data.achievements.total_events || 0}</p>
              <p className="text-sm text-blue-800 mt-1">Events Attended</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
