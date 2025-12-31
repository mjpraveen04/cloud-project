'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect } from 'react'
import Image from 'next/image'
import StorageStats from '@/components/StorageStats'
import CouponModal from '@/components/CouponModal'
import StorageIndicator from '@/components/StorageIndicator'
import { LogOut, User, Settings } from 'lucide-react'

export default function StoragePage() {
  const { user, loading, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [showCouponModal, setShowCouponModal] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/')
    }
  }, [user, loading, router])

  const handleCouponSuccess = () => {
    setRefreshKey(prev => prev + 1) // Force refresh of storage stats
  }

  const isActivePage = (path: string) => {
    return pathname === path
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <a
                href="https://bytematic.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:opacity-80 transition-opacity"
              >
                <Image
                  src="/byteLogo.png"
                  alt="Bytematic Logo"
                  width={128}
                  height={128}
                  className="w-12 h-12 brightness-0 invert"
                />
              </a>
              <h1 className="text-2xl font-bold text-white">ByteCloud</h1>
            </div>

            <div className="flex items-center space-x-6">
              {/* Storage Indicator */}
              <div className="hidden md:block">
                <StorageIndicator
                  onClick={() => router.push('/storage')}
                  className="w-48"
                />
              </div>

              {/* User Info */}
              <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2">
                <User className="h-5 w-5 text-white/80" />
                <span className="text-sm font-medium text-white">{user?.name}</span>
              </div>

              {/* Navigation */}
              <button
                onClick={() => router.push('/dashboard')}
                className={`text-sm font-medium px-3 py-2 rounded-lg transition-all duration-200 ${
                  isActivePage('/dashboard')
                    ? 'text-white bg-white/20 shadow-md'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                Dashboard
              </button>

              <button
                onClick={() => router.push('/storage')}
                className={`text-sm font-medium px-3 py-2 rounded-lg transition-all duration-200 ${
                  isActivePage('/storage')
                    ? 'text-white bg-white/20 shadow-md'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                Storage
              </button>

              <button
                onClick={() => router.push('/settings')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200 ${
                  isActivePage('/settings')
                    ? 'text-white bg-white/20 shadow-md'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                <Settings className="h-5 w-5" />
                <span>Settings</span>
              </button>

              <button
                onClick={logout}
                className="flex items-center space-x-2 text-white/80 hover:text-white hover:bg-red-500/20 px-3 py-2 rounded-lg transition-all duration-200"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="border-b border-gray-200 pb-4">
            <h1 className="text-3xl font-bold text-gray-900">Storage Management</h1>
            <p className="text-gray-600 mt-2">
              Monitor your storage usage and manage your cloud storage quota
            </p>
          </div>
        </div>

        {/* Storage Statistics */}
        <StorageStats
          key={refreshKey}
          onRedeemCoupon={() => setShowCouponModal(true)}
        />

        {/* Coupon Modal */}
        <CouponModal
          isOpen={showCouponModal}
          onClose={() => setShowCouponModal(false)}
          onSuccess={handleCouponSuccess}
        />
      </main>
    </div>
  )
}