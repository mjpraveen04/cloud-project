'use client'

import React, { useState } from 'react'
import { Download, Loader, FolderDown } from 'lucide-react'
import { api } from '@/lib/auth-context'
import { useToast } from '@/lib/toast-context'

interface FolderDownloadButtonProps {
  folderId: number
  folderName: string
  disabled?: boolean
  className?: string
  variant?: 'button' | 'menu-item'
}

interface FolderDownloadInfo {
  folder: {
    id: number
    name: string
    access_level: string
  }
  validation: {
    valid: boolean
    error?: string
    fileCount: number
    totalSize: number
    estimatedZipSize: number
  }
  summary: {
    totalFiles: number
    totalSubfolders: number
    totalSizeGB: string
    estimatedZipSizeGB: string
  }
}

export default function FolderDownloadButton({
  folderId,
  folderName,
  disabled = false,
  className = '',
  variant = 'button'
}: FolderDownloadButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [showInfo, setShowInfo] = useState(false)
  const [downloadInfo, setDownloadInfo] = useState<FolderDownloadInfo | null>(null)
  const { showSuccess, showError } = useToast()

  const checkDownloadInfo = async () => {
    try {
      setIsLoading(true)
      const response = await api.get(`/api/folders/${folderId}/download/info`)

      setDownloadInfo(response.data)
      setShowInfo(true)
    } catch (error: any) {
      if (error.response?.status === 400 && error.response?.data?.error?.includes('No files found')) {
        showError('This folder is empty and cannot be downloaded')
      } else {
        showError(error.response?.data?.error || 'Failed to get folder info')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const startDownload = async () => {
    try {
      setIsLoading(true)

      const token = localStorage.getItem('token')
      if (!token) {
        showError('Authentication required. Please log in again.')
        return
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/folders/${folderId}/download`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Download failed' }))
        throw new Error(errorData.error || `HTTP ${response.status}`)
      }

      // Get the filename from response headers
      const contentDisposition = response.headers.get('content-disposition')
      let filename = `${folderName}.zip`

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
      console.error('Folder download error:', error)
      showError(error.message || 'Failed to start folder download')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownloadClick = async (e: React.MouseEvent) => {
    e.stopPropagation() // Prevent folder navigation
    await checkDownloadInfo()
  }

  const buttonContent = variant === 'button' ? (
    <>
      {isLoading ? (
        <Loader className="w-4 h-4 animate-spin" />
      ) : (
        <Download className="w-4 h-4 text-gray-500" />
      )}
    </>
  ) : (
    <>
      {isLoading ? (
        <Loader className="w-4 h-4 mr-2 animate-spin" />
      ) : (
        <FolderDown className="w-4 h-4 mr-2" />
      )}
      Download Folder
    </>
  )

  if (variant === 'menu-item') {
    return (
      <>
        <button
          onClick={handleDownloadClick}
          disabled={disabled || isLoading}
          className={`w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center ${
            disabled || isLoading ? 'opacity-50 cursor-not-allowed' : ''
          } ${className}`}
        >
          {buttonContent}
        </button>

        {/* Download Info Modal */}
        {showInfo && downloadInfo && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold mb-4">
                Download Folder: {downloadInfo.folder.name}
              </h3>

              {downloadInfo.validation.valid ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Files:</span>
                      <div className="font-medium">{downloadInfo.summary.totalFiles}</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Subfolders:</span>
                      <div className="font-medium">{downloadInfo.summary.totalSubfolders}</div>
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
                      The entire folder structure will be preserved in the ZIP archive.
                      Large folders may take several minutes to download.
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
      </>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={handleDownloadClick}
        disabled={disabled || isLoading}
        className={
          variant === 'button'
            ? `${className} ${disabled || isLoading ? 'opacity-50 cursor-not-allowed' : ''}`
            : `inline-flex items-center px-3 py-2 text-sm font-medium rounded-md
               ${disabled || isLoading
                 ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                 : 'bg-blue-600 hover:bg-blue-700 text-white'
               }
               transition-colors duration-200 ${className}`
        }
      >
        {buttonContent}
      </button>

      {/* Download Info Modal (same as menu-item variant) */}
      {showInfo && downloadInfo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">
              Download Folder: {downloadInfo.folder.name}
            </h3>

            {downloadInfo.validation.valid ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Files:</span>
                    <div className="font-medium">{downloadInfo.summary.totalFiles}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Subfolders:</span>
                    <div className="font-medium">{downloadInfo.summary.totalSubfolders}</div>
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
                    The entire folder structure will be preserved in the ZIP archive.
                    Large folders may take several minutes to download.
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