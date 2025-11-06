import axios from 'axios'

const base = import.meta.env.VITE_API_BASE_URL || '/api'
export const api = axios.create({
  baseURL: base,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const t = localStorage.getItem('token')
  if (t) {
    config.headers = config.headers || {}
    config.headers['Authorization'] = `Bearer ${t}`
  }
  return config
})

export const getCertificates = (studentId: string) =>
  api.get(`/certificates`, { params: { student: studentId } })

export const getSkills = (studentId: string) =>
  api.get(`/skills/${studentId}`)

export const getGoal = (studentId: string) =>
  api.get(`/goal/${studentId}`)

export const setGoal = (studentId: string, body: { goal: string; confidence?: number; suggested_goals?: string[] }) =>
  api.post(`/goal/${studentId}`, body)

export const getRoadmap = (studentId: string, params?: { refresh?: boolean; start_date?: string }) =>
  api.get(`/roadmap/${studentId}`, { params })

export const getSkillsAnalytics = (studentId?: string) =>
  api.get('/analytics/skills', { params: { student_id: studentId } })

export const getAchievementsAnalytics = (studentId?: string) =>
  api.get('/analytics/achievements', { params: { student_id: studentId } })

export const getPortfolio = (studentId: string) =>
  api.get(`/portfolio/${studentId}`)

export const uploadCertificate = (file: File, studentId: string) => {
  const form = new FormData()
  form.append('file', file)
  form.append('student_id', studentId)
  return api.post('/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } })
}

export const getEvents = (params?: { type?: string; start_date?: string; end_date?: string }) =>
  api.get('/events', { params })

export const generateEvents = (params?: { event_types?: string[]; frequency?: string }) =>
  api.post('/events/generate', params)

export const getReminders = () =>
  api.get('/reminders')

export const createReminder = (data: { event_id: number; reminder_date: string; reminder_time?: string; message?: string }) =>
  api.post('/reminders', data)

export const deleteReminder = (reminderId: number) =>
  api.delete(`/reminders/${reminderId}`)

export const getPerformanceAnalytics = (params?: { student_id?: string; period?: string }) =>
  api.get('/analytics/performance', { params })

export const getStudentsPerformance = (params?: { period?: string }) =>
  api.get('/analytics/performance/students', { params })

export const shareLinkedIn = (text: string, link?: string) =>
  api.post('/share/linkedin', { text, link })

// Mentor review
export const getMentorPending = (studentId?: string) =>
  api.get('/mentor/review', { params: studentId ? { student: studentId } : {} })

export const mentorApprove = (filename: string, student: string) =>
  api.post('/mentor/approve', { filename, student })

export const mentorReject = (filename: string, student: string, reason?: string) =>
  api.post('/mentor/reject', { filename, student, reason })
