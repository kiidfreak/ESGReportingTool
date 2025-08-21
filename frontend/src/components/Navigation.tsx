"use client"

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '../contexts/AuthContext'
import { 
  Menu, 
  X, 
  BarChart3, 
  FileText, 
  Users, 
  Settings, 
  Building2, 
  Upload, 
  Target, 
  Sparkles, 
  Shield, 
  Crown,
  LogOut,
  User,
  ChevronDown
} from 'lucide-react'
import { usePathname } from 'next/navigation'

export default function Navigation() {
  const { user, company, isAdmin, isCompanyAdmin, isCompanyUser, logout } = useAuth()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const pathname = usePathname()

  const getNavigationItems = () => {
    if (isAdmin) {
      return [
        { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
        { name: 'Companies', href: '/admin/companies', icon: Building2 },
        { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
        { name: 'Users', href: '/admin/users', icon: Users },
        { name: 'Settings', href: '/admin/settings', icon: Settings },
      ]
    } else if (isCompanyAdmin) {
      return [
        { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
        { name: 'Data Import', href: '/data-import', icon: Upload },
        { name: 'ESG Metrics', href: '/metrics', icon: Target },
        { name: 'Analytics', href: '/analytics', icon: BarChart3 },
        { name: 'AI Reports', href: '/reports/ai-generator', icon: Sparkles },
        { name: 'Compliance', href: '/compliance', icon: Shield },
        { name: 'Stakeholders', href: '/stakeholders', icon: Users },
      ]
    } else {
      return [
        { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
        { name: 'Data Import', href: '/data-import', icon: Upload },
        { name: 'ESG Metrics', href: '/metrics', icon: Target },
        { name: 'Analytics', href: '/analytics', icon: BarChart3 },
        { name: 'AI Reports', href: '/reports/ai-generator', icon: Sparkles },
        { name: 'Compliance', href: '/compliance', icon: Shield },
        { name: 'Stakeholders', href: '/stakeholders', icon: Users },
      ]
    }
  }

  const navigation = getNavigationItems()

  const isActiveTab = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard'
    }
    return pathname.startsWith(href)
  }

  const handleLogout = () => {
    logout()
    setIsUserMenuOpen(false)
  }

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link href="/dashboard" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                {isAdmin ? <Crown className="w-6 h-6 text-white" /> : <Building2 className="w-6 h-6 text-white" />}
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-light text-gray-900">
                  {isAdmin ? 'CarbonCorp Admin' : 'CarbonCorp ESG'}
                </h1>
                <p className="text-xs text-gray-500">
                  {isAdmin ? 'Platform Administration' : company?.name || 'ESG Platform'}
                </p>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActiveTab(item.href)
                    ? 'bg-gray-100 text-gray-900'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <item.icon className={`w-4 h-4 ${isActiveTab(item.href) ? 'text-gray-700' : 'text-gray-500'}`} />
                <span>{item.name}</span>
              </Link>
            ))}
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center space-x-3 p-2 rounded-md hover:bg-gray-50 transition-colors"
              >
                <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-medium text-sm">
                    {user?.name?.charAt(0) || 'U'}
                  </span>
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                  <p className="text-xs text-gray-500">
                    {isAdmin ? 'Administrator' : company?.name || 'Company User'}
                  </p>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg border border-gray-200 py-2 z-50 shadow-sm">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                    <p className="text-sm text-gray-500">{user?.email}</p>
                    {company && (
                      <p className="text-xs text-gray-400 mt-1">{company.name}</p>
                    )}
                  </div>
                  
                  <div className="py-1">
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-3 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-4 py-2 space-y-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center space-x-3 px-4 py-3 rounded-md text-sm font-medium transition-colors ${
                  isActiveTab(item.href)
                    ? 'bg-gray-100 text-gray-900'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <item.icon className={`w-4 h-4 ${isActiveTab(item.href) ? 'text-gray-700' : 'text-gray-500'}`} />
                <span>{item.name}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  )
}
