import React, { useState, useRef, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  CloudArrowUpIcon,
  DocumentIcon,
  ExclamationTriangleIcon,
  SparklesIcon,
  ShieldCheckIcon,
  EyeIcon
} from '@heroicons/react/24/outline'
import { 
  CheckCircleIcon as CheckCircleIconSolid,
  ShieldCheckIcon as ShieldCheckIconSolid
} from '@heroicons/react/24/solid'

interface ValidationStep {
  id: string
  name: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  description: string
  icon: React.ComponentType<{ className?: string }>
}

interface ValidationResult {
  is_valid_certificate: boolean
  overall_confidence: number
  status: string
  criteria_summary: Record<string, {
    passed: boolean
    score: number
    weight: string
    description: string
  }>
  recommendations: string[]
  warnings: string[]
}

interface CertificateUploadProps {
  onUploadSuccess?: (result: ValidationResult) => void
  onUploadError?: (error: string) => void
}

export default function ModernCertificateUpload({ onUploadSuccess, onUploadError }: CertificateUploadProps) {
  const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'validating' | 'success' | 'error'>('idle')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null)
  const [validationSteps, setValidationSteps] = useState<ValidationStep[]>([
    {
      id: 'content',
      name: 'Content Analysis',
      status: 'pending',
      description: 'AI analyzes if document is a certificate',
      icon: DocumentIcon
    },
    {
      id: 'traditional',
      name: 'Traditional Verification',
      status: 'pending',
      description: 'QR codes, OCR quality, duplicates',
      icon: ShieldCheckIcon
    },
    {
      id: 'fraud',
      name: 'Fraud Detection',
      status: 'pending',
      description: 'ML-powered anomaly detection',
      icon: EyeIcon
    },
    {
      id: 'analysis',
      name: 'Content Extraction',
      status: 'pending',
      description: 'Extract skills, summary, and goals',
      icon: SparklesIcon
    }
  ])
  const [dragActive, setDragActive] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const allowedTypes = useMemo(() => ['.pdf', '.jpg', '.jpeg', '.png', '.bmp', '.tiff', '.docx'], [])
  const maxFileSize = useMemo(() => 10 * 1024 * 1024, []) // 10MB

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleFileSelect = useCallback((file: File) => {
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase()
    
    if (!allowedTypes.includes(fileExtension)) {
      onUploadError?.(`Unsupported file type: ${fileExtension}`)
      return
    }

    if (file.size > maxFileSize) {
      onUploadError?.('File size too large. Maximum size is 10MB.')
      return
    }

    setSelectedFile(file)
    setValidationResult(null)
    setUploadState('idle')
  }, [allowedTypes, maxFileSize, onUploadError])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0])
    }
  }, [handleFileSelect])

  const simulateValidation = async () => {
    setUploadState('validating')
    setUploadProgress(0)

    // Simulate validation steps
    for (let i = 0; i < validationSteps.length; i++) {
      setValidationSteps(prev => prev.map((step, index) => 
        index === i ? { ...step, status: 'processing' } : step
      ))
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setValidationSteps(prev => prev.map((step, index) => 
        index === i ? { ...step, status: 'completed' } : step
      ))
      
      setUploadProgress((i + 1) / validationSteps.length * 100)
    }

    // Simulate validation result
    const mockResult: ValidationResult = {
      is_valid_certificate: true,
      overall_confidence: 0.92,
      status: 'VALID_HIGH_CONFIDENCE',
      criteria_summary: {
        certificate_content_validation: { passed: true, score: 0.95, weight: '30%', description: 'ML model confirms document is a certificate' },
        traditional_verification: { passed: true, score: 0.88, weight: '25%', description: 'QR codes, OCR quality, duplicates' },
        fraud_detection: { passed: true, score: 0.93, weight: '25%', description: 'ML-powered anomaly detection' },
        content_analysis: { passed: true, score: 0.85, weight: '20%', description: 'Extract skills, summary, and goals' }
      },
      recommendations: [],
      warnings: []
    }

    setValidationResult(mockResult)
    setUploadState('success')
    onUploadSuccess?.(mockResult)
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      onUploadError?.('Please select a file to upload')
      return
    }

    setUploadState('uploading')
    
    // Simulate upload progress
    for (let i = 0; i <= 100; i += 10) {
      setUploadProgress(i)
      await new Promise(resolve => setTimeout(resolve, 100))
    }

    // Start validation
    await simulateValidation()
  }

  const resetUpload = () => {
    setSelectedFile(null)
    setValidationResult(null)
    setUploadState('idle')
    setUploadProgress(0)
    setValidationSteps(prev => prev.map(step => ({ ...step, status: 'pending' })))
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600'
    if (confidence >= 0.6) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getConfidenceBg = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-green-50 border-green-200'
    if (confidence >= 0.6) return 'bg-yellow-50 border-yellow-200'
    return 'bg-red-50 border-red-200'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            AI-Powered Certificate Validation
          </h1>
          <p className="text-gray-600 text-lg">
            Upload your certificate and let our AI verify its authenticity in real-time
          </p>
        </motion.div>

        {/* Upload Area */}
        <AnimatePresence mode="wait">
          {uploadState === 'idle' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 p-8"
            >
              <div
                className={`relative border-3 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${
                  dragActive 
                    ? 'border-blue-400 bg-blue-50 scale-105' 
                    : 'border-gray-300 hover:border-gray-400 bg-white'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={(e) => e.target.files && e.target.files[0] && handleFileSelect(e.target.files[0])}
                  accept={allowedTypes.join(',')}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                
                <motion.div
                  animate={{ scale: dragActive ? 1.1 : 1 }}
                  className="space-y-6"
                >
                  <div className="mx-auto w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                    <CloudArrowUpIcon className="w-10 h-10 text-white" />
                  </div>
                  
                  <div>
                    <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                      {selectedFile ? selectedFile.name : 'Drop your certificate here'}
                    </h3>
                    <p className="text-gray-600">
                      {selectedFile ? 'File selected and ready to upload' : 'or click to browse your files'}
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                      Supported formats: {allowedTypes.join(', ')} • Max size: 10MB
                    </p>
                  </div>
                </motion.div>
              </div>

              {selectedFile && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <DocumentIcon className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{selectedFile.name}</p>
                      <p className="text-sm text-gray-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <button
                      onClick={resetUpload}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      Clear
                    </button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleUpload}
                      className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-purple-600 transition-all duration-200 shadow-lg"
                    >
                      Upload & Validate
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {uploadState === 'uploading' && (
            <motion.div
              key="uploading"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 p-8"
            >
              <div className="text-center">
                <div className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mb-6">
                  <CloudArrowUpIcon className="w-8 h-8 text-white animate-pulse" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">Uploading Certificate</h3>
                <div className="w-full max-w-md mx-auto">
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${uploadProgress}%` }}
                      className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                    />
                  </div>
                  <p className="text-sm text-gray-600 mt-2">{uploadProgress}% Complete</p>
                </div>
              </div>
            </motion.div>
          )}

          {uploadState === 'validating' && (
            <motion.div
              key="validating"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 p-8"
            >
              <div className="text-center mb-8">
                <div className="mx-auto w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-6">
                  <SparklesIcon className="w-8 h-8 text-white animate-spin" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-2">AI Validation in Progress</h3>
                <p className="text-gray-600">Our AI is analyzing your certificate using multiple validation layers</p>
              </div>

              <div className="space-y-4">
                {validationSteps.map((step, index) => (
                  <motion.div
                    key={step.id}
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-4 p-4 rounded-xl bg-gray-50"
                  >
                    <div className={`p-2 rounded-lg ${
                      step.status === 'completed' ? 'bg-green-100' :
                      step.status === 'processing' ? 'bg-blue-100' :
                      step.status === 'failed' ? 'bg-red-100' : 'bg-gray-200'
                    }`}>
                      <step.icon className={`w-5 h-5 ${
                        step.status === 'completed' ? 'text-green-600' :
                        step.status === 'processing' ? 'text-blue-600' :
                        step.status === 'failed' ? 'text-red-600' : 'text-gray-400'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900">{step.name}</span>
                        {step.status === 'processing' && (
                          <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                        )}
                        {step.status === 'completed' && (
                          <CheckCircleIconSolid className="w-5 h-5 text-green-600" />
                        )}
                        {step.status === 'failed' && (
                          <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{step.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="mt-6">
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress}%` }}
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                  />
                </div>
                <p className="text-center text-sm text-gray-600 mt-2">Overall Progress: {uploadProgress.toFixed(0)}%</p>
              </div>
            </motion.div>
          )}

          {uploadState === 'success' && validationResult && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 p-8"
            >
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="mx-auto w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mb-6"
                >
                  <CheckCircleIconSolid className="w-10 h-10 text-white" />
                </motion.div>
                <h3 className="text-3xl font-bold text-gray-900 mb-2">Certificate Validated! 🎉</h3>
                <p className="text-gray-600">Your certificate has been successfully verified by our AI</p>
              </div>

              {/* Validation Score */}
              <div className={`p-6 rounded-2xl border-2 ${getConfidenceBg(validationResult.overall_confidence)} mb-8`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900">Validation Score</h4>
                    <p className={`text-3xl font-bold ${getConfidenceColor(validationResult.overall_confidence)}`}>
                      {(validationResult.overall_confidence * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div className={`p-4 rounded-xl ${
                    validationResult.overall_confidence >= 0.8 ? 'bg-green-100' :
                    validationResult.overall_confidence >= 0.6 ? 'bg-yellow-100' : 'bg-red-100'
                  }`}>
                    <ShieldCheckIconSolid className={`w-8 h-8 ${
                      validationResult.overall_confidence >= 0.8 ? 'text-green-600' :
                      validationResult.overall_confidence >= 0.6 ? 'text-yellow-600' : 'text-red-600'
                    }`} />
                  </div>
                </div>
              </div>

              {/* Criteria Breakdown */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Validation Criteria</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(validationResult.criteria_summary).map(([key, criteria]) => (
                    <div key={key} className="p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-900">{criteria.description}</span>
                        <span className="text-sm text-gray-500">{criteria.weight}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              criteria.passed ? 'bg-green-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${criteria.score * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-700">
                          {(criteria.score * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-center gap-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={resetUpload}
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all duration-200"
                >
                  Upload Another
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-semibold hover:from-green-600 hover:to-emerald-600 transition-all duration-200 shadow-lg"
                >
                  View Certificate
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
