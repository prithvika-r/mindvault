import { useEffect, useState } from 'react'
import { getCertificates, uploadCertificate } from '../services/api'
import Badge from '../components/ui/Badge'

const DEFAULT_STUDENT = 'student123'

export default function Certificates() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [dragOver, setDragOver] = useState<boolean>(false)
  const [error, setError] = useState<string>('')

  const refresh = () => getCertificates(DEFAULT_STUDENT).then(r => setData(r.data)).finally(() => setLoading(false))

  useEffect(() => { refresh() }, [])

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    if (!isAllowed(f)) { setError('Only PDF/PNG/JPG/JPEG/WebP allowed'); return }
    setLoading(true)
    await uploadCertificate(f, DEFAULT_STUDENT)
    await refresh()
  }

  const isAllowed = (f: File) => {
    const allowed = ['application/pdf','image/png','image/jpeg','image/webp']
    const extOk = /\.(pdf|png|jpe?g|webp)$/i.test(f.name)
    return extOk && allowed.includes(f.type || '')
  }

  const onDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); e.stopPropagation(); setDragOver(false)
    const f = e.dataTransfer.files?.[0]
    if (!f) return
    if (!isAllowed(f)) { setError('Only PDF/PNG/JPG/JPEG/WebP allowed'); return }
    setLoading(true)
    await uploadCertificate(f, DEFAULT_STUDENT)
    await refresh()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Certificates</h1>
            <p className="text-blue-100">Upload and manage your learning certificates</p>
          </div>
          <label className="inline-flex items-center px-4 py-2 bg-white text-blue-600 rounded-lg cursor-pointer hover:bg-blue-50 transition-colors font-medium">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            Upload Certificate
            <input type="file" accept="image/*,application/pdf" className="hidden" onChange={onUpload} />
          </label>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-red-800 text-sm">{error}</div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      )}

      {/* Drag-and-drop zone */}
      <div
        onDragOver={(e)=>{e.preventDefault(); setDragOver(true)}}
        onDragLeave={()=>setDragOver(false)}
        onDrop={onDrop}
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${
          dragOver 
            ? 'border-blue-500 bg-blue-50 scale-[1.02]' 
            : 'border-gray-300 bg-white hover:border-gray-400'
        }`}
      >
        <div className="flex flex-col items-center">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
            dragOver ? 'bg-blue-100' : 'bg-gray-100'
          }`}>
            <svg className={`w-8 h-8 ${dragOver ? 'text-blue-600' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          <div className="font-semibold text-gray-900 mb-2">
            {dragOver ? 'Drop your files here' : 'Drag & Drop to Upload'}
          </div>
          <div className="text-sm text-gray-600 mb-4">or click the button above to browse</div>
          <div className="text-xs text-gray-500">
            Accepted formats: PDF, PNG, JPG, JPEG, WebP (Max 10MB)
          </div>
        </div>
      </div>

      {/* Empty State */}
      {!loading && !data && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No certificates yet</h3>
          <p className="text-gray-600 mb-4">Start by uploading your first certificate to track your learning journey.</p>
          <label className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition-colors">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Upload First Certificate
            <input type="file" accept="image/*,application/pdf" className="hidden" onChange={onUpload} />
          </label>
        </div>
      )}

      {/* Certificates Grid */}
      {!loading && data && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Your Certificates ({data.certificates?.length || 0})
            </h2>
            <div className="flex items-center gap-2">
              <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                Filter
              </button>
              <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                Sort
              </button>
            </div>
          </div>
          
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.certificates?.map((c: any) => {
              const statusLabel = c.verified ? 'verified' : (c.reason || 'unverified')
              const statusColor = c.verified ? 'green' : (String(statusLabel).toLowerCase().includes('review') ? 'yellow' : 'red')
              return (
              <div key={c.id || c.filename} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-all duration-200">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1 leading-tight">
                      {c.title || c.file_path || c.filename}
                    </h3>
                    {c.issuing_organization && (
                      <p className="text-sm text-gray-600">{c.issuing_organization}</p>
                    )}
                  </div>
                  <Badge color={statusColor as any}>
                    {statusLabel}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  {c.issue_date && (
                    <div className="flex items-center text-sm text-gray-500">
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {c.issue_date}
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <div className="flex items-center gap-2">
                      {typeof c.authenticity_score !== 'undefined' && (
                        <Badge color="blue">Score {Math.round((c.authenticity_score ?? 0) * 100) / 100}</Badge>
                      )}
                      {c.event_date && <Badge color="gray">{c.event_date}</Badge>}
                    </div>
                    <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                      View
                    </button>
                  </div>
                </div>
              </div>
            )})}
          </div>
          
          {data.certificates?.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <svg className="w-12 h-12 mx-auto mb-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-sm">No certificates found</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
