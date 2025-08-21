"use client"

import { useState } from 'react'
import { 
  FileText, 
  Sparkles, 
  Save, 
  Download, 
  Share2, 
  Eye, 
  Settings,
  Plus,
  Trash2,
  CheckCircle,
  AlertCircle,
  BarChart3,
  Image,
  Table,
  Type,
  Layout,
  Palette,
  Zap
} from 'lucide-react'

interface Section {
  id: string
  title: string
  type: 'text' | 'chart' | 'table' | 'image' | 'metrics'
  content: string
  aiGenerated: boolean
  complianceStatus: 'compliant' | 'warning' | 'non-compliant'
}

interface Template {
  id: string
  name: string
  framework: string
  description: string
  sections: number
  preview: string
}

const templates: Template[] = [
  {
    id: 'executive-summary',
    name: 'Executive Summary',
    framework: 'CSRD/ESRS',
    description: 'Professional executive summary with key ESG highlights',
    sections: 3,
    preview: '📊 Key metrics and strategic overview'
  },
  {
    id: 'materiality-assessment',
    name: 'Materiality Assessment',
    framework: 'GRI Standards',
    description: 'Comprehensive materiality matrix and stakeholder analysis',
    sections: 5,
    preview: '🎯 Stakeholder priorities and business impact'
  },
  {
    id: 'climate-disclosure',
    name: 'Climate Disclosure',
    framework: 'ISSB Standards',
    description: 'Climate-related risks, opportunities, and metrics',
    sections: 8,
    preview: '🌱 Climate strategy and performance data'
  },
  {
    id: 'sustainability-performance',
    name: 'Sustainability Performance',
    framework: 'NSE Kenya',
    description: 'Local compliance with Kenyan sustainability standards',
    sections: 6,
    preview: '🇰🇪 Regional compliance and local context'
  }
]

