"use client"

import { useState, useEffect } from 'react'
import ProtectedRoute from '../../components/ProtectedRoute'
import Navigation from '../../components/Navigation'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  BarChart3, 
  Globe,
  Leaf,
  Users,
  Shield,
  TrendingUp,
  Target,
  Activity
} from 'lucide-react'

interface ESGMetric {
  id: string
  name: string
  description: string
  unit: string
  dataType: string
  calculationMethod: string
  targetType: string
  isRequired: boolean
  isActive: boolean
  category: {
    id: string
    name: string
    framework: string
  }
}

interface ESGCategory {
  id: string
  name: string
  description: string
  framework: string
  isActive: boolean
}

export default function MetricsPage() {
  const [metrics, setMetrics] = useState<ESGMetric[]>([])
  const [categories, setCategories] = useState<ESGCategory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedFramework, setSelectedFramework] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingMetric, setEditingMetric] = useState<ESGMetric | null>(null)

  // Sample data for demonstration
  const sampleMetrics: ESGMetric[] = [
    {
      id: '1',
      name: 'GHG Emissions (Scope 1)',
      description: 'Direct greenhouse gas emissions from owned or controlled sources',
      unit: 'tCO2e',
      dataType: 'numeric',
      calculationMethod: 'sum',
      targetType: 'reduction',
      isRequired: true,
      isActive: true,
      category: {
        id: '1',
        name: 'Climate Change',
        framework: 'GRI'
      }
    },
    {
      id: '2',
      name: 'Water Consumption',
      description: 'Total water consumption across operations',
      unit: 'm³',
      dataType: 'numeric',
      calculationMethod: 'sum',
      targetType: 'reduction',
      isRequired: true,
      isActive: true,
      category: {
        id: '2',
        name: 'Resource Management',
        framework: 'GRI'
      }
    },
    {
      id: '3',
      name: 'Employee Turnover Rate',
      description: 'Annual employee turnover rate',
      unit: '%',
      dataType: 'percentage',
      calculationMethod: 'average',
      targetType: 'reduction',
      isRequired: true,
      isActive: true,
      category: {
        id: '3',
        name: 'Labor Practices',
        framework: 'GRI'
      }
    }
  ]

  const sampleCategories: ESGCategory[] = [
    {
      id: '1',
      name: 'Environmental',
      description: 'Environmental impact and sustainability metrics',
      framework: 'GRI',
      isActive: true
    },
    {
      id: '2',
      name: 'Social',
      description: 'Social responsibility and stakeholder impact metrics',
      framework: 'GRI',
      isActive: true
    },
    {
      id: '3',
      name: 'Governance',
      description: 'Corporate governance and ethical business practices',
      framework: 'GRI',
      isActive: true
    }
  ]

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setMetrics(sampleMetrics)
      setCategories(sampleCategories)
      setIsLoading(false)
    }, 1000)
  }, [])

  const filteredMetrics = metrics.filter(metric => {
    const matchesSearch = metric.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         metric.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || metric.category.id === selectedCategory
    const matchesFramework = !selectedFramework || metric.category.framework === selectedFramework
    
    return matchesSearch && matchesCategory && matchesFramework
  })

  const getMetricIcon = (categoryName: string) => {
    switch (categoryName.toLowerCase()) {
      case 'environmental':
      case 'climate change':
      case 'resource management':
        return <Leaf className="w-5 h-5 text-green-600" />
      case 'social':
      case 'labor practices':
      case 'community impact':
        return <Users className="w-5 h-5 text-blue-600" />
      case 'governance':
      case 'board diversity':
      case 'ethics & compliance':
        return <Shield className="w-5 h-5 text-purple-600" />
      default:
        return <BarChart3 className="w-5 h-5 text-gray-600" />
    }
  }

  const getMetricStatusColor = (isActive: boolean, isRequired: boolean) => {
    if (isRequired) return 'bg-red-100 text-red-800'
    if (isActive) return 'bg-green-100 text-green-800'
    return 'bg-gray-100 text-gray-800'
  }

  const getMetricStatusText = (isActive: boolean, isRequired: boolean) => {
    if (isRequired) return 'Required'
    if (isActive) return 'Active'
    return 'Inactive'
  }

  const handleCreateMetric = () => {
    setShowCreateModal(true)
    setEditingMetric(null)
  }

  const handleEditMetric = (metric: ESGMetric) => {
    setEditingMetric(metric)
    setShowCreateModal(true)
  }

  const handleDeleteMetric = async (metricId: string) => {
    if (confirm('Are you sure you want to delete this metric?')) {
      try {
        const token = localStorage.getItem('token')
        const response = await fetch(`http://localhost:3001/api/esg-metrics/${metricId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (response.ok) {
          setMetrics(metrics.filter(m => m.id !== metricId))
        }
      } catch (error) {
        console.error('Failed to delete metric:', error)
      }
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading ESG metrics...</p>
        </div>
      </div>
    )
  }

  return (
         <ProtectedRoute>
       <Navigation />
       <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
         {/* Page Title */}
         <div className="flex justify-between items-center mb-8 pt-8 px-8">
           <div>
             <h1 className="text-2xl font-light text-gray-900 mb-2">ESG Metrics</h1>
             <p className="text-gray-600">Define and manage your ESG performance metrics and KPIs</p>
           </div>
           <button
             onClick={handleCreateMetric}
             className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center space-x-2"
           >
             <Plus className="w-5 h-5" />
             <span>New Metric</span>
           </button>
         </div>

         {/* Main Content */}
         <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Metrics</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.length}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Metrics</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics.filter(m => m.isActive).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Required Metrics</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics.filter(m => m.isRequired).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-red-600 rounded-xl flex items-center justify-center">
                <Target className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Categories</p>
                <p className="text-2xl font-bold text-gray-900">{categories.length}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Globe className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search metrics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            {/* Framework Filter */}
            <select
              value={selectedFramework}
              onChange={(e) => setSelectedFramework(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              <option value="">All Frameworks</option>
              <option value="GRI">GRI</option>
              <option value="CSRD">CSRD</option>
              <option value="ISSB">ISSB</option>
              <option value="SASB">SASB</option>
            </select>

            {/* Status Filter */}
            <select
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="required">Required</option>
            </select>
          </div>
        </div>

        {/* Metrics Table */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Metric
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Unit
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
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
                {filteredMetrics.map((metric) => (
                  <tr key={metric.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        {getMetricIcon(metric.category.name)}
                        <div>
                          <div className="text-sm font-medium text-gray-900">{metric.name}</div>
                          <div className="text-sm text-gray-500">{metric.description}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{metric.category.name}</div>
                      <div className="text-xs text-gray-500">{metric.category.framework}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {metric.unit}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 capitalize">{metric.dataType}</div>
                      <div className="text-xs text-gray-500">{metric.calculationMethod}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getMetricStatusColor(metric.isActive, metric.isRequired)}`}>
                        {getMetricStatusText(metric.isActive, metric.isRequired)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEditMetric(metric)}
                          className="text-blue-600 hover:text-blue-700 transition-colors p-1 rounded hover:bg-blue-50"
                          title="Edit metric"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          className="text-green-600 hover:text-green-700 transition-colors p-1 rounded hover:bg-green-50"
                          title="View details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteMetric(metric.id)}
                          className="text-red-600 hover:text-red-700 transition-colors p-1 rounded hover:bg-red-50"
                          title="Delete metric"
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

          {filteredMetrics.length === 0 && (
            <div className="text-center py-12">
              <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No metrics found</h3>
              <p className="text-gray-500">Try adjusting your search or filters to find what you're looking for.</p>
            </div>
          )}
        </div>
      </main>
      
      {/* Create/Edit Modal would go here */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {editingMetric ? 'Edit Metric' : 'Create New Metric'}
              </h2>
              
              {/* Form would go here */}
              <div className="space-y-4">
                <p className="text-gray-600">Metric form implementation would go here...</p>
              </div>

              <div className="flex justify-end space-x-4 mt-8">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                  {editingMetric ? 'Update' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </ProtectedRoute>
  )
}
