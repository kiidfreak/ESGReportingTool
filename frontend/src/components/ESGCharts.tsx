"use client"

import { useState } from 'react'
import { 
  BarChart3, 
  TrendingUp, 
  PieChart, 
  Activity, 
  Target, 
  Globe,
  Leaf,
  Users,
  Shield,
  Zap
} from 'lucide-react'

interface ESGData {
  category: string
  value: number
  target: number
  unit: string
  trend: 'up' | 'down' | 'stable'
  change: number
}

interface ChartData {
  name: string
  value: number
  color: string
}

export function ESGOverviewCards() {
  const [selectedPeriod, setSelectedPeriod] = useState('2024')
  
  const metrics = [
    {
      title: 'Carbon Footprint',
      value: '2,847',
      unit: 'tCO2e',
      change: -12.5,
      trend: 'down' as const,
      icon: Leaf,
      color: 'from-green-500 to-emerald-600',
      target: 3000
    },
    {
      title: 'Energy Efficiency',
      value: '87.3',
      unit: '%',
      change: 5.2,
      trend: 'up' as const,
      icon: Zap,
      color: 'from-blue-500 to-cyan-600',
      target: 90
    },
    {
      title: 'Water Consumption',
      value: '15,420',
      unit: 'm³',
      change: -8.1,
      trend: 'down' as const,
      icon: Globe,
      color: 'from-cyan-500 to-blue-600',
      target: 18000
    },
    {
      title: 'Waste Diversion',
      value: '92.1',
      unit: '%',
      change: 3.4,
      trend: 'up' as const,
      icon: Activity,
      color: 'from-purple-500 to-pink-600',
      target: 95
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {metrics.map((metric) => (
        <div key={metric.title} className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className={`w-12 h-12 bg-gradient-to-r ${metric.color} rounded-xl flex items-center justify-center shadow-lg`}>
              <metric.icon className="w-6 h-6 text-white" />
            </div>
            <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-sm font-medium ${
              metric.trend === 'up' ? 'bg-green-100 text-green-800' :
              metric.trend === 'down' ? 'bg-red-100 text-red-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              <TrendingUp className={`w-4 h-4 ${metric.trend === 'down' ? 'rotate-180' : ''}`} />
              <span>{Math.abs(metric.change)}%</span>
            </div>
          </div>
          
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{metric.title}</h3>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-bold text-gray-900">{metric.value}</span>
            <span className="text-lg text-gray-600">{metric.unit}</span>
          </div>
          
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
              <span>Target</span>
              <span>Current</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full bg-gradient-to-r ${metric.color}`}
                style={{ width: `${Math.min((parseFloat(metric.value) / metric.target) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function MaterialityMatrix() {
  const materialityData = [
    { stakeholder: 'Investors', business: 4.8, sustainability: 4.9, color: 'bg-blue-500' },
    { stakeholder: 'Customers', business: 4.2, sustainability: 4.5, color: 'bg-green-500' },
    { stakeholder: 'Employees', business: 3.8, sustainability: 4.2, color: 'bg-purple-500' },
    { stakeholder: 'Regulators', business: 3.5, sustainability: 4.8, color: 'bg-red-500' },
    { stakeholder: 'Suppliers', business: 3.2, sustainability: 3.8, color: 'bg-orange-500' },
    { stakeholder: 'Communities', business: 2.8, sustainability: 4.1, color: 'bg-teal-500' }
  ]

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-8">
      <div className="flex items-center mb-6">
        <Target className="w-6 h-6 text-blue-600 mr-3" />
        <h3 className="text-xl font-bold text-gray-900">Materiality Assessment Matrix</h3>
      </div>
      
      <div className="relative">
        {/* Matrix Grid */}
        <div className="grid grid-cols-6 gap-2 mb-4">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="text-xs text-gray-500 text-center">
              {i + 1}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-6 gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="text-xs text-gray-500 text-right pr-2 flex items-center justify-end h-8">
              {6 - i}
            </div>
          ))}
          
          {Array.from({ length: 36 }, (_, i) => {
            const row = Math.floor(i / 6)
            const col = i % 6
            const y = 6 - row
            const x = col + 1
            
            return (
              <div
                key={i}
                className="w-8 h-8 border border-gray-200 rounded flex items-center justify-center text-xs text-gray-400"
              >
                {y},{x}
              </div>
            )
          })}
        </div>
        
        {/* Data Points */}
        <div className="absolute inset-0 pointer-events-none">
          {materialityData.map((item, index) => (
            <div
              key={item.stakeholder}
              className="absolute w-4 h-4 rounded-full border-2 border-white shadow-lg flex items-center justify-center"
              style={{
                left: `${(item.business - 1) * 16.67}%`,
                top: `${(6 - item.sustainability) * 16.67}%`,
                transform: 'translate(-50%, -50%)'
              }}
            >
              <div className={`w-3 h-3 rounded-full ${item.color}`} />
            </div>
          ))}
        </div>
        
        {/* Legend */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-4">
          {materialityData.map((item) => (
            <div key={item.stakeholder} className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${item.color}`} />
              <span className="text-sm text-gray-700">{item.stakeholder}</span>
            </div>
          ))}
        </div>
        
        {/* Axis Labels */}
        <div className="mt-4 text-center text-sm text-gray-600">
          <p>Business Impact (1-5 scale)</p>
          <p className="mt-2">Sustainability Impact (1-5 scale)</p>
        </div>
      </div>
    </div>
  )
}

export function ESGPerformanceChart() {
  const [selectedMetric, setSelectedMetric] = useState('emissions')
  
  const performanceData = {
    emissions: [
      { year: '2020', scope1: 3200, scope2: 1800, scope3: 4200 },
      { year: '2021', scope1: 3100, scope2: 1750, scope3: 4100 },
      { year: '2022', scope1: 2950, scope2: 1680, scope3: 3950 },
      { year: '2023', scope1: 2847, scope2: 1620, scope3: 3840 },
      { year: '2024', scope1: 2700, scope2: 1580, scope3: 3750 }
    ],
    energy: [
      { year: '2020', renewable: 15, fossil: 85 },
      { year: '2021', renewable: 18, fossil: 82 },
      { year: '2022', renewable: 22, fossil: 78 },
      { year: '2023', renewable: 26, fossil: 74 },
      { year: '2024', renewable: 31, fossil: 69 }
    ],
    water: [
      { year: '2020', consumption: 18500, efficiency: 78 },
      { year: '2021', consumption: 17800, efficiency: 81 },
      { year: '2022', consumption: 17200, efficiency: 83 },
      { year: '2023', consumption: 16500, efficiency: 85 },
      { year: '2024', consumption: 15420, efficiency: 87 }
    ]
  }

  const metrics = [
    { id: 'emissions', name: 'Carbon Emissions', icon: Leaf, color: 'from-green-500 to-emerald-600' },
    { id: 'energy', name: 'Energy Mix', icon: Zap, color: 'from-blue-500 to-cyan-600' },
    { id: 'water', name: 'Water Management', icon: Globe, color: 'from-cyan-500 to-blue-600' }
  ]

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900">ESG Performance Trends</h3>
        <div className="flex space-x-2">
          {metrics.map((metric) => (
            <button
              key={metric.id}
              onClick={() => setSelectedMetric(metric.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                selectedMetric === metric.id
                  ? 'bg-gradient-to-r text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              } ${metric.color}`}
            >
              <metric.icon className="w-4 h-4 inline mr-2" />
              {metric.name}
            </button>
          ))}
        </div>
      </div>
      
      <div className="h-80 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <BarChart3 className="w-12 h-12 text-white" />
          </div>
          <h4 className="text-lg font-semibold text-gray-900 mb-2">
            {metrics.find(m => m.id === selectedMetric)?.name} Performance
          </h4>
          <p className="text-gray-600">
            Interactive chart showing {selectedMetric} trends over the past 5 years
          </p>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {performanceData[selectedMetric as keyof typeof performanceData].map((data, index) => (
              <div key={index} className="text-center">
                <div className="text-sm font-medium text-gray-900">{data.year}</div>
                <div className="text-xs text-gray-600">
                  {Object.entries(data).slice(1).map(([key, value]) => (
                    <div key={key}>{key}: {value}</div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function ComplianceDashboard() {
  const complianceData = [
    { framework: 'CSRD/ESRS', status: 'compliant', score: 94, requirements: 45, completed: 42 },
    { framework: 'ISSB Standards', status: 'warning', score: 87, requirements: 38, completed: 33 },
    { framework: 'GRI Standards', status: 'compliant', score: 91, requirements: 52, completed: 47 },
    { framework: 'NSE Kenya', status: 'compliant', score: 96, requirements: 28, completed: 27 }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'bg-green-100 text-green-800 border-green-200'
      case 'warning': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'non-compliant': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-8">
      <div className="flex items-center mb-6">
        <Shield className="w-6 h-6 text-blue-600 mr-3" />
        <h3 className="text-xl font-bold text-gray-900">Compliance Dashboard</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {complianceData.map((framework) => (
          <div key={framework.framework} className="border border-gray-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-gray-900">{framework.framework}</h4>
              <span className={`px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(framework.status)}`}>
                {framework.status.charAt(0).toUpperCase() + framework.status.slice(1)}
              </span>
            </div>
            
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                  <span>Compliance Score</span>
                  <span>{framework.score}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      framework.score >= 90 ? 'bg-green-500' :
                      framework.score >= 80 ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${framework.score}%` }}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-gray-600">Requirements</div>
                  <div className="font-semibold text-gray-900">{framework.requirements}</div>
                </div>
                <div>
                  <div className="text-gray-600">Completed</div>
                  <div className="font-semibold text-gray-900">{framework.completed}</div>
                </div>
              </div>
              
              <div className="pt-2 border-t border-gray-200">
                <div className="text-xs text-gray-500">
                  {framework.requirements - framework.completed} requirements remaining
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function StakeholderEngagement() {
  const stakeholders = [
    { name: 'Investors', engagement: 92, satisfaction: 4.8, priority: 'High', color: 'bg-blue-500' },
    { name: 'Customers', engagement: 87, satisfaction: 4.6, priority: 'High', color: 'bg-green-500' },
    { name: 'Employees', engagement: 94, satisfaction: 4.7, priority: 'Medium', color: 'bg-purple-500' },
    { name: 'Suppliers', engagement: 78, satisfaction: 4.2, priority: 'Medium', color: 'bg-orange-500' },
    { name: 'Communities', engagement: 85, satisfaction: 4.5, priority: 'High', color: 'bg-teal-500' },
    { name: 'Regulators', engagement: 96, satisfaction: 4.9, priority: 'High', color: 'bg-red-500' }
  ]

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-8">
      <div className="flex items-center mb-6">
        <Users className="w-6 h-6 text-blue-600 mr-3" />
        <h3 className="text-xl font-bold text-gray-900">Stakeholder Engagement</h3>
      </div>
      
      <div className="space-y-4">
        {stakeholders.map((stakeholder) => (
          <div key={stakeholder.name} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
            <div className={`w-4 h-4 rounded-full ${stakeholder.color}`} />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900">{stakeholder.name}</h4>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  stakeholder.priority === 'High' ? 'bg-red-100 text-red-800' :
                  stakeholder.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {stakeholder.priority}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-gray-600">Engagement Rate</div>
                  <div className="font-semibold text-gray-900">{stakeholder.engagement}%</div>
                </div>
                <div>
                  <div className="text-gray-600">Satisfaction</div>
                  <div className="font-semibold text-gray-900">{stakeholder.satisfaction}/5.0</div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
