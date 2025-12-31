'use client'

import React, { useState } from 'react'
import { Download, Loader } from 'lucide-react'
import { api } from '@/lib/auth-context'
import { useToast } from '@/lib/toast-context'

interface BulkDownloadButtonProps {
  selectedFileIds: number[]
  disabled?: boolean
  className?: string
}

interface DownloadInfo {
  validation: {
    valid: boolean
    error?: string
    fileCount: number
    totalSize: number
    estimatedZipSize: number
  }
  summary: {
    totalFiles: number
    totalSizeGB: string
    estimatedZipSizeGB: string
  }
}

export default function BulkDownloadButton({
  selectedFileIds,
  disabled = false,
  className = ''
}: BulkDownloadButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [showInfo, setShowInfo] = useState(false)
  const [downloadInfo, setDownloadInfo] = useState<DownloadInfo | null>(null)
  const { showSuccess, showError } = useToast()

  const checkDownloadInfo = async () => {
    try {
      setIsLoading(true)
      const response = await api.post('/api/files/bulk/download/info', {
        fileIds: selectedFileIds
      })

      setDownloadInfo(response.data)
      setShowInfo(true)
    } catch (error: any) {
      showError(error.response?.data?.error || 'Failed to get download info')
    } finally {
      setIsLoading(false)
    }
  }

  const startDownload = async () => {
    try {
      setIsLoading(true)

      // Use fetch API with proper authentication headers
      const token = localStorage.getItem('token')
      if (!token) {
        showError('Authentication required. Please log in again.')
        return
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/files/bulk/download`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          fileIds: selectedFileIds
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Download failed' }))
        throw new Error(errorData.error || `HTTP ${response.status}`)
      }

      // Get the filename from response headers
      const contentDisposition = response.headers.get('content-disposition')
      let filename = `ByteCloud_Download_${new Date().toISOString().slice(0, 10)}.zip`

      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/)
        if (filenameMatch) {
          filename = filenameMatch[1]
        }
      }

      // Create blob and download
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)

      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.style.display = 'none'

      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)

      window.URL.revokeObjectURL(url)

      showSuccess(`Download started: ${filename}`)
      setShowInfo(false)
    } catch (error: any) {
      console.error('Download error:', error)
      showError(error.message || 'Failed to start download')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownloadClick = async () => {
    if (selectedFileIds.length === 0) {
      showError('No files selected')
      return
    }

    if (selectedFileIds.length === 1) {
      // For single file, use direct download
      try {
        const token = localStorage.getItem('token')
        const downloadUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/files/${selectedFileIds[0]}/download?token=${encodeURIComponent(token || '')}`

        const link = document.createElement('a')
        link.href = downloadUrl
        link.target = '_blank'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        showSuccess('Starting file download...')
      } catch (error: any) {
        showError('Failed to start download')
      }
      return
    }

    // For multiple files, check info first
    await checkDownloadInfo()
  }

  if (selectedFileIds.length === 0) {
    return null
  }

  return (
    <div className="relative">
      <button
        onClick={handleDownloadClick}
        disabled={disabled || isLoading}
        className={`
          inline-flex items-center px-4 py-2 text-sm font-medium rounded-md
          ${disabled || isLoading
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-green-600 hover:bg-green-700 text-white'
          }
          transition-colors duration-200 ${className}
        `}
      >
        {isLoading ? (
          <Loader className="w-4 h-4 mr-2 animate-spin" />
        ) : (
          <Download className="w-4 h-4 mr-2" />
        )}
        {selectedFileIds.length === 1
          ? 'Download'
          : `Download (${selectedFileIds.length})`
        }
      </button>

      {/* Download Info Modal */}
      {showInfo && downloadInfo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Bulk Download Info</h3>

            {downloadInfo.validation.valid ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Files:</span>
                    <div className="font-medium">{downloadInfo.summary.totalFiles}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Total Size:</span>
                    <div className="font-medium">{downloadInfo.summary.totalSizeGB} GB</div>
                  </div>
                  <div>
                    <span className="text-gray-600">ZIP Size:</span>
                    <div className="font-medium">{downloadInfo.summary.estimatedZipSizeGB} GB</div>
                  </div>
                </div>

                <div className="bg-blue-50 p-3 rounded-md">
                  <p className="text-sm text-blue-800">
                    Your files will be downloaded as a ZIP archive. Large downloads may take several minutes.
                  </p>
                </div>

                <div className="flex space-x-3 pt-3">
                  <button
                    onClick={startDownload}
                    disabled={isLoading}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
                  >
                    {isLoading ? (
                      <>
                        <Loader className="w-4 h-4 mr-2 animate-spin inline" />
                        Starting...
                      </>
                    ) : (
                      'Start Download'
                    )}
                  </button>
                  <button
                    onClick={() => setShowInfo(false)}
                    className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-md text-sm font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <p className="text-red-800 text-sm">
                    {downloadInfo.validation.error}
                  </p>
                </div>
                <button
                  onClick={() => setShowInfo(false)}
                  className="w-full bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-md text-sm font-medium"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}