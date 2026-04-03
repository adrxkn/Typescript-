'use client'

import AuthGuard from '@/components/AuthGuard'
import { useAuthStore } from '@/lib/store'
import { authService } from '@/lib/authService'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function DashboardPage() {
  const { user, clearAuth } = useAuthStore()
  const router = useRouter()

  const handleLogout = async () => {
    try {
      await authService.logout()
    } finally {
      // clearing local state regardless of whether server logout succeeded or not
      clearAuth()
      toast.success('Logged out')
      router.push('/login')
    }
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">My Tasks</h1>
              <p className="text-gray-500 text-sm mt-1">Welcome back, {user?.username}</p>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
            >
              Sign out
            </button>
          </div>
          <p className="text-gray-400">Dashboard coming soon...</p>
        </div>
      </div>
    </AuthGuard>
  )
}