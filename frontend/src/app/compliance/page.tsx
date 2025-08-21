"use client"

import { useState, useEffect } from 'react'
import ProtectedRoute from '../../components/ProtectedRoute'
import Navigation from '../../components/Navigation'
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Target,
  TrendingUp,
  BarChart3,
  FileText,
  Users,
  Globe,
  Zap,
  Bell,
  Calendar,
  Flag,
  Award,
  X
} from 'lucide-react'

interface ComplianceRequirement {
  id: string
  title: string
  description: string
  framework: string
  category: 'environmental' | 'social' | 'governance'
  priority: 'low' | 'medium' | 'high' | 'critical'
  status: 'compliant' | 'non-compliant' | 'in-progress' | 'pending'
  dueDate: Date
  lastUpdated: Date
  riskLevel: 'low' | 'medium' | 'high'
  evidence: string[]
  requirements: string[]
}

interface ComplianceFramework {
  id: string
  name: string
  description: string
  region: string
  effectiveDate: Date
  complianceRate: number
  requirements: number
  status: 'active' | 'upcoming' | 'legacy'
}

export default function CompliancePage() {
  const [requirements, setRequirements] = useState<ComplianceRequirement[]>([])
  const [frameworks, setFrameworks] = useState<ComplianceFramework[]>([])
  const [selectedFramework, setSelectedFramework] = useState<string>('')
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [selectedStatus, setSelectedStatus] = useState<string>('')
  const [showRiskModal, setShowRiskModal] = useState(false)
  const [selectedRequirement, setSelectedRequirement] = useState<ComplianceRequirement | null>(null)

  // Sample compliance requirements
  const sampleRequirements: ComplianceRequirement[] = [
    {
      id: '1',
      title: 'GHG Emissions Reporting (Scope 1 & 2)',
      description: 'Annual reporting of greenhouse gas emissions from direct and indirect sources',
      framework: 'CSRD',
      category: 'environmental',
      priority: 'high',
      status: 'compliant',
      dueDate: new Date('2024-12-31'),
      lastUpdated: new Date('2024-01-15'),
      riskLevel: 'medium',
      evidence: ['Emissions inventory', 'Verification report', 'Reduction plan'],
      requirements: ['Calculate emissions', 'Verify data', 'Submit report', 'Implement reduction measures']
    },
    {
      id: '2',
      title: 'Board Diversity Disclosure',
      description: 'Disclosure of board composition including gender, age, and expertise diversity',
      framework: 'GRI',
      category: 'governance',
      priority: 'medium',
      status: 'in-progress',
      dueDate: new Date('2024-06-30'),
      lastUpdated: new Date('2024-01-10'),
      riskLevel: 'low',
      evidence: ['Board composition data', 'Diversity policy'],
      requirements: ['Collect diversity data', 'Update policy', 'Prepare disclosure', 'Board approval']
    },
    {
      id: '3',
      title: 'Human Rights Due Diligence',
      description: 'Assessment and monitoring of human rights impacts across operations and supply chain',
      framework: 'CSRD',
      category: 'social',
      priority: 'critical',
      status: 'non-compliant',
      dueDate: new Date('2024-03-31'),
      lastUpdated: new Date('2024-01-05'),
      riskLevel: 'high',
      evidence: ['Risk assessment', 'Policy framework'],
      requirements: ['Conduct assessment', 'Develop policy', 'Implement monitoring', 'Report findings']
    },
    {
      id: '4',
      title: 'Water Management Policy',
      description: 'Comprehensive water management and conservation policy implementation',
      framework: 'GRI',
      category: 'environmental',
      priority: 'medium',
      status: 'compliant',
      dueDate: new Date('2024-09-30'),
      lastUpdated: new Date('2024-01-12'),
      riskLevel: 'low',
      evidence: ['Water policy', 'Conservation measures', 'Monitoring data'],
      requirements: ['Develop policy', 'Implement measures', 'Monitor usage', 'Report progress']
    }
  ]

  const sampleFrameworks: ComplianceFramework[] = [
    {
      id: '1',
      name: 'Corporate Sustainability Reporting Directive (CSRD)',
      description: 'European Union sustainability reporting framework',
      region: 'EU',
      effectiveDate: new Date('2024-01-01'),
      complianceRate: 78,
      requirements: 12,
      status: 'active'
    },
    {
      id: '2',
      name: 'Global Reporting Initiative (GRI)',
      description: 'International sustainability reporting standards',
      region: 'Global',
      effectiveDate: new Date('2021-01-01'),
      complianceRate: 92,
      requirements: 8,
      status: 'active'
    },
    {
      id: '3',
      name: 'Task Force on Climate-related Financial Disclosures (TCFD)',
      description: 'Climate-related financial risk disclosure framework',
      region: 'Global',
      effectiveDate: new Date('2017-06-01'),
      complianceRate: 65,
      requirements: 6,
      status: 'active'
    },
    {
      id: '4',
      name: 'Sustainability Accounting Standards Board (SASB)',
      description: 'Industry-specific sustainability accounting standards',
      region: 'Global',
      effectiveDate: new Date('2018-11-01'),
      complianceRate: 71,
      requirements: 10,
      status: 'active'
    }
  ]

  useEffect(() => {
    setRequirements(sampleRequirements)
    setFrameworks(sampleFrameworks)
  }, [])

  const filteredRequirements = requirements.filter(req => {
    const matchesFramework = !selectedFramework || req.framework === selectedFramework
    const matchesCategory = !selectedCategory || req.category === selectedCategory
    const matchesStatus = !selectedStatus || req.status === selectedStatus
    return matchesFramework && matchesCategory && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'bg-green-100 text-green-800'
      case 'non-compliant': return 'bg-red-100 text-red-800'
      case 'in-progress': return 'bg-yellow-100 text-yellow-800'
      case 'pending': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800'
      case 'high': return 'bg-orange-100 text-orange-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'low': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'bg-red-100 text-red-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'low': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'environmental': return <Globe className="w-5 h-5 text-green-600" />
      case 'social': return <Users className="w-5 h-5 text-blue-600" />
      case 'governance': return <Shield className="w-5 h-5 text-purple-600" />
      default: return <BarChart3 className="w-5 h-5 text-gray-600" />
    }
  }

  const getDaysUntilDue = (dueDate: Date) => {
    const today = new Date()
    const diffTime = dueDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const getDueDateStatus = (dueDate: Date) => {
    const daysUntilDue = getDaysUntilDue(dueDate)
    if (daysUntilDue < 0) return 'overdue'
    if (daysUntilDue <= 30) return 'urgent'
    if (daysUntilDue <= 90) return 'warning'
    return 'normal'
  }

  const getDueDateColor = (dueDate: Date) => {
    const status = getDueDateStatus(dueDate)
    switch (status) {
      case 'overdue': return 'text-red-600'
      case 'urgent': return 'text-orange-600'
      case 'warning': return 'text-yellow-600'
      default: return 'text-green-600'
    }
  }

  const openRiskModal = (requirement: ComplianceRequirement) => {
    setSelectedRequirement(requirement)
    setShowRiskModal(true)
  }

  const overallComplianceRate = Math.round(
    (requirements.filter(r => r.status === 'compliant').length / requirements.length) * 100
  )

  const criticalRequirements = requirements.filter(r => r.priority === 'critical')
  const overdueRequirements = requirements.filter(r => getDaysUntilDue(r.dueDate) < 0)

  return (
    <ProtectedRoute>
             <Navigation />
       <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
         {/* Page Title */}
         <div className="mb-8">
           <h1 className="text-2xl font-light text-gray-900 mb-2">Compliance Management</h1>
           <p className="text-gray-600">Track and manage ESG compliance requirements across all frameworks</p>
         </div>
         
         {/* Compliance Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Overall Compliance</p>
                <p className="text-2xl font-bold text-gray-900">{overallComplianceRate}%</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Critical Requirements</p>
                <p className="text-2xl font-bold text-gray-900">{criticalRequirements.length}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-red-600 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Overdue Items</p>
                <p className="text-2xl font-bold text-gray-900">{overdueRequirements.length}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Frameworks</p>
                <p className="text-2xl font-bold text-gray-900">{frameworks.filter(f => f.status === 'active').length}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Target className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Compliance Requirements */}
          <div className="lg:col-span-2 space-y-6">
            {/* Filters */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter Requirements</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <select
                  value={selectedFramework}
                  onChange={(e) => setSelectedFramework(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="">All Frameworks</option>
                  {frameworks.map(framework => (
                    <option key={framework.id} value={framework.name}>
                      {framework.name}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="">All Categories</option>
                  <option value="environmental">Environmental</option>
                  <option value="social">Social</option>
                  <option value="governance">Governance</option>
                </select>

                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="">All Status</option>
                  <option value="compliant">Compliant</option>
                  <option value="non-compliant">Non-Compliant</option>
                  <option value="in-progress">In Progress</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>

            {/* Requirements List */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Compliance Requirements</h3>
              </div>
              
              <div className="divide-y divide-gray-200">
                {filteredRequirements.map((requirement) => (
                  <div key={requirement.id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-3">
                          {getCategoryIcon(requirement.category)}
                          <div>
                            <h4 className="font-semibold text-gray-900">{requirement.title}</h4>
                            <p className="text-sm text-gray-600">{requirement.description}</p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div>
                            <span className="text-xs text-gray-500">Framework</span>
                            <p className="text-sm font-medium text-gray-900">{requirement.framework}</p>
                          </div>
                          <div>
                            <span className="text-xs text-gray-500">Priority</span>
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(requirement.priority)}`}>
                              {requirement.priority}
                            </span>
                          </div>
                          <div>
                            <span className="text-xs text-gray-500">Risk Level</span>
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(requirement.riskLevel)}`}>
                              {requirement.riskLevel}
                            </span>
                          </div>
                          <div>
                            <span className="text-xs text-gray-500">Due Date</span>
                            <p className={`text-sm font-medium ${getDueDateColor(requirement.dueDate)}`}>
                              {requirement.dueDate.toLocaleDateString()}
                              {getDaysUntilDue(requirement.dueDate) < 0 && (
                                <span className="ml-2 text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
                                  {Math.abs(getDaysUntilDue(requirement.dueDate))} days overdue
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-4">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(requirement.status)}`}>
                            {requirement.status}
                          </span>
                          <button
                            onClick={() => openRiskModal(requirement)}
                            className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center space-x-1"
                          >
                            <Flag className="w-4 h-4" />
                            <span>View Details</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredRequirements.length === 0 && (
                <div className="text-center py-12">
                  <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No requirements found</h3>
                  <p className="text-gray-500">Try adjusting your filters to find what you're looking for.</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Frameworks & Monitoring */}
          <div className="space-y-6">
            {/* Compliance Frameworks */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Frameworks</h3>
              
              <div className="space-y-4">
                {frameworks.filter(f => f.status === 'active').map((framework) => (
                  <div key={framework.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{framework.name}</h4>
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                        {framework.region}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{framework.description}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Compliance: {framework.complianceRate}%</span>
                      <span>{framework.requirements} requirements</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Risk Monitoring */}
            <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
                Risk Monitoring
              </h3>
              
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex items-center justify-between">
                  <span>High Risk Items</span>
                  <span className="font-medium text-red-600">
                    {requirements.filter(r => r.riskLevel === 'high').length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Critical Priority</span>
                  <span className="font-medium text-red-600">
                    {requirements.filter(r => r.priority === 'critical').length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Overdue Items</span>
                  <span className="font-medium text-orange-600">
                    {overdueRequirements.length}
                  </span>
                </div>
              </div>
            </div>

            {/* Automated Alerts */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Zap className="w-5 h-5 mr-2 text-yellow-600" />
                Automated Alerts
              </h3>
              
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex items-center space-x-2">
                  <Bell className="w-4 h-4 text-blue-500" />
                  <span>Due date reminders</span>
                </div>
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-500" />
                  <span>Risk level changes</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Compliance updates</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-purple-500" />
                  <span>Regulatory changes</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Risk Assessment Modal */}
      {showRiskModal && selectedRequirement && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Risk Assessment</h2>
                <button
                  onClick={() => setShowRiskModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">{selectedRequirement.title}</h3>
                  <p className="text-gray-600">{selectedRequirement.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-500">Priority</span>
                    <span className={`ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(selectedRequirement.priority)}`}>
                      {selectedRequirement.priority}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Risk Level</span>
                    <span className={`ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(selectedRequirement.riskLevel)}`}>
                      {selectedRequirement.riskLevel}
                    </span>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Requirements</h4>
                  <ul className="space-y-2">
                    {selectedRequirement.requirements.map((req, index) => (
                      <li key={index} className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="text-sm text-gray-700">{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Evidence</h4>
                  <ul className="space-y-2">
                    {selectedRequirement.evidence.map((evidence, index) => (
                      <li key={index} className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-sm text-gray-700">{evidence}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => setShowRiskModal(false)}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                  >
                    Close
                  </button>
                  <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                    Take Action
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </ProtectedRoute>
  )
}
