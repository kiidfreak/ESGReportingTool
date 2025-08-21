"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

export interface User {
  id: string
  email: string
  name: string
  role: 'admin' | 'company_admin' | 'company_user'
  companyId?: string
  companyName?: string
  permissions: string[]
  avatar?: string
  lastLogin: Date
  isActive: boolean
}

export interface Company {
  id: string
  name: string
  industry: string
  size: 'startup' | 'sme' | 'enterprise' | 'multinational'
  region: string
  subscription: 'free' | 'basic' | 'professional' | 'enterprise'
  status: 'active' | 'inactive' | 'suspended'
  createdAt: Date
  adminUsers: string[]
  maxUsers: number
}

export interface AuthState {
  user: User | null
  company: Company | null
  isAuthenticated: boolean
  isLoading: boolean
  isAdmin: boolean
  isCompanyAdmin: boolean
  isCompanyUser: boolean
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string, companyId?: string) => Promise<{ success: boolean; message: string }>
  logout: () => void
  registerCompany: (companyData: Omit<Company, 'id' | 'createdAt' | 'adminUsers' | 'status'>) => Promise<{ success: boolean; message: string }>
  registerUser: (userData: Omit<User, 'id' | 'lastLogin' | 'isActive'>, companyId?: string) => Promise<{ success: boolean; message: string }>
  updateProfile: (updates: Partial<User>) => Promise<{ success: boolean; message: string }>
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; message: string }>
  refreshToken: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    company: null,
    isAuthenticated: false,
    isLoading: true,
    isAdmin: false,
    isCompanyAdmin: false,
    isCompanyUser: false
  })

  // Sample admin user
  const sampleAdminUser: User = {
    id: 'admin-1',
    email: 'admin@carboncorp.com',
    name: 'System Administrator',
    role: 'admin',
    permissions: ['*'], // All permissions
    lastLogin: new Date(),
    isActive: true
  }

  // Sample company
  const sampleCompany: Company = {
    id: 'company-1',
    name: 'EcoTech Solutions',
    industry: 'Technology',
    size: 'enterprise',
    region: 'North America',
    subscription: 'enterprise',
    status: 'active',
    createdAt: new Date('2023-01-15'),
    adminUsers: ['user-1'],
    maxUsers: 100
  }

  // Sample company admin user
  const sampleCompanyAdmin: User = {
    id: 'user-1',
    email: 'ceo@ecotech.com',
    name: 'Sarah Johnson',
    role: 'company_admin',
    companyId: 'company-1',
    companyName: 'EcoTech Solutions',
    permissions: ['company_manage', 'user_manage', 'data_view', 'data_edit', 'reports_generate'],
    lastLogin: new Date(),
    isActive: true
  }

  // Sample company user
  const sampleCompanyUser: User = {
    id: 'user-2',
    email: 'analyst@ecotech.com',
    name: 'Mike Chen',
    role: 'company_user',
    companyId: 'company-1',
    companyName: 'EcoTech Solutions',
    permissions: ['data_view', 'reports_view'],
    lastLogin: new Date(),
    isActive: true
  }

  // Check if user has permission
  const hasPermission = (permission: string): boolean => {
    if (!authState.user) return false
    if (authState.user.permissions.includes('*')) return true
    return authState.user.permissions.includes(permission)
  }

  // Login function
  const login = async (email: string, password: string, companyId?: string): Promise<{ success: boolean; message: string }> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }))

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000))

      let user: User | null = null
      let company: Company | null = null

      // Check for admin login
      if (email === 'admin@carboncorp.com' && password === 'admin123') {
        user = sampleAdminUser
        company = null
      }
      // Check for company admin login
      else if (email === 'ceo@ecotech.com' && password === 'ceo123') {
        user = sampleCompanyAdmin
        company = sampleCompany
      }
      // Check for company user login
      else if (email === 'analyst@ecotech.com' && password === 'analyst123') {
        user = sampleCompanyUser
        company = sampleCompany
      }
      // Check for new company login (demo)
      else if (email === 'demo@company.com' && password === 'demo123') {
        const newCompany: Company = {
          id: 'company-demo',
          name: 'Demo Company',
          industry: 'Technology',
          size: 'startup',
          region: 'Europe',
          subscription: 'free',
          status: 'active',
          createdAt: new Date(),
          adminUsers: ['user-demo'],
          maxUsers: 5
        }
        
        const newUser: User = {
          id: 'user-demo',
          email: 'demo@company.com',
          name: 'Demo User',
          role: 'company_admin',
          companyId: 'company-demo',
          companyName: 'Demo Company',
          permissions: ['company_manage', 'user_manage', 'data_view', 'data_edit', 'reports_generate'],
          lastLogin: new Date(),
          isActive: true
        }
        
        user = newUser
        company = newCompany
      }
      else {
        throw new Error('Invalid credentials')
      }

      // Store in localStorage
      localStorage.setItem('user', JSON.stringify(user))
      if (company) {
        localStorage.setItem('company', JSON.stringify(company))
      }

      // Update state
      setAuthState({
        user,
        company,
        isAuthenticated: true,
        isLoading: false,
        isAdmin: user.role === 'admin',
        isCompanyAdmin: user.role === 'company_admin',
        isCompanyUser: user.role === 'company_user'
      })

      return { success: true, message: 'Login successful' }
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }))
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Login failed' 
      }
    }
  }

  // Logout function
  const logout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('company')
    localStorage.removeItem('token')
    
    setAuthState({
      user: null,
      company: null,
      isAuthenticated: false,
      isLoading: false,
      isAdmin: false,
      isCompanyAdmin: false,
      isCompanyUser: false
    })
  }

  // Register company function
  const registerCompany = async (companyData: Omit<Company, 'id' | 'createdAt' | 'adminUsers' | 'status'>): Promise<{ success: boolean; message: string }> => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      const newCompany: Company = {
        ...companyData,
        id: `company-${Date.now()}`,
        createdAt: new Date(),
        adminUsers: [],
        status: 'active'
      }

      return { success: true, message: 'Company registered successfully' }
    } catch (error) {
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Company registration failed' 
      }
    }
  }

  // Register user function
  const registerUser = async (userData: Omit<User, 'id' | 'lastLogin' | 'isActive'>, companyId?: string): Promise<{ success: boolean; message: string }> => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const newUser: User = {
        ...userData,
        id: `user-${Date.now()}`,
        lastLogin: new Date(),
        isActive: true
      }

      return { success: true, message: 'User registered successfully' }
    } catch (error) {
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'User registration failed' 
      }
    }
  }

  // Update profile function
  const updateProfile = async (updates: Partial<User>): Promise<{ success: boolean; message: string }> => {
    try {
      if (!authState.user) throw new Error('No user logged in')

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const updatedUser = { ...authState.user, ...updates }
      localStorage.setItem('user', JSON.stringify(updatedUser))
      
      setAuthState(prev => ({ ...prev, user: updatedUser }))

      return { success: true, message: 'Profile updated successfully' }
    } catch (error) {
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Profile update failed' 
      }
    }
  }

  // Change password function
  const changePassword = async (currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> => {
    try {
      if (!authState.user) throw new Error('No user logged in')

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      return { success: true, message: 'Password changed successfully' }
    } catch (error) {
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Password change failed' 
      }
    }
  }

  // Refresh token function
  const refreshToken = async (): Promise<void> => {
    try {
      // Simulate token refresh
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // In a real app, this would call the API to refresh the JWT token
      console.log('Token refreshed')
    } catch (error) {
      console.error('Token refresh failed:', error)
      logout()
    }
  }

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = () => {
      try {
        const storedUser = localStorage.getItem('user')
        const storedCompany = localStorage.getItem('company')

        if (storedUser) {
          const user: User = JSON.parse(storedUser)
          const company: Company | null = storedCompany ? JSON.parse(storedCompany) : null

          setAuthState({
            user,
            company,
            isAuthenticated: true,
            isLoading: false,
            isAdmin: user.role === 'admin',
            isCompanyAdmin: user.role === 'company_admin',
            isCompanyUser: user.role === 'company_user'
          })
        } else {
          setAuthState(prev => ({ ...prev, isLoading: false }))
        }
      } catch (error) {
        console.error('Auth check failed:', error)
        logout()
      }
    }

    checkAuth()
  }, [])

  // Auto-refresh token every 14 minutes (assuming 15-minute token expiry)
  useEffect(() => {
    if (authState.isAuthenticated) {
      const interval = setInterval(refreshToken, 14 * 60 * 1000)
      return () => clearInterval(interval)
    }
  }, [authState.isAuthenticated])

  const value: AuthContextType = {
    ...authState,
    login,
    logout,
    registerCompany,
    registerUser,
    updateProfile,
    changePassword,
    refreshToken
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// Permission hook
export const usePermissions = () => {
  const { user } = useAuth()
  
  return {
    hasPermission: (permission: string): boolean => {
      if (!user) return false
      if (user.permissions.includes('*')) return true
      return user.permissions.includes(permission)
    },
    hasAnyPermission: (permissions: string[]): boolean => {
      if (!user) return false
      if (user.permissions.includes('*')) return true
      return permissions.some(permission => user.permissions.includes(permission))
    },
    hasAllPermissions: (permissions: string[]): boolean => {
      if (!user) return false
      if (user.permissions.includes('*')) return true
      return permissions.every(permission => user.permissions.includes(permission))
    }
  }
}
