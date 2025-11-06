import { useEffect, useRef } from 'react'

interface PerformanceData {
  date: string
  certificates: number
  skills: number
  score: number
}

interface PerformanceGraphProps {
  data: PerformanceData[]
  title: string
  type: 'student' | 'mentor'
  height?: number
}

export default function PerformanceGraph({ data, title, type, height = 300 }: PerformanceGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const chartRef = useRef<any>(null)

  useEffect(() => {
    if (!canvasRef.current || !data.length) return

    // Simple canvas-based chart implementation (without external dependencies)
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear previous chart
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Set canvas size
    canvas.width = canvas.offsetWidth
    canvas.height = height

    const padding = 40
    const chartWidth = canvas.width - padding * 2
    const chartHeight = canvas.height - padding * 2

    // Find min and max values
    const maxCertificates = Math.max(...data.map(d => d.certificates), 1)
    const maxSkills = Math.max(...data.map(d => d.skills), 1)
    const maxScore = Math.max(...data.map(d => d.score), 1)

    // Draw axes
    ctx.strokeStyle = '#e5e7eb'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(padding, padding)
    ctx.lineTo(padding, canvas.height - padding)
    ctx.lineTo(canvas.width - padding, canvas.height - padding)
    ctx.stroke()

    // Draw grid lines
    ctx.strokeStyle = '#f3f4f6'
    for (let i = 0; i <= 5; i++) {
      const y = padding + (chartHeight / 5) * i
      ctx.beginPath()
      ctx.moveTo(padding, y)
      ctx.lineTo(canvas.width - padding, y)
      ctx.stroke()
    }

    // Draw data
    const xStep = chartWidth / (data.length - 1 || 1)

    // Draw certificates line
    ctx.strokeStyle = '#3b82f6'
    ctx.lineWidth = 2
    ctx.beginPath()
    data.forEach((point, index) => {
      const x = padding + xStep * index
      const y = canvas.height - padding - (point.certificates / maxCertificates) * chartHeight
      if (index === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    })
    ctx.stroke()

    // Draw certificates points
    ctx.fillStyle = '#3b82f6'
    data.forEach((point, index) => {
      const x = padding + xStep * index
      const y = canvas.height - padding - (point.certificates / maxCertificates) * chartHeight
      ctx.beginPath()
      ctx.arc(x, y, 4, 0, Math.PI * 2)
      ctx.fill()
    })

    // Draw skills line
    ctx.strokeStyle = '#10b981'
    ctx.lineWidth = 2
    ctx.beginPath()
    data.forEach((point, index) => {
      const x = padding + xStep * index
      const y = canvas.height - padding - (point.skills / maxSkills) * chartHeight
      if (index === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    })
    ctx.stroke()

    // Draw skills points
    ctx.fillStyle = '#10b981'
    data.forEach((point, index) => {
      const x = padding + xStep * index
      const y = canvas.height - padding - (point.skills / maxSkills) * chartHeight
      ctx.beginPath()
      ctx.arc(x, y, 4, 0, Math.PI * 2)
      ctx.fill()
    })

    // Draw score line
    ctx.strokeStyle = '#f59e0b'
    ctx.lineWidth = 2
    ctx.beginPath()
    data.forEach((point, index) => {
      const x = padding + xStep * index
      const y = canvas.height - padding - (point.score / maxScore) * chartHeight
      if (index === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    })
    ctx.stroke()

    // Draw score points
    ctx.fillStyle = '#f59e0b'
    data.forEach((point, index) => {
      const x = padding + xStep * index
      const y = canvas.height - padding - (point.score / maxScore) * chartHeight
      ctx.beginPath()
      ctx.arc(x, y, 4, 0, Math.PI * 2)
      ctx.fill()
    })

    // Draw labels
    ctx.fillStyle = '#6b7280'
    ctx.font = '12px sans-serif'
    ctx.textAlign = 'center'

    // X-axis labels (dates)
    data.forEach((point, index) => {
      const x = padding + xStep * index
      const date = new Date(point.date)
      const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      ctx.fillText(label, x, canvas.height - padding + 20)
    })

    // Y-axis labels
    ctx.textAlign = 'right'
    for (let i = 0; i <= 5; i++) {
      const y = padding + (chartHeight / 5) * i
      const value = Math.round(maxScore * (1 - i / 5))
      ctx.fillText(value.toString(), padding - 10, y + 4)
    }

  }, [data, height])

  if (!data.length) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
        <div className="flex items-center justify-center h-64 text-gray-500">
          <div className="text-center">
            <svg className="w-12 h-12 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <p>No performance data available</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span className="text-gray-600">Certificates</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-gray-600">Skills</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
            <span className="text-gray-600">Score</span>
          </div>
        </div>
      </div>
      <div className="relative">
        <canvas 
          ref={canvasRef} 
          className="w-full border border-gray-100 rounded"
          style={{ height: `${height}px` }}
        />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <div className="text-blue-600 font-semibold">
            {data[data.length - 1]?.certificates || 0}
          </div>
          <div className="text-gray-600">Total Certificates</div>
        </div>
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="text-green-600 font-semibold">
            {data[data.length - 1]?.skills || 0}
          </div>
          <div className="text-gray-600">Skills Mastered</div>
        </div>
        <div className="text-center p-3 bg-amber-50 rounded-lg">
          <div className="text-amber-600 font-semibold">
            {data[data.length - 1]?.score || 0}%
          </div>
          <div className="text-gray-600">Performance Score</div>
        </div>
      </div>
    </div>
  )
}

interface PerformanceStatsProps {
  data: PerformanceData[]
  type: 'student' | 'mentor'
}

export function PerformanceStats({ data, type }: PerformanceStatsProps) {
  if (!data.length) return null

  const latest = data[data.length - 1]
  const previous = data[data.length - 2] || latest
  
  const calculateGrowth = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0
    return Math.round(((current - previous) / previous) * 100)
  }

  const certificateGrowth = calculateGrowth(latest.certificates, previous.certificates)
  const skillsGrowth = calculateGrowth(latest.skills, previous.skills)
  const scoreGrowth = calculateGrowth(latest.score, previous.score)

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-medium text-gray-600">Certificates</h4>
          <span className={`text-sm font-semibold ${
            certificateGrowth >= 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {certificateGrowth >= 0 ? '+' : ''}{certificateGrowth}%
          </span>
        </div>
        <div className="text-2xl font-bold text-gray-900">{latest.certificates}</div>
        <div className="text-xs text-gray-500 mt-1">
          {certificateGrowth >= 0 ? '↑' : '↓'} from last period
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-medium text-gray-600">Skills</h4>
          <span className={`text-sm font-semibold ${
            skillsGrowth >= 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {skillsGrowth >= 0 ? '+' : ''}{skillsGrowth}%
          </span>
        </div>
        <div className="text-2xl font-bold text-gray-900">{latest.skills}</div>
        <div className="text-xs text-gray-500 mt-1">
          {skillsGrowth >= 0 ? '↑' : '↓'} from last period
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-medium text-gray-600">Performance Score</h4>
          <span className={`text-sm font-semibold ${
            scoreGrowth >= 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {scoreGrowth >= 0 ? '+' : ''}{scoreGrowth}%
          </span>
        </div>
        <div className="text-2xl font-bold text-gray-900">{latest.score}%</div>
        <div className="text-xs text-gray-500 mt-1">
          {scoreGrowth >= 0 ? '↑' : '↓'} from last period
        </div>
      </div>
    </div>
  )
}
