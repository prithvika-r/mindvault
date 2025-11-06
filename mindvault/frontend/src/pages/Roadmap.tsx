import { useEffect, useState } from 'react'
import { getRoadmap, setGoal } from '../services/api'
import Badge from '../components/ui/Badge'

const DEFAULT_STUDENT = 'student123'

export default function Roadmap() {
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(true)
  const [saving, setSaving] = useState<boolean>(false)
  const [goalInput, setGoalInput] = useState<string>('')

  const fetchRoadmap = (refresh = false) => {
    setLoading(true)
    getRoadmap(DEFAULT_STUDENT, refresh ? { refresh: true } : undefined)
      .then(res => {
        setData(res.data)
        if (res.data?.goal) setGoalInput(res.data.goal)
      })
      .catch(() => setError('No roadmap available. Set a goal first.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchRoadmap(false)
  }, [])

  const onSaveGoal = async () => {
    if (!goalInput) return
    try {
      setSaving(true)
      await setGoal(DEFAULT_STUDENT, { goal: goalInput })
      fetchRoadmap(true)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-sm text-gray-600">Generating your learning roadmap...</p>
        </div>
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <svg className="w-12 h-12 text-red-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 className="text-lg font-medium text-red-900 mb-2">No Roadmap Available</h3>
        <p className="text-red-700 mb-4">{error}</p>
        <button
          onClick={() => fetchRoadmap(false)}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    )
  }
  
  if (!data) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
        <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Roadmap Data</h3>
        <p className="text-gray-600">Please set a goal to generate your learning roadmap.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-lg p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">Learning Roadmap</h1>
        <p className="text-blue-100">Your personalized path to achieving your goals</p>
      </div>
      
      {/* Goal Setting */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-end gap-3 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Your Learning Goal</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              placeholder="e.g., data_scientist"
              list="goal-options"
            />
            <datalist id="goal-options">
              <option value="data_scientist" />
              <option value="software_engineer" />
              <option value="cybersecurity_analyst" />
              <option value="machine_learning_engineer" />
            </datalist>
          </div>
          <button
            onClick={onSaveGoal}
            disabled={saving || !goalInput}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center"
          >
            {saving ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </>
            ) : 'Save Goal'}
          </button>
          <button
            onClick={() => fetchRoadmap(true)}
            className="px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh Roadmap
          </button>
        </div>
      </div>

      {/* Vertical timeline */}
      <div className="relative pl-6">
        <div className="absolute left-3 top-0 bottom-0 w-px bg-gray-200" />
        <div className="space-y-4">
          {data.phases?.map((p: any, idx: number) => (
            <div key={idx} className="relative">
              <div className="absolute -left-0.5 mt-2 h-3 w-3 rounded-full bg-blue-500 border-2 border-white shadow" />
              <div className="bg-white rounded shadow p-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="font-semibold">{p.name}</div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>{p.start_date}</span>
                    <span>→</span>
                    <span>{p.end_date}</span>
                  </div>
                </div>
                <div className="text-gray-600 text-sm mt-1 mb-3">{p.description}</div>

                <div className="grid gap-3 md:grid-cols-2">
                  {p.resources?.map((r: any) => (
                    <div key={r.name} className="border rounded p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-medium">{r.name}</div>
                        <div className="flex gap-1">
                          <Badge color="blue">{(r.type||'resource').toString().toUpperCase()}</Badge>
                          {r.difficulty && <Badge color="gray">{r.difficulty}</Badge>}
                          {r.duration_weeks && <Badge color="green">{r.duration_weeks}w</Badge>}
                        </div>
                      </div>

                      {/* Inline status control (client-side only) */}
                      <div className="mt-2 flex items-center gap-2 text-sm">
                        <span className="text-gray-500">Status:</span>
                        <select
                          className="border rounded px-2 py-1 text-sm"
                          defaultValue={r.status || 'pending'}
                          onChange={()=>{ /* client-side only for now */ }}
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="done">Completed</option>
                        </select>
                      </div>

                      {Array.isArray(r.links) && r.links.length > 0 && (
                        <div className="mt-3">
                          <div className="text-xs text-gray-500 mb-1">Suggested resources</div>
                          <ul className="space-y-1">
                            {r.links.map((link: any, k: number) => (
                              <li key={k} className="text-sm">
                                <a className="text-blue-600 hover:underline" href={link.url} target="_blank" rel="noreferrer">
                                  {link.title || link.url}
                                </a>
                                {link.channel && (
                                  <span className="text-xs text-gray-500"> — {link.channel}</span>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
