"use client"

import { useState, useEffect } from 'react'
import ProtectedRoute from '../../../components/ProtectedRoute'
import Navigation from '../../../components/Navigation'
import { 
  Building2, 
  Plus, 
  Users, 
  Globe, 
  BarChart3, 
  Settings,
  Eye,
  Edit,
  Trash2,
  PlusCircle,
  Target,
  TrendingUp,
  Shield,
  Leaf,
  Zap,
  Crown,
  CheckCircle,
  AlertTriangle,
  Clock
} from 'lucide-react'

interface Company {
  id: string
  name: string
  industry: string
  size: 'startup' | 'sme' | 'enterprise' | 'multinational'
  region: string
  esgScore: number
  dataPoints: number
  users: number
  status: 'active' | 'inactive' | 'suspended'
  createdAt: Date
  lastActive: Date
  subscription: 'free' | 'basic' | 'professional' | 'enterprise'
  complianceFrameworks: string[]
  esgCategories: {
    environmental: number
    social: number
    governance: number
  }
}

interface CreateCompanyForm {
  name: string
  industry: string
  size: 'startup' | 'sme' | 'enterprise' | 'multinational'
  region: string
  adminEmail: string
  adminName: string
  subscription: 'free' | 'basic' | 'professional' | 'enterprise'
}

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedIndustry, setSelectedIndustry] = useState('')
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')

  // Sample companies data
  const sampleCompanies: Company[] = [
    {
      id: '1',
      name: 'EcoTech Solutions',
      industry: 'Technology',
      size: 'enterprise',
      region: 'North America',
      esgScore: 87,
      dataPoints: 15420,
      users: 45,
      status: 'active',
      createdAt: new Date('2023-01-15'),
      lastActive: new Date('2024-01-20'),
      subscription: 'enterprise',
      complianceFrameworks: ['GRI', 'CSRD', 'TCFD'],
      esgCategories: {
        environmental: 92,
        social: 85,
        governance: 84
      }
    },
    {
      id: '2',
      name: 'Green Manufacturing Co.',
      industry: 'Manufacturing',
      size: 'sme',
      region: 'Europe',
      esgScore: 73,
      dataPoints: 8230,
      users: 28,
      status: 'active',
      createdAt: new Date('2023-03-22'),
      lastActive: new Date('2024-01-18'),
      subscription: 'professional',
      complianceFrameworks: ['GRI', 'CSRD'],
      esgCategories: {
        environmental: 78,
        social: 71,
        governance: 70
      }
    },
    {
      id: '3',
      name: 'Sustainable Retail Ltd.',
      industry: 'Retail',
      size: 'enterprise',
      region: 'Asia Pacific',
      esgScore: 65,
      dataPoints: 4560,
      users: 32,
      status: 'active',
      createdAt: new Date('2023-06-10'),
      lastActive: new Date('2024-01-15'),
      subscription: 'basic',
      complianceFrameworks: ['GRI'],
      esgCategories: {
        environmental: 68,
        social: 62,
        governance: 65
      }
    }
  ]

  useEffect(() => {
    setCompanies(sampleCompanies)
  }, [])

  const filteredCompanies = companies.filter(company => {
    const matchesSearch = company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         company.industry.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesIndustry = !selectedIndustry || company.industry === selectedIndustry
    const matchesSize = !selectedSize || company.size === selectedSize
    const matchesStatus = !selectedStatus || company.status === selectedStatus
    
    return matchesSearch && matchesIndustry && matchesSize && matchesStatus
  })

  const getSizeColor = (size: string) => {
    switch (size) {
      case 'startup': return 'bg-blue-100 text-blue-800'
      case 'sme': return 'bg-green-100 text-green-800'
      case 'enterprise': return 'bg-purple-100 text-purple-800'
      case 'multinational': return 'bg-orange-100 text-orange-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'inactive': return 'bg-gray-100 text-gray-800'
      case 'suspended': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getSubscriptionColor = (subscription: string) => {
    switch (subscription) {
      case 'free': return 'bg-gray-100 text-gray-800'
      case 'basic': return 'bg-blue-100 text-blue-800'
      case 'professional': return 'bg-green-100 text-green-800'
      case 'enterprise': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getESGScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const handleCreateCompany = async (formData: CreateCompanyForm) => {
    setIsCreating(true)
    
    // Simulate API call
    setTimeout(() => {
      const newCompany: Company = {
        id: Math.random().toString(36).substr(2, 9),
        name: formData.name,
        industry: formData.industry,
        size: formData.size,
        region: formData.region,
        esgScore: 0, // Start with 0 data
        dataPoints: 0, // Start with 0 data
        users: 1, // Start with admin user
        status: 'active',
        createdAt: new Date(),
        lastActive: new Date(),
        subscription: formData.subscription,
        complianceFrameworks: [],
        esgCategories: {
          environmental: 0,
          social: 0,
          governance: 0
        }
      }
      
      setCompanies(prev => [newCompany, ...prev])
      setShowCreateModal(false)
      setIsCreating(false)
    }, 2000)
  }

  const deleteCompany = async (companyId: string) => {
    if (confirm('Are you sure you want to delete this company? This action cannot be undone.')) {
      setCompanies(prev => prev.filter(c => c.id !== companyId))
    }
  }

  const industries = ['Technology', 'Manufacturing', 'Retail', 'Healthcare', 'Finance', 'Energy', 'Transportation', 'Agriculture', 'Construction', 'Other']
  const sizes = ['startup', 'sme', 'enterprise', 'multinational']
  const statuses = ['active', 'inactive', 'suspended']

  const totalCompanies = companies.length
  const activeCompanies = companies.filter(c => c.status === 'active').length
  const totalUsers = companies.reduce((sum, c) => sum + c.users, 0)
  const averageESGScore = Math.round(companies.reduce((sum, c) => sum + c.esgScore, 0) / companies.length)

  return (
    <ProtectedRoute>
      <Navigation />
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        {/* Header */}
        <header className="bg-white/90 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Crown className="w-7 h-7 text-white" />
                </div>
                <h1 className="ml-4 text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                  Company Management
                </h1>
              </div>
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center space-x-2"
              >
                <PlusCircle className="w-5 h-5" />
                <span>New Company</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Admin Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Companies</p>
                  <p className="text-2xl font-bold text-gray-900">{totalCompanies}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Companies</p>
                  <p className="text-2xl font-bold text-gray-900">{activeCompanies}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Users</p>
                  <p className="text-2xl font-bold text-gray-900">{totalUsers}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Avg ESG Score</p>
                  <p className="text-2xl font-bold text-gray-900">{averageESGScore}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter Companies</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <input
                type="text"
                placeholder="Search companies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
              />

              <select
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
              >
                <option value="">All Industries</option>
                {industries.map(industry => (
                  <option key={industry} value={industry}>{industry}</option>
                ))}
              </select>

              <select
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
              >
                <option value="">All Sizes</option>
                {sizes.map(size => (
                  <option key={size} value={size}>{size.charAt(0).toUpperCase() + size.slice(1)}</option>
                ))}
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
              >
                <option value="">All Status</option>
                {statuses.map(status => (
                  <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Companies Table */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Company
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Industry & Size
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ESG Performance
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Usage
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredCompanies.map((company) => (
                    <tr key={company.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                            <span className="text-white font-semibold text-sm">
                              {company.name.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{company.name}</div>
                            <div className="text-sm text-gray-500">{company.region}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{company.industry}</div>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getSizeColor(company.size)}`}>
                          {company.size.charAt(0).toUpperCase() + company.size.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <div className="text-sm font-medium text-gray-900">
                            <span className={getESGScoreColor(company.esgScore)}>
                              {company.esgScore}
                            </span>
                            /100
                          </div>
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          E: {company.esgCategories.environmental} | S: {company.esgCategories.social} | G: {company.esgCategories.governance}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{company.dataPoints.toLocaleString()} data points</div>
                        <div className="text-sm text-gray-500">{company.users} users</div>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getSubscriptionColor(company.subscription)}`}>
                          {company.subscription.charAt(0).toUpperCase() + company.subscription.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(company.status)}`}>
                          {company.status.charAt(0).toUpperCase() + company.status.slice(1)}
                        </span>
                        <div className="text-xs text-gray-500 mt-1">
                          Created {company.createdAt.toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button
                            className="text-blue-600 hover:text-blue-700 transition-colors p-1 rounded hover:bg-blue-50"
                            title="View company"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            className="text-green-600 hover:text-green-700 transition-colors p-1 rounded hover:bg-green-50"
                            title="Edit company"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteCompany(company.id)}
                            className="text-red-600 hover:text-red-700 transition-colors p-1 rounded hover:bg-red-50"
                            title="Delete company"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredCompanies.length === 0 && (
              <div className="text-center py-12">
                <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No companies found</h3>
                <p className="text-gray-500">Try adjusting your filters or create a new company.</p>
              </div>
            )}
          </div>
        </main>

        {/* Create Company Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Create New Company</h2>
                
                <CreateCompanyForm 
                  onSubmit={handleCreateCompany}
                  isSubmitting={isCreating}
                  onCancel={() => setShowCreateModal(false)}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  )
}

// Create Company Form Component
function CreateCompanyForm({ 
  onSubmit, 
  isSubmitting, 
  onCancel 
}: { 
  onSubmit: (data: CreateCompanyForm) => void
  isSubmitting: boolean
  onCancel: () => void
}) {
  const [formData, setFormData] = useState<CreateCompanyForm>({
    name: '',
    industry: '',
    size: 'startup',
    region: '',
    adminEmail: '',
    adminName: '',
    subscription: 'free'
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            placeholder="Enter company name"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Industry</label>
          <select
            value={formData.industry}
            onChange={(e) => setFormData(prev => ({ ...prev, industry: e.target.value }))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            required
          >
            <option value="">Select industry</option>
            {['Technology', 'Manufacturing', 'Retail', 'Healthcare', 'Finance', 'Energy', 'Transportation', 'Agriculture', 'Construction', 'Other'].map(industry => (
              <option key={industry} value={industry}>{industry}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Company Size</label>
          <select
            value={formData.size}
            onChange={(e) => setFormData(prev => ({ ...prev, size: e.target.value as any }))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            required
          >
            <option value="startup">Startup</option>
            <option value="sme">SME</option>
            <option value="enterprise">Enterprise</option>
            <option value="multinational">Multinational</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Region</label>
          <input
            type="text"
            value={formData.region}
            onChange={(e) => setFormData(prev => ({ ...prev, region: e.target.value }))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            placeholder="e.g., North America, Europe"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Admin Name</label>
          <input
            type="text"
            value={formData.adminName}
            onChange={(e) => setFormData(prev => ({ ...prev, adminName: e.target.value }))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            placeholder="Enter admin name"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Admin Email</label>
          <input
            type="email"
            value={formData.adminEmail}
            onChange={(e) => setFormData(prev => ({ ...prev, adminEmail: e.target.value }))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            placeholder="Enter admin email"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Subscription Plan</label>
        <select
          value={formData.subscription}
          onChange={(e) => setFormData(prev => ({ ...prev, subscription: e.target.value as any }))}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
          required
        >
          <option value="free">Free (Limited features)</option>
          <option value="basic">Basic ($99/month)</option>
          <option value="professional">Professional ($299/month)</option>
          <option value="enterprise">Enterprise (Custom pricing)</option>
        </select>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <Zap className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-medium">New Company Setup</p>
            <p className="mt-1">This company will start with:</p>
            <ul className="mt-2 space-y-1">
              <li>• 0 ESG data points</li>
              <li>• 0 ESG score (until data is added)</li>
              <li>• 1 admin user account</li>
              <li>• Empty ESG categories</li>
              <li>• No compliance frameworks</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
        >
          {isSubmitting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Creating...</span>
            </>
          ) : (
            <>
              <PlusCircle className="w-4 h-4" />
              <span>Create Company</span>
            </>
          )}
        </button>
      </div>
    </form>
  )
}
