"use client"

import { useState } from 'react'
import { 
  FileText, 
  Plus, 
  Sparkles, 
  Download, 
  Share2, 
  Eye, 
  Edit, 
  Trash2,
  BarChart3,
  TrendingUp,
  Globe,
  Shield,
  Users,
  Target,
  Calendar,
  CheckCircle
} from 'lucide-react'

interface Report {
  id: string
  title: string
  framework: string
  status: 'draft' | 'in_review' | 'published'
  createdAt: string
  lastModified: string
  aiGenerated: boolean
  complianceScore: number
  sections: number
  wordCount: number
}

const frameworks = [
  { id: 'csrd', name: 'CSRD/ESRS', region: 'EU', compliance: 'High' },
  { id: 'issb', name: 'ISSB Standards', region: 'Global', compliance: 'High' },
  { id: 'gri', name: 'GRI Standards', region: 'Global', compliance: 'Medium' },
  { id: 'sasb', name: 'SASB Standards', region: 'US', compliance: 'Medium' },
  { id: 'nse', name: 'NSE Kenya', region: 'Kenya', compliance: 'High' }
]

export default function ReportsPage() {
  const [selectedFramework, setSelectedFramework] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [reports] = useState<Report[]>([
    {
      id: '1',
      title: 'Q4 2024 Sustainability Report',
      framework: 'CSRD/ESRS',
      status: 'published',
      createdAt: '2024-12-15',
      lastModified: '2024-12-20',
      aiGenerated: true,
      complianceScore: 94,
      sections: 12,
      wordCount: 8500
    },
    {
      id: '2',
      title: 'Annual ESG Performance Review',
      framework: 'ISSB Standards',
      status: 'in_review',
      createdAt: '2024-11-30',
      lastModified: '2024-12-18',
      aiGenerated: true,
      complianceScore: 87,
      sections: 15,
      wordCount: 12000
    },
    {
      id: '3',
      title: 'Climate Risk Assessment',
      framework: 'GRI Standards',
      status: 'draft',
      createdAt: '2024-12-10',
      lastModified: '2024-12-15',
      aiGenerated: false,
      complianceScore: 72,
      sections: 8,
      wordCount: 6000
    }
  ])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <h1 className="ml-4 text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                ESG Report Generation
              </h1>
            </div>
            <button 
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Create Report</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Framework Selection */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">ESG Framework Selection</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {frameworks.map((framework) => (
              <div
                key={framework.id}
                onClick={() => setSelectedFramework(framework.id)}
                className={`p-6 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                  selectedFramework === framework.id
                    ? 'border-blue-500 bg-blue-50 shadow-lg'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900">{framework.name}</h3>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    framework.compliance === 'High' ? 'bg-green-100 text-green-800' :
                    framework.compliance === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {framework.compliance}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">Region: {framework.region}</p>
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-blue-600" />
                  <span className="text-xs text-gray-500">Compliance Ready</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI-Powered Features */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-xl p-8 mb-8 text-white">
          <div className="flex items-center mb-6">
            <Sparkles className="w-8 h-8 mr-3" />
            <h2 className="text-2xl font-bold">AI-Powered Report Generation</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8" />
              </div>
              <h3 className="font-semibold mb-2">Smart Content</h3>
              <p className="text-blue-100 text-sm">AI-generated narratives based on your ESG data</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="font-semibold mb-2">Compliance Check</h3>
              <p className="text-blue-100 text-sm">Automatic framework requirement validation</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-8 h-8" />
              </div>
              <h3 className="font-semibold mb-2">Visual Insights</h3>
              <p className="text-blue-100 text-sm">Professional charts and data visualizations</p>
            </div>
          </div>
        </div>

        {/* Reports List */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50">
          <div className="px-8 py-6 border-b border-gray-200/50">
            <h2 className="text-2xl font-bold text-gray-900">Your Reports</h2>
          </div>
          <div className="p-8">
            <div className="space-y-4">
              {reports.map((report) => (
                <div 
                  key={report.id}
                  className="bg-gray-50/50 rounded-xl p-6 hover:bg-gray-100/50 transition-colors duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-3">
                        <h3 className="text-lg font-semibold text-gray-900">{report.title}</h3>
                        <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                          report.status === 'published' ? 'bg-green-100 text-green-800' :
                          report.status === 'in_review' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                        </span>
                        {report.aiGenerated && (
                          <span className="px-3 py-1 text-sm font-medium bg-purple-100 text-purple-800 rounded-full flex items-center">
                            <Sparkles className="w-4 h-4 mr-1" />
                            AI Generated
                          </span>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                        <div className="flex items-center">
                          <Shield className="w-4 h-4 mr-2 text-blue-600" />
                          <span>Framework: {report.framework}</span>
                        </div>
                        <div className="flex items-center">
                          <Target className="w-4 h-4 mr-2 text-green-600" />
                          <span>Compliance: {report.complianceScore}%</span>
                        </div>
                        <div className="flex items-center">
                          <FileText className="w-4 h-4 mr-2 text-purple-600" />
                          <span>{report.sections} sections</span>
                        </div>
                        <div className="flex items-center">
                          <TrendingUp className="w-4 h-4 mr-2 text-orange-600" />
                          <span>{report.wordCount.toLocaleString()} words</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4 mt-3 text-xs text-gray-500">
                        <span>Created: {new Date(report.createdAt).toLocaleDateString()}</span>
                        <span>Modified: {new Date(report.lastModified).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Eye className="w-5 h-5" />
                      </button>
                      <button className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                        <Edit className="w-5 h-5" />
                      </button>
                      <button className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
                        <Download className="w-5 h-5" />
                      </button>
                      <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                        <Share2 className="w-5 h-5" />
                      </button>
                      <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Create Report Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full mx-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Create New ESG Report</h2>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Report Title
                </label>
                <input 
                  type="text" 
                  placeholder="e.g., Q4 2024 Sustainability Report"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ESG Framework
                </label>
                <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option value="">Select a framework</option>
                  {frameworks.map((fw) => (
                    <option key={fw.id} value={fw.id}>{fw.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center space-x-4">
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  <span className="text-sm text-gray-700">Enable AI content generation</span>
                </label>
              </div>
              
              <div className="flex space-x-4 pt-4">
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 font-semibold">
                  Create Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