export default function ReportEditor() {
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null)
  const [sections, setSections] = useState<Section[]>([])
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const [showTemplates, setShowTemplates] = useState(true)
  const [aiGenerating, setAiGenerating] = useState(false)

  const generateAIContent = async (sectionId: string, prompt: string) => {
    setAiGenerating(true)
    // Simulate AI generation
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    setSections(prev => prev.map(section => 
      section.id === sectionId 
        ? { ...section, content: `AI-generated content for: ${prompt}\n\nThis is a professional ESG narrative that aligns with your selected framework requirements. The content includes relevant metrics, context, and stakeholder insights.`, aiGenerated: true }
        : section
    ))
    setAiGenerating(false)
  }

  const addSection = (type: Section['type']) => {
    const newSection: Section = {
      id: `section-${Date.now()}`,
      title: `New ${type} Section`,
      type,
      content: '',
      aiGenerated: false,
      complianceStatus: 'compliant'
    }
    setSections(prev => [...prev, newSection])
    setActiveSection(newSection.id)
  }

  const updateSection = (sectionId: string, updates: Partial<Section>) => {
    setSections(prev => prev.map(section => 
      section.id === sectionId ? { ...section, ...updates } : section
    ))
  }

  const deleteSection = (sectionId: string) => {
    setSections(prev => prev.filter(section => section.id !== sectionId))
    if (activeSection === sectionId) {
      setActiveSection(null)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-6">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <h1 className="ml-3 text-2xl font-bold text-gray-900">Report Editor</h1>
              </div>
              
              {selectedTemplate && (
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <span>Template:</span>
                  <span className="font-semibold text-blue-600">{selectedTemplate.name}</span>
                  <span>•</span>
                  <span>{selectedTemplate.framework}</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-3">
              <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
                <Eye className="w-5 h-5" />
              </button>
              <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
                <Settings className="w-5 h-5" />
              </button>
              <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
                <Share2 className="w-5 h-5" />
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <Save className="w-5 h-5" />
              </button>
              <button className="px-4 py-2 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition-colors">
                <Download className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {showTemplates ? (
          /* Template Selection */
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Choose Your Report Template</h2>
              <p className="text-xl text-gray-600">Select a professional template that matches your ESG framework requirements</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {templates.map((template) => (
                <div
                  key={template.id}
                  onClick={() => {
                    setSelectedTemplate(template)
                    setShowTemplates(false)
                    // Initialize with template sections
                    setSections([
                      { id: '1', title: 'Executive Summary', type: 'text', content: '', aiGenerated: false, complianceStatus: 'compliant' },
                      { id: '2', title: 'Key Performance Indicators', type: 'metrics', content: '', aiGenerated: false, complianceStatus: 'compliant' },
                      { id: '3', title: 'Stakeholder Engagement', type: 'text', content: '', aiGenerated: false, complianceStatus: 'compliant' }
                    ])
                  }}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-blue-300 group"
                >
                  <div className="p-6">
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                      <FileText className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{template.name}</h3>
                    <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{template.sections} sections</span>
                      <span>{template.framework}</span>
                    </div>
                    <div className="mt-3 p-2 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-700">{template.preview}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Report Editor */
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar - Sections */}
            <div className="lg:col-span-1">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6 sticky top-24">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Sections</h3>
                  <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="space-y-2 mb-6">
                  {sections.map((section) => (
                    <div
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={`p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                        activeSection === section.id
                          ? 'bg-blue-100 border border-blue-300'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-900">{section.title}</span>
                        <div className="flex items-center space-x-1">
                          {section.aiGenerated && <Sparkles className="w-3 h-3 text-purple-600" />}
                          {section.complianceStatus === 'compliant' && <CheckCircle className="w-3 h-3 text-green-600" />}
                          {section.complianceStatus === 'warning' && <AlertCircle className="w-3 h-3 text-yellow-600" />}
                          {section.complianceStatus === 'non-compliant' && <AlertCircle className="w-3 h-3 text-red-600" />}
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1 capitalize">{section.type}</p>
                    </div>
                  ))}
                </div>
                
                <div className="border-t border-gray-200 pt-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Add Section</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => addSection('text')}
                      className="p-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors flex items-center justify-center"
                    >
                      <Type className="w-4 h-4 mr-1" />
                      Text
                    </button>
                    <button
                      onClick={() => addSection('chart')}
                      className="p-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors flex items-center justify-center"
                    >
                      <BarChart3 className="w-4 h-4 mr-1" />
                      Chart
                    </button>
                    <button
                      onClick={() => addSection('table')}
                      className="p-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors flex items-center justify-center"
                    >
                      <Table className="w-4 h-4 mr-1" />
                      Table
                    </button>
                    <button
                      onClick={() => addSection('metrics')}
                      className="p-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors flex items-center justify-center"
                    >
                      <Layout className="w-4 h-4 mr-1" />
                      Metrics
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Editor */}
            <div className="lg:col-span-3">
              {activeSection && sections.find(s => s.id === activeSection) ? (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-8">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-4">
                      <input
                        type="text"
                        value={sections.find(s => s.id === activeSection)?.title || ''}
                        onChange={(e) => updateSection(activeSection, { title: e.target.value })}
                        className="text-2xl font-bold text-gray-900 bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-2 py-1"
                      />
                      <span className="px-3 py-1 text-sm font-medium bg-blue-100 text-blue-800 rounded-full capitalize">
                        {sections.find(s => s.id === activeSection)?.type}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => generateAIContent(activeSection, 'Generate ESG content for this section')}
                        disabled={aiGenerating}
                        className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-200 font-medium flex items-center space-x-2 disabled:opacity-50"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>{aiGenerating ? 'Generating...' : 'AI Generate'}</span>
                      </button>
                      <button
                        onClick={() => deleteSection(activeSection)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    {/* Content Editor */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
                      <textarea
                        value={sections.find(s => s.id === activeSection)?.content || ''}
                        onChange={(e) => updateSection(activeSection, { content: e.target.value })}
                        rows={12}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        placeholder="Start writing your ESG content here, or use AI generation to get started..."
                      />
                    </div>
                    
                    {/* AI Suggestions */}
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <Zap className="w-5 h-5 text-blue-600 mr-2" />
                        AI Content Suggestions
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button
                          onClick={() => generateAIContent(activeSection, 'Generate executive summary')}
                          className="p-3 bg-white rounded-lg border border-blue-200 hover:border-blue-300 transition-colors text-left"
                        >
                          <div className="font-medium text-gray-900 mb-1">Executive Summary</div>
                          <div className="text-sm text-gray-600">Professional overview with key highlights</div>
                        </button>
                        <button
                          onClick={() => generateAIContent(activeSection, 'Generate stakeholder analysis')}
                          className="p-3 bg-white rounded-lg border border-blue-200 hover:border-blue-300 transition-colors text-left"
                        >
                          <div className="font-medium text-gray-900 mb-1">Stakeholder Analysis</div>
                          <div className="text-sm text-gray-600">Engagement insights and priorities</div>
                        </button>
                        <button
                          onClick={() => generateAIContent(activeSection, 'Generate performance metrics')}
                          className="p-3 bg-white rounded-lg border border-blue-200 hover:border-blue-300 transition-colors text-left"
                        >
                          <div className="font-medium text-gray-900 mb-1">Performance Metrics</div>
                          <div className="text-sm text-gray-600">Data-driven insights and trends</div>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-8 text-center">
                  <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <FileText className="w-12 h-12 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Select a Section</h3>
                  <p className="text-gray-600">Choose a section from the sidebar to start editing your ESG report</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
