import axios from 'axios'

const API_BASE_URL = 'http://localhost:5000'

export interface CertificateAnalysis {
  fraud_probability: number
  risk_level: 'Low' | 'Medium' | 'High'
  recommendation: string
  features: {
    avg_font_size: number
    font_size_variance: number
    has_multiple_font_sizes: boolean
    has_watermark: boolean
    has_qr_code: boolean
    text_alignment_score: number
    certificate_keywords_present: boolean
    suspicious_patterns: number
  }
}

export interface CertificateComparison {
  consistency_score: number
  font_variance: number
  alignment_variance: number
  density_variance: number
  outlier_certificates: number[]
  recommendation: string
}

export interface AnalysisHistory {
  filename: string
  student: string
  fraud_probability: number
  risk_level: string
  recommendation: string
  analyzed_at: string
}

export interface StudentRiskSummary {
  student: string
  avg_risk: number
  max_risk: number
  total_analyzed: number
  high_risk_count: number
  medium_risk_count: number
  low_risk_count: number
}

// ML Fraud Detection API functions
export const analyzeCertificate = async (filename: string, student: string): Promise<{
  success: boolean
  analysis: CertificateAnalysis
  recommendation: string
  risk_level: string
}> => {
  try {
    const response = await axios.post(`${API_BASE_URL}/ml/analyze-certificate`, {
      filename,
      student
    }, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    return response.data
  } catch (error) {
    console.error('Error analyzing certificate:', error)
    throw error
  }
}

export const compareCertificates = async (certificates: Array<{filename: string, student: string}>): Promise<{
  success: boolean
  comparison: CertificateComparison
  recommendation: string
}> => {
  try {
    const response = await axios.post(`${API_BASE_URL}/ml/compare-certificates`, {
      certificates
    }, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    return response.data
  } catch (error) {
    console.error('Error comparing certificates:', error)
    throw error
  }
}

export const getAnalysisHistory = async (student?: string): Promise<{
  success: boolean
  history: AnalysisHistory[]
}> => {
  try {
    const params = student ? { student } : {}
    const response = await axios.get(`${API_BASE_URL}/ml/analysis-history`, {
      params,
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    return response.data
  } catch (error) {
    console.error('Error getting analysis history:', error)
    throw error
  }
}

export const getStudentRiskSummary = async (): Promise<{
  success: boolean
  summary: StudentRiskSummary[]
}> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/ml/student-risk-summary`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    return response.data
  } catch (error) {
    console.error('Error getting risk summary:', error)
    throw error
  }
}

// Enhanced mentor approve with ML analysis
export const mentorApproveWithML = async (filename: string, student: string, skipMLAnalysis: boolean = false): Promise<{
  status: string
  ml_analysis?: {
    warning: string
    risk_level: string
    probability: number
    recommendation: string
  }
}> => {
  try {
    const response = await axios.post(`${API_BASE_URL}/mentor/approve`, {
      filename,
      student,
      skip_ml_analysis: skipMLAnalysis
    }, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    return response.data
  } catch (error) {
    console.error('Error approving certificate:', error)
    throw error
  }
}
