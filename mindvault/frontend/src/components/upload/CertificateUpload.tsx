import React, { useState, useRef } from 'react'

interface CertificateValidationResult {
  is_certificate: boolean
  confidence: number
  document_type: string
  reasoning: string[]
}

interface CertificateUploadProps {
  student: string
  onUploadSuccess?: (result: any) => void
  onUploadError?: (error: string) => void
}

export default function CertificateUpload({ student, onUploadSuccess, onUploadError }: CertificateUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [validationResult, setValidationResult] = useState<CertificateValidationResult | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [skipValidation, setSkipValidation] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const allowedTypes = [
    '.pdf', '.jpg', '.jpeg', '.png', '.bmp', '.tiff', '.docx'
  ]

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0])
    }
  }

  const handleFileSelect = (file: File) => {
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase()
    
    if (!allowedTypes.includes(fileExtension)) {
      onUploadError?.(`Unsupported file type: ${fileExtension}. Allowed types: ${allowedTypes.join(', ')}`)
      return
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      onUploadError?.('File size too large. Maximum size is 10MB.')
      return
    }

    setSelectedFile(file)
    setValidationResult(null)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0])
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      onUploadError?.('Please select a file to upload')
      return
    }

    setUploading(true)
    setValidationResult(null)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('student', student)
      formData.append('skip_validation', skipValidation.toString())

      const response = await fetch('http://localhost:5000/upload', {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        if (data.error === 'not_a_certificate') {
          setValidationResult(data.validation)
          throw new Error(data.message || 'The uploaded document is not a valid certificate')
        }
        throw new Error(data.error || 'Upload failed')
      }

      // Show validation results if available
      if (data.certificate_validation) {
        setValidationResult(data.certificate_validation)
      }

      onUploadSuccess?.(data)
      setSelectedFile(null)
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

    } catch (error: any) {
      onUploadError?.(error.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const getValidationColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600 bg-green-50'
    if (confidence >= 0.6) return 'text-yellow-600 bg-yellow-50'
    return 'text-red-600 bg-red-50'
  }

  const getValidationIcon = (confidence: number) => {
    if (confidence >= 0.8) {
      return <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
    }
    if (confidence >= 0.6) {
      return <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
    }
    return <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
  }

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload Certificate</h3>
        
        <div
          className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragActive 
              ? 'border-blue-400 bg-blue-50' 
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            accept={allowedTypes.join(',')}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={uploading}
          />
          
          <div className="space-y-4">
            <div className="mx-auto w-12 h-12 text-gray-400">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            
            <div>
              <p className="text-lg font-medium text-gray-900">
                {selectedFile ? selectedFile.name : 'Drop certificate here or click to browse'}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Supported formats: {allowedTypes.join(', ')}
              </p>
              <p className="text-sm text-gray-500">
                Maximum file size: 10MB
              </p>
            </div>
          </div>
        </div>

        {/* Validation Option */}
        <div className="mt-4 flex items-center">
          <input
            type="checkbox"
            id="skip-validation"
            checked={skipValidation}
            onChange={(e) => setSkipValidation(e.target.checked)}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <label htmlFor="skip-validation" className="ml-2 text-sm text-gray-700">
            Skip AI validation (not recommended)
          </label>
        </div>

        {/* Upload Button */}
        <button
          onClick={handleUpload}
          disabled={!selectedFile || uploading}
          className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {uploading ? 'Uploading & Validating...' : 'Upload Certificate'}
        </button>
      </div>

      {/* Validation Results */}
      {validationResult && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold text-gray-900">AI Certificate Validation</h4>
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${getValidationColor(validationResult.confidence)}`}>
              {getValidationIcon(validationResult.confidence)}
              <span className="font-medium">
                {validationResult.confidence >= 0.8 ? 'Valid Certificate' :
                 validationResult.confidence >= 0.6 ? 'Likely Certificate' : 'Invalid Certificate'}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h5 className="text-sm font-medium text-gray-700 mb-2">Confidence Score</h5>
              <div className="flex items-center gap-3">
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all ${
                      validationResult.confidence >= 0.8 ? 'bg-green-500' :
                      validationResult.confidence >= 0.6 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${validationResult.confidence * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {(validationResult.confidence * 100).toFixed(1)}%
                </span>
              </div>
            </div>

            <div>
              <h5 className="text-sm font-medium text-gray-700 mb-2">Document Type</h5>
              <p className="text-sm text-gray-600 capitalize">{validationResult.document_type.replace('_', ' ')}</p>
            </div>

            {validationResult.reasoning && validationResult.reasoning.length > 0 && (
              <div>
                <h5 className="text-sm font-medium text-gray-700 mb-2">Analysis Details</h5>
                <ul className="space-y-1">
                  {validationResult.reasoning.map((reason, index) => (
                    <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                      <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      {reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {validationResult.confidence < 0.7 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-yellow-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-yellow-800">Low Confidence Detection</p>
                    <p className="text-sm text-yellow-700 mt-1">
                      The AI is not confident this is a certificate. Please verify the document contains certificate-related content before proceeding.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
