"use client"

import { useState, useEffect } from 'react'
import ProtectedRoute from '../../components/ProtectedRoute'
import Navigation from '../../components/Navigation'
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  MessageCircle,
  UserCheck,
  Target,
  Calendar,
  Star
} from 'lucide-react'

interface Stakeholder {
  id: string
  name: string
  type: 'investor' | 'customer' | 'employee' | 'supplier' | 'community' | 'regulator' | 'ngo'
  email: string
  organization: string
  position: string
  influence: 'low' | 'medium' | 'high' | 'critical'
  engagement: 'inactive' | 'low' | 'medium' | 'high' | 'very-high'
  lastContact: Date
  nextContact: Date
  status: 'active' | 'inactive' | 'prospect'
}

export default function StakeholdersPage() {
  const [stakeholders, setStakeholders] = useState<Stakeholder[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState('')

  // Sample stakeholders data
  const sampleStakeholders: Stakeholder[] = [
    {
      id: '1',
      name: 'Sarah Johnson',
      type: 'investor',
      email: 'sarah.johnson@greenfund.com',
      organization: 'Green Investment Fund',
      position: 'ESG Portfolio Manager',
      influence: 'high',
      engagement: 'high',
      lastContact: new Date('2024-01-15'),
      nextContact: new Date('2024-02-15'),
      status: 'active'
    },
    {
      id: '2',
      name: 'Maria Rodriguez',
      type: 'customer',
      email: 'm.rodriguez@sustainretail.com',
      organization: 'Sustainable Retail Co.',
      position: 'Procurement Director',
      influence: 'medium',
      engagement: 'medium',
      lastContact: new Date('2024-01-10'),
      nextContact: new Date('2024-03-10'),
      status: 'active'
    },
    {
      id: '3',
      name: 'David Chen',
      type: 'regulator',
      email: 'david.chen@esg.gov',
      organization: 'ESG Regulatory Authority',
      position: 'Compliance Officer',
      influence: 'critical',
      engagement: 'very-high',
      lastContact: new Date('2024-01-20'),
      nextContact: new Date('2024-02-05'),
      status: 'active'
    }
  ]

  useEffect(() => {
    setStakeholders(sampleStakeholders)
  }, [])

  const filteredStakeholders = stakeholders.filter(stakeholder => {
    const matchesSearch = stakeholder.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         stakeholder.organization.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = !selectedType || stakeholder.type === selectedType
    
    return matchesSearch && matchesType
  })

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'investor': return 'bg-green-100 text-green-800'
      case 'customer': return 'bg-blue-100 text-blue-800'
      case 'employee': return 'bg-purple-100 text-purple-800'
      case 'supplier': return 'bg-orange-100 text-orange-800'
      case 'community': return 'bg-indigo-100 text-indigo-800'
      case 'regulator': return 'bg-red-100 text-red-800'
      case 'ngo': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getInfluenceColor = (influence: string) => {
    switch (influence) {
      case 'critical': return 'bg-red-100 text-red-800'
      case 'high': return 'bg-orange-100 text-orange-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'low': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getEngagementColor = (engagement: string) => {
    switch (engagement) {
      case 'very-high': return 'bg-green-100 text-green-800'
      case 'high': return 'bg-blue-100 text-blue-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'low': return 'bg-orange-100 text-orange-800'
      case 'inactive': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getDaysUntilContact = (nextContact: Date) => {
    const today = new Date()
    const diffTime = nextContact.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const getContactStatusColor = (nextContact: Date) => {
    const daysUntilContact = getDaysUntilContact(nextContact)
    if (daysUntilContact < 0) return 'text-red-600'
    if (daysUntilContact <= 7) return 'text-orange-600'
    if (daysUntilContact <= 30) return 'text-yellow-600'
    return 'text-green-600'
  }

  const stakeholderTypes = ['investor', 'customer', 'employee', 'supplier', 'community', 'regulator', 'ngo']

  const totalStakeholders = stakeholders.length
  const activeStakeholders = stakeholders.filter(s => s.status === 'active').length
  const criticalStakeholders = stakeholders.filter(s => s.influence === 'critical').length
  const overdueContacts = stakeholders.filter(s => getDaysUntilContact(s.nextContact) < 0).length

  return (
    <ProtectedRoute>
             <Navigation />
       <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
         {/* Page Title */}
         <div className="flex justify-between items-center mb-8">
           <div>
             <h1 className="text-2xl font-light text-gray-900 mb-2">Stakeholder Management</h1>
             <p className="text-gray-600">Manage relationships with investors, customers, employees, and other stakeholders</p>
           </div>
           <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center space-x-2">
             <Plus className="w-5 h-5" />
             <span>New Stakeholder</span>
           </button>
         </div>
         
         {/* Stakeholder Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Stakeholders</p>
                <p className="text-2xl font-bold text-gray-900">{totalStakeholders}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Stakeholders</p>
                <p className="text-2xl font-bold text-gray-900">{activeStakeholders}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                <UserCheck className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Critical Influence</p>
                <p className="text-2xl font-bold text-gray-900">{criticalStakeholders}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-red-600 rounded-xl flex items-center justify-center">
                <Target className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Overdue Contacts</p>
                <p className="text-2xl font-bold text-gray-900">{overdueContacts}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter Stakeholders</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Search stakeholders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />

            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              <option value="">All Types</option>
              {stakeholderTypes.map(type => (
                <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Stakeholders Table */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stakeholder
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type & Organization
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Influence & Engagement
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact Schedule
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredStakeholders.map((stakeholder) => (
                  <tr key={stakeholder.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-green-500 rounded-lg flex items-center justify-center">
                          <Users className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{stakeholder.name}</div>
                          <div className="text-sm text-gray-500">{stakeholder.position}</div>
                          <div className="text-sm text-gray-400">{stakeholder.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{stakeholder.organization}</div>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(stakeholder.type)}`}>
                        {stakeholder.type.charAt(0).toUpperCase() + stakeholder.type.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getInfluenceColor(stakeholder.influence)}`}>
                          {stakeholder.influence.charAt(0).toUpperCase() + stakeholder.influence.slice(1)} Influence
                        </span>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getEngagementColor(stakeholder.engagement)}`}>
                          {stakeholder.engagement.charAt(0).toUpperCase() + stakeholder.engagement.slice(1)} Engagement
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        <span className={getContactStatusColor(stakeholder.nextContact)}>
                          {getDaysUntilContact(stakeholder.nextContact) < 0 
                            ? `${Math.abs(getDaysUntilContact(stakeholder.nextContact))} days overdue`
                            : `${getDaysUntilContact(stakeholder.nextContact)} days until contact`
                          }
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Next: {stakeholder.nextContact.toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button className="text-blue-600 hover:text-blue-700 transition-colors p-1 rounded hover:bg-blue-50" title="View details">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="text-green-600 hover:text-green-700 transition-colors p-1 rounded hover:bg-green-50" title="Send message">
                          <MessageCircle className="w-4 h-4" />
                        </button>
                        <button className="text-purple-600 hover:text-purple-700 transition-colors p-1 rounded hover:bg-purple-50" title="Edit stakeholder">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="text-red-600 hover:text-red-700 transition-colors p-1 rounded hover:bg-red-50" title="Delete stakeholder">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredStakeholders.length === 0 && (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No stakeholders found</h3>
              <p className="text-gray-500">Try adjusting your filters or add a new stakeholder.</p>
            </div>
          )}
        </div>
      </main>
    </ProtectedRoute>
  )
}
