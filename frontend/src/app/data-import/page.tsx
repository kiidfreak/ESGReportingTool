"use client"

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import ProtectedRoute from '../../components/ProtectedRoute'
import Navigation from '../../components/Navigation'
import { 
  Upload, 
  FileText, 
  BarChart3, 
  CheckCircle, 
  AlertCircle, 
  X, 
  Download,
  Eye,
  Trash2,
  RefreshCw,
  Sparkles
} from 'lucide-react'

interface ImportTemplate {
  id: string
  name: string
  description: string
  fields: string[]
}

interface ImportResult {
  imported: number
  skipped: number
  errors: any[]
  totalRecords: number
}

export default function DataImportPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<string>('')
  const [isUploading, setIsUploading] = useState(false)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [previewData, setPreviewData] = useState<any[]>([])
  const [validationErrors, setValidationErrors] = useState<string[]>([])

  // Sample templates
  const templates: ImportTemplate[] = [
    {
      id: 'default',
      name: 'Default ESG Template',
      description: 'Standard template for ESG data import with value, unit, and notes',
      fields: ['value', 'unit', 'notes']
    },
    {
      id: 'simple',
      name: 'Simple Values Template',
      description: 'Basic template for importing just metric values',
      fields: ['value']
    },
    {
      id: 'comprehensive',
      name: 'Comprehensive ESG Template',
      description: 'Full ESG template with all fields including metadata',
      fields: ['value', 'unit', 'notes', 'dataQuality', 'facility', 'reportingPeriod']
    }
  ]

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setSelectedFile(acceptedFiles[0])
      setImportResult(null)
      setValidationErrors([])
      setPreviewData([])
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    multiple: false
  })

  const handleFileUpload = async () => {
    if (!selectedFile || !selectedTemplate) return

    setIsUploading(true)
    setImportResult(null)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('template', selectedTemplate)

      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:3001/api/data-import/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      })

      const result = await response.json()

      if (response.ok) {
        setImportResult(result.data)
        // Show success message
      } else {
        setValidationErrors([result.error])
      }
    } catch (error) {
      setValidationErrors(['Upload failed. Please try again.'])
    } finally {
      setIsUploading(false)
    }
  }

  const handlePreview = async () => {
    if (!selectedFile) return

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('template', selectedTemplate)
      formData.append('validateOnly', 'true')

      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:3001/api/data-import/bulk', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      })

      const result = await response.json()

      if (response.ok) {
        setPreviewData(result.data.validRecords || [])
        setValidationErrors(result.data.invalidRecords || [])
      } else {
        setValidationErrors([result.error])
      }
    } catch (error) {
      setValidationErrors(['Preview failed. Please try again.'])
    }
  }

  const removeFile = () => {
    setSelectedFile(null)
    setImportResult(null)
    setPreviewData([])
    setValidationErrors([])
  }

  const downloadTemplate = (template: ImportTemplate) => {
    // This would generate and download a template file
    console.log('Downloading template:', template.name)
  }

  return (
    <ProtectedRoute>
             <Navigation />
       <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
         {/* Page Title */}
         <div className="mb-8 pt-8 px-8">
           <h1 className="text-2xl font-light text-gray-900 mb-2">Data Import</h1>
           <p className="text-gray-600">Upload and transform your ESG data into actionable insights</p>
         </div>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Welcome Section */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-xl p-8 mb-8 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">Import ESG Data</h2>
                <p className="text-blue-100">
                  Upload your ESG data files and transform them into actionable insights. 
                  Support for Excel, CSV, and automated validation.
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <div className="text-3xl font-bold">3</div>
                  <div className="text-blue-100 text-sm">File Formats</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold">100%</div>
                  <div className="text-blue-100 text-sm">Validation</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Import Interface */}
            <div className="lg:col-span-2 space-y-6">
              {/* File Upload Area */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                  <Upload className="w-5 h-5 mr-2 text-blue-600" />
                  Upload ESG Data File
                </h3>

                {/* Drop Zone */}
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${
                    isDragActive
                      ? 'border-blue-400 bg-blue-50'
                      : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
                  }`}
                >
                  <input {...getInputProps()} />
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  {isDragActive ? (
                    <p className="text-blue-600 font-medium">Drop the file here...</p>
                  ) : (
                    <div>
                      <p className="text-gray-600 mb-2">
                        Drag and drop your ESG data file here, or click to browse
                      </p>
                      <p className="text-sm text-gray-500">
                        Supports CSV, Excel (.xlsx, .xls) files up to 10MB
                      </p>
                    </div>
                  )}
                </div>

                {/* Selected File Display */}
                {selectedFile && (
                  <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <FileText className="w-5 h-5 text-green-600" />
                        <div>
                          <p className="font-medium text-green-800">{selectedFile.name}</p>
                          <p className="text-sm text-green-600">
                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={removeFile}
                        className="text-green-600 hover:text-green-800 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Template Selection */}
                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Import Template
                  </label>
                  <select
                    value={selectedTemplate}
                    onChange={(e) => setSelectedTemplate(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  >
                    <option value="">Select a template...</option>
                    {templates.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex space-x-4">
                  <button
                    onClick={handlePreview}
                    disabled={!selectedFile || !selectedTemplate}
                    className="flex-1 bg-gray-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-gray-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    <Eye className="w-5 h-5" />
                    <span>Preview Data</span>
                  </button>
                  <button
                    onClick={handleFileUpload}
                    disabled={!selectedFile || !selectedTemplate || isUploading}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {isUploading ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-5 h-5" />
                        <span>Import Data</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Import Results */}
              {importResult && (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-8">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
                    Import Results
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{importResult.imported}</div>
                      <div className="text-sm text-green-700">Records Imported</div>
                    </div>
                    <div className="text-center p-4 bg-yellow-50 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">{importResult.skipped}</div>
                      <div className="text-sm text-yellow-700">Records Skipped</div>
                    </div>
                    <div className="text-center p-4 bg-red-50 rounded-lg">
                      <div className="text-2xl font-bold text-red-600">{importResult.errors.length}</div>
                      <div className="text-sm text-red-700">Errors</div>
                    </div>
                  </div>

                  {importResult.errors.length > 0 && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <h4 className="font-medium text-red-800 mb-2">Import Errors:</h4>
                      <ul className="text-sm text-red-700 space-y-1">
                        {importResult.errors.map((error, index) => (
                          <li key={index}>• {error}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Data Preview */}
              {previewData.length > 0 && (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-8">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <Eye className="w-5 h-5 mr-2 text-blue-600" />
                    Data Preview
                  </h3>
                  
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          {templates.find(t => t.id === selectedTemplate)?.fields.map((field) => (
                            <th key={field} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              {field}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {previewData.slice(0, 5).map((row, index) => (
                          <tr key={index}>
                            {templates.find(t => t.id === selectedTemplate)?.fields.map((field) => (
                              <td key={field} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {row[field] || '-'}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  {previewData.length > 5 && (
                    <p className="text-sm text-gray-600 mt-4 text-center">
                      Showing first 5 rows of {previewData.length} total records
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Right Column - Templates & Help */}
            <div className="space-y-6">
              {/* Available Templates */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100/50 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-blue-600" />
                  Available Templates
                </h3>
                
                <div className="space-y-4">
                  {templates.map((template) => (
                    <div key={template.id} className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-2">{template.name}</h4>
                      <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="text-xs text-gray-500">
                          Fields: {template.fields.join(', ')}
                        </div>
                        <button
                          onClick={() => downloadTemplate(template)}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center space-x-1"
                        >
                          <Download className="w-4 h-4" />
                          <span>Download</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Import Tips */}
              <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Sparkles className="w-5 h-5 mr-2 text-green-600" />
                  Import Tips
                </h3>
                
                <ul className="text-sm text-gray-700 space-y-2">
                  <li>• Ensure your data matches the selected template format</li>
                  <li>• Use consistent date formats (YYYY-MM-DD recommended)</li>
                  <li>• Include headers in your CSV/Excel files</li>
                  <li>• Validate data quality before importing</li>
                  <li>• Check for required fields based on your ESG framework</li>
                </ul>
              </div>

              {/* Validation Errors */}
              {validationErrors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-red-800 mb-4 flex items-center">
                    <AlertCircle className="w-5 h-5 mr-2 text-red-600" />
                    Validation Issues
                  </h3>
                  
                  <ul className="text-sm text-red-700 space-y-2">
                    {validationErrors.map((error, index) => (
                      <li key={index}>• {error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
