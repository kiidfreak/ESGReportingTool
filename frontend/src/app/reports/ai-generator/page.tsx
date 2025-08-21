"use client"

import { useState } from 'react'
import ProtectedRoute from '../../../components/ProtectedRoute'
import Navigation from '../../../components/Navigation'
import { 
  Sparkles, 
  FileText, 
  Download, 
  Eye, 
  Settings, 
  Target,
  TrendingUp,
  BarChart3,
  Globe,
  Leaf,
  Users,
  Shield,
  Zap,
  Brain,
  Wand2
} from 'lucide-react'

interface ReportTemplate {
  id: string
  name: string
  description: string
  framework: string
  estimatedTime: string
  sections: string[]
}

interface AIGenerationOptions {
  tone: 'professional' | 'conversational' | 'technical' | 'executive'
  focus: 'environmental' | 'social' | 'governance' | 'balanced'
  length: 'concise' | 'standard' | 'comprehensive'
  includeCharts: boolean
  includeBenchmarks: boolean
  includeRecommendations: boolean
  customPrompt: string
}

export default function AIReportGeneratorPage() {
  const [selectedTemplate, setSelectedTemplate] = useState<string>('')
  const [generationOptions, setGenerationOptions] = useState<AIGenerationOptions>({
    tone: 'professional',
    focus: 'balanced',
    length: 'standard',
    includeCharts: true,
    includeBenchmarks: true,
    includeRecommendations: true,
    customPrompt: ''
  })
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedReport, setGeneratedReport] = useState<any>(null)
  const [generationProgress, setGenerationProgress] = useState(0)

  const reportTemplates: ReportTemplate[] = [
    {
      id: 'gri-standard',
      name: 'GRI Standards Report',
      description: 'Comprehensive sustainability report following GRI Standards',
      framework: 'GRI',
      estimatedTime: '15-20 minutes',
      sections: ['Executive Summary', 'Materiality Assessment', 'ESG Performance', 'Stakeholder Engagement', 'Future Goals']
    },
    {
      id: 'csrd-compliant',
      name: 'CSRD Compliance Report',
      description: 'European sustainability reporting for CSRD compliance',
      framework: 'CSRD',
      estimatedTime: '20-25 minutes',
      sections: ['Double Materiality', 'ESRS Compliance', 'Risk Assessment', 'Impact Metrics', 'Forward-Looking Statements']
    },
    {
      id: 'executive-summary',
      name: 'Executive Summary',
      description: 'High-level ESG overview for board and investors',
      framework: 'Custom',
      estimatedTime: '5-8 minutes',
      sections: ['Key Highlights', 'Performance Summary', 'Strategic Initiatives', 'Risk & Opportunities']
    },
    {
      id: 'stakeholder-report',
      name: 'Stakeholder Report',
      description: 'Engaging report for customers, employees, and communities',
      framework: 'Custom',
      estimatedTime: '10-15 minutes',
      sections: ['Our Impact', 'Community Stories', 'Employee Engagement', 'Customer Value', 'Future Vision']
    }
  ]

  const handleGenerateReport = async () => {
    if (!selectedTemplate) return

    setIsGenerating(true)
    setGenerationProgress(0)

    // Simulate AI generation process
    const progressInterval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval)
          return 100
        }
        return prev + Math.random() * 15
      })
    }, 500)

    // Simulate API call
    setTimeout(() => {
      const template = reportTemplates.find(t => t.id === selectedTemplate)
      setGeneratedReport({
        id: Math.random().toString(36).substr(2, 9),
        title: `${template?.name} - ${new Date().toLocaleDateString()}`,
        template: template?.name,
        generatedAt: new Date(),
        content: generateSampleContent(template?.framework || 'Custom'),
        wordCount: Math.floor(Math.random() * 2000) + 1500,
        estimatedReadingTime: Math.floor(Math.random() * 10) + 5
      })
      setIsGenerating(false)
      setGenerationProgress(100)
    }, 8000)
  }

  const generateSampleContent = (framework: string) => {
    const frameworks = {
      'GRI': {
        executiveSummary: 'Our organization demonstrates strong commitment to sustainability through comprehensive ESG initiatives. This report outlines our progress, challenges, and future commitments aligned with GRI Standards.',
        keyHighlights: 'Environmental performance improved by 15%, social impact initiatives reached 50,000+ beneficiaries, governance score increased to 85/100.',
        materiality: 'We conducted a comprehensive materiality assessment involving 200+ stakeholders, identifying climate action, employee well-being, and ethical business practices as our top priorities.'
      },
      'CSRD': {
        executiveSummary: 'In alignment with European sustainability reporting requirements, we present our comprehensive ESG performance and double materiality assessment for CSRD compliance.',
        keyHighlights: 'Double materiality analysis completed, ESRS metrics implemented across all business units, climate risk assessment finalized with mitigation strategies.',
        materiality: 'Our double materiality assessment reveals significant impacts on climate, biodiversity, and human rights, with corresponding financial risks and opportunities.'
      },
      'Custom': {
        executiveSummary: 'This report showcases our sustainability journey, highlighting achievements, challenges, and strategic direction for continued ESG leadership.',
        keyHighlights: 'Comprehensive ESG strategy implementation, stakeholder engagement programs, and measurable impact across all sustainability dimensions.',
        materiality: 'We prioritize issues that matter most to our stakeholders and business success, focusing on environmental stewardship, social responsibility, and ethical governance.'
      }
    }

    return frameworks[framework as keyof typeof frameworks] || frameworks['Custom']
  }

  const downloadReport = (format: 'pdf' | 'docx' | 'html') => {
    // This would generate and download the report
    console.log(`Downloading report in ${format} format`)
  }

  return (
    <ProtectedRoute>
             <Navigation />
       <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
         {/* Page Title */}
         <div className="flex justify-between items-center mb-8 pt-8 px-8">
           <div>
             <h1 className="text-2xl font-light text-gray-900 mb-2">AI Report Generator</h1>
             <p className="text-gray-600">Generate professional ESG reports using advanced AI technology</p>
           </div>
           <div className="flex items-center space-x-2 text-sm text-gray-600">
             <Brain className="w-4 h-4" />
             <span>Powered by GPT-4</span>
           </div>
         </div>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Welcome Section */}
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl shadow-xl p-8 mb-8 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">AI-Powered ESG Reports</h2>
                <p className="text-purple-100">
                  Generate professional ESG reports in minutes using advanced AI. 
                  Customize tone, focus, and content to match your organization's needs.
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <div className="text-3xl font-bold">4</div>
                  <div className="text-purple-100 text-sm">Report Types</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold">AI</div>
                  <div className="text-purple-100 text-sm">Powered</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Report Generation */}
            <div className="lg:col-span-2 space-y-6">
              {/* Template Selection */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-purple-600" />
                  Choose Report Template
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {reportTemplates.map((template) => (
                    <div
                      key={template.id}
                      onClick={() => setSelectedTemplate(template.id)}
                      className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 ${
                        selectedTemplate === template.id
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 hover:border-purple-300 hover:bg-purple-50'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-semibold text-gray-900">{template.name}</h4>
                        <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                          {template.framework}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>⏱️ {template.estimatedTime}</span>
                        <span>{template.sections.length} sections</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Generation Options */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                  <Settings className="w-5 h-5 mr-2 text-purple-600" />
                  Customize Your Report
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Tone Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Report Tone</label>
                    <select
                      value={generationOptions.tone}
                      onChange={(e) => setGenerationOptions(prev => ({ ...prev, tone: e.target.value as any }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                    >
                      <option value="professional">Professional & Formal</option>
                      <option value="conversational">Conversational & Engaging</option>
                      <option value="technical">Technical & Detailed</option>
                      <option value="executive">Executive Summary</option>
                    </select>
                  </div>

                  {/* Focus Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Primary Focus</label>
                    <select
                      value={generationOptions.focus}
                      onChange={(e) => setGenerationOptions(prev => ({ ...prev, focus: e.target.value as any }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                    >
                      <option value="balanced">Balanced (E, S, G)</option>
                      <option value="environmental">Environmental Focus</option>
                      <option value="social">Social Focus</option>
                      <option value="governance">Governance Focus</option>
                    </select>
                  </div>

                  {/* Length Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Report Length</label>
                    <select
                      value={generationOptions.length}
                      onChange={(e) => setGenerationOptions(prev => ({ ...prev, length: e.target.value as any }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                    >
                      <option value="concise">Concise (1,000-1,500 words)</option>
                      <option value="standard">Standard (1,500-2,500 words)</option>
                      <option value="comprehensive">Comprehensive (2,500+ words)</option>
                    </select>
                  </div>

                  {/* Content Options */}
                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-gray-700">Content Options</label>
                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={generationOptions.includeCharts}
                          onChange={(e) => setGenerationOptions(prev => ({ ...prev, includeCharts: e.target.checked }))}
                          className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Include Charts & Visualizations</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={generationOptions.includeBenchmarks}
                          onChange={(e) => setGenerationOptions(prev => ({ ...prev, includeBenchmarks: e.target.checked }))}
                          className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Include Industry Benchmarks</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={generationOptions.includeRecommendations}
                          onChange={(e) => setGenerationOptions(prev => ({ ...prev, includeRecommendations: e.target.checked }))}
                          className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Include Actionable Recommendations</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Custom Prompt */}
                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Custom Instructions (Optional)</label>
                  <textarea
                    value={generationOptions.customPrompt}
                    onChange={(e) => setGenerationOptions(prev => ({ ...prev, customPrompt: e.target.value }))}
                    placeholder="Add any specific requirements, focus areas, or custom instructions for the AI..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                    rows={3}
                  />
                </div>

                {/* Generate Button */}
                <div className="mt-6">
                  <button
                    onClick={handleGenerateReport}
                    disabled={!selectedTemplate || isGenerating}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 px-6 rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
                  >
                    {isGenerating ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Generating Report...</span>
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-5 h-5" />
                        <span>Generate AI Report</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Generation Progress */}
                {isGenerating && (
                  <div className="mt-6">
                    <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                      <span>AI Generation Progress</span>
                      <span>{Math.round(generationProgress)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${generationProgress}%` }}
                      ></div>
                    </div>
                    <div className="mt-2 text-xs text-gray-500">
                      AI is analyzing your ESG data and generating professional content...
                    </div>
                  </div>
                )}
              </div>

              {/* Generated Report Preview */}
              {generatedReport && (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold text-gray-900 flex items-center">
                      <FileText className="w-5 h-5 mr-2 text-green-600" />
                      Generated Report
                    </h3>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => downloadReport('pdf')}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                      >
                        <Download className="w-4 h-4" />
                        <span>PDF</span>
                      </button>
                      <button
                        onClick={() => downloadReport('docx')}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                      >
                        <Download className="w-4 h-4" />
                        <span>Word</span>
                      </button>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-6 mb-4">
                    <h4 className="font-semibold text-gray-900 mb-2">{generatedReport.title}</h4>
                    <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Template:</span> {generatedReport.template}
                      </div>
                      <div>
                        <span className="font-medium">Word Count:</span> {generatedReport.wordCount.toLocaleString()}
                      </div>
                      <div>
                        <span className="font-medium">Reading Time:</span> ~{generatedReport.estimatedReadingTime} min
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">Executive Summary</h5>
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {generatedReport.content.executiveSummary}
                      </p>
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">Key Highlights</h5>
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {generatedReport.content.keyHighlights}
                      </p>
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">Materiality Assessment</h5>
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {generatedReport.content.materiality}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Features & Tips */}
            <div className="space-y-6">
              {/* AI Features */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Brain className="w-5 h-5 mr-2 text-purple-600" />
                  AI Capabilities
                </h3>
                
                <div className="space-y-3 text-sm text-gray-700">
                  <div className="flex items-center space-x-2">
                    <Zap className="w-4 h-4 text-yellow-500" />
                    <span>Natural language generation</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Target className="w-4 h-4 text-blue-500" />
                    <span>Framework-specific compliance</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <span>Data-driven insights</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <BarChart3 className="w-4 h-4 text-purple-500" />
                    <span>Automated chart generation</span>
                  </div>
                </div>
              </div>

              {/* Generation Tips */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Sparkles className="w-5 h-5 mr-2 text-purple-600" />
                  Generation Tips
                </h3>
                
                <ul className="text-sm text-gray-700 space-y-2">
                  <li>• Provide specific ESG metrics for better accuracy</li>
                  <li>• Use custom prompts for industry-specific content</li>
                  <li>• Review and edit generated content as needed</li>
                  <li>• Include stakeholder feedback in custom instructions</li>
                  <li>• Specify target audience for appropriate tone</li>
                </ul>
              </div>

              {/* Report Types */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Types</h3>
                
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Globe className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-gray-700">GRI Standards</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Shield className="w-4 h-4 text-blue-500" />
                    <span className="text-sm text-gray-700">CSRD Compliance</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-purple-500" />
                    <span className="text-sm text-gray-700">Stakeholder Reports</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Target className="w-4 h-4 text-orange-500" />
                    <span className="text-sm text-gray-700">Executive Summaries</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
