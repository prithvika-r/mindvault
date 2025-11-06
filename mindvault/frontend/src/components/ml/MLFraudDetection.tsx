import { useState } from 'react'
import { analyzeCertificate, compareCertificates, type CertificateAnalysis, type CertificateComparison } from '../../services/mlApi'

interface Certificate {
  filename: string
  student: string
}

interface MLFraudDetectionProps {
  certificates: Certificate[]
  onAnalysisComplete?: (result: CertificateAnalysis) => void
  onComparisonComplete?: (result: CertificateComparison) => void
}

export default function MLFraudDetection({ certificates, onAnalysisComplete, onComparisonComplete }: MLFraudDetectionProps) {
  const [analyzing, setAnalyzing] = useState(false)
  const [comparing, setComparing] = useState(false)
  const [selectedCertificates, setSelectedCertificates] = useState<string[]>([])
  const [analysisResult, setAnalysisResult] = useState<CertificateAnalysis | null>(null)
  const [comparisonResult, setComparisonResult] = useState<CertificateComparison | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleAnalyzeCertificate = async (filename: string, student: string) => {
    setAnalyzing(true)
    setError(null)
    
    try {
      const result = await analyzeCertificate(filename, student)
      setAnalysisResult(result.analysis)
      onAnalysisComplete?.(result.analysis)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Analysis failed')
    } finally {
      setAnalyzing(false)
    }
  }

  const handleCompareCertificates = async () => {
    if (selectedCertificates.length < 2) {
      setError('Please select at least 2 certificates to compare')
      return
    }

    setComparing(true)
    setError(null)

    try {
      const certsToCompare = selectedCertificates.map(certId => {
        const [student, filename] = certId.split('/')
        return { filename, student }
      })

      const result = await compareCertificates(certsToCompare)
      setComparisonResult(result.comparison)
      onComparisonComplete?.(result.comparison)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Comparison failed')
    } finally {
      setComparing(false)
    }
  }

  const toggleCertificateSelection = (certId: string) => {
    setSelectedCertificates(prev => 
      prev.includes(certId) 
        ? prev.filter(id => id !== certId)
        : [...prev, certId]
    )
  }

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Low': return 'text-green-600 bg-green-50'
      case 'Medium': return 'text-yellow-600 bg-yellow-50'
      case 'High': return 'text-red-600 bg-red-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const getRiskLevelIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Low':
        return <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
      case 'Medium':
        return <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
      case 'High':
        return <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {/* Certificate Selection */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">ML Fraud Detection</h3>
        
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Select Certificates to Analyze</h4>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {certificates.map((cert) => {
                const certId = `${cert.student}/${cert.filename}`
                const isSelected = selectedCertificates.includes(certId)
                
                return (
                  <div key={certId} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleCertificateSelection(certId)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <div>
                        <div className="font-medium text-gray-900">{cert.filename}</div>
                        <div className="text-sm text-gray-600">{cert.student}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleAnalyzeCertificate(cert.filename, cert.student)}
                      disabled={analyzing}
                      className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                      {analyzing ? 'Analyzing...' : 'Analyze'}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Compare Button */}
          <div className="flex items-center gap-4">
            <button
              onClick={handleCompareCertificates}
              disabled={comparing || selectedCertificates.length < 2}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              {comparing ? 'Comparing...' : `Compare Selected (${selectedCertificates.length})`}
            </button>
            <button
              onClick={() => setSelectedCertificates([])}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Clear Selection
            </button>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span className="text-red-800">{error}</span>
          </div>
        </div>
      )}

      {/* Analysis Result */}
      {analysisResult && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold text-gray-900">Analysis Result</h4>
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${getRiskLevelColor(analysisResult.risk_level)}`}>
              {getRiskLevelIcon(analysisResult.risk_level)}
              <span className="font-medium">{analysisResult.risk_level} Risk</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h5 className="text-sm font-medium text-gray-700 mb-3">Fraud Probability</h5>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Probability Score:</span>
                  <span className="font-semibold">{(analysisResult.fraud_probability * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      analysisResult.fraud_probability < 0.3 ? 'bg-green-500' :
                      analysisResult.fraud_probability < 0.7 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${analysisResult.fraud_probability * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div>
              <h5 className="text-sm font-medium text-gray-700 mb-3">Recommendation</h5>
              <p className="text-sm text-gray-600">{analysisResult.recommendation}</p>
            </div>
          </div>

          {/* Feature Details */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h5 className="text-sm font-medium text-gray-700 mb-3">Feature Analysis</h5>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-semibold text-gray-900">
                  {analysisResult.features.avg_font_size.toFixed(1)}
                </div>
                <div className="text-xs text-gray-600">Avg Font Size</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-semibold text-gray-900">
                  {analysisResult.features.font_size_variance.toFixed(2)}
                </div>
                <div className="text-xs text-gray-600">Font Variance</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-semibold text-gray-900">
                  {analysisResult.features.text_alignment_score.toFixed(2)}
                </div>
                <div className="text-xs text-gray-600">Text Alignment</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-semibold text-gray-900">
                  {analysisResult.features.suspicious_patterns}
                </div>
                <div className="text-xs text-gray-600">Suspicious Patterns</div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className={`flex items-center gap-2 p-2 rounded-lg ${
                analysisResult.features.has_multiple_font_sizes ? 'bg-yellow-50' : 'bg-green-50'
              }`}>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-sm font-medium">
                  Multiple Fonts: {analysisResult.features.has_multiple_font_sizes ? 'Yes' : 'No'}
                </span>
              </div>
              <div className={`flex items-center gap-2 p-2 rounded-lg ${
                analysisResult.features.has_watermark ? 'bg-yellow-50' : 'bg-green-50'
              }`}>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-sm font-medium">
                  Watermark: {analysisResult.features.has_watermark ? 'Yes' : 'No'}
                </span>
              </div>
              <div className={`flex items-center gap-2 p-2 rounded-lg ${
                analysisResult.features.has_qr_code ? 'bg-green-50' : 'bg-yellow-50'
              }`}>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-sm font-medium">
                  QR Code: {analysisResult.features.has_qr_code ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comparison Result */}
      {comparisonResult && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold text-gray-900">Certificate Comparison</h4>
            <div className={`px-3 py-1 rounded-full ${
              comparisonResult.consistency_score > 0.8 ? 'bg-green-100 text-green-800' :
              comparisonResult.consistency_score > 0.6 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
            }`}>
              <span className="font-medium">
                {comparisonResult.consistency_score > 0.8 ? 'High Consistency' :
                 comparisonResult.consistency_score > 0.6 ? 'Medium Consistency' : 'Low Consistency'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h5 className="text-sm font-medium text-gray-700 mb-3">Consistency Metrics</h5>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Overall Consistency:</span>
                  <span className="font-semibold">{(comparisonResult.consistency_score * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      comparisonResult.consistency_score > 0.8 ? 'bg-green-500' :
                      comparisonResult.consistency_score > 0.6 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${comparisonResult.consistency_score * 100}%` }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Font Variance:</span>
                  <span className="font-semibold">{comparisonResult.font_variance.toFixed(3)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Alignment Variance:</span>
                  <span className="font-semibold">{comparisonResult.alignment_variance.toFixed(3)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Density Variance:</span>
                  <span className="font-semibold">{comparisonResult.density_variance.toFixed(3)}</span>
                </div>
              </div>
            </div>

            <div>
              <h5 className="text-sm font-medium text-gray-700 mb-3">Analysis Summary</h5>
              <p className="text-sm text-gray-600 mb-4">{comparisonResult.recommendation}</p>
              
              {comparisonResult.outlier_certificates.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <span className="font-medium text-yellow-800">Outliers Detected</span>
                  </div>
                  <p className="text-sm text-yellow-700">
                    Certificate {comparisonResult.outlier_certificates.map(i => i + 1).join(', ')} show anomalies
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
