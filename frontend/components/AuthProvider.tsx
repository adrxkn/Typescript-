'use client'

import { useEffect, useState } from 'react'
import { useAuthStore } from '@/lib/store'
import { authService } from '@/lib/authService'
import api from '@/lib/api'

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setAuth, clearAuth } = useAuthStore()
  const [isRestoring, setIsRestoring] = useState(true)

  useEffect(() => {
    const restoreSession = async () => {
      try {
        // attempt to get a new access token using the httpOnly refresh cookie, if the cookie exists and is valid, this silently restores the session
        const { accessToken } = await authService.refresh()
        const profileRes = await api.get('/auth/me')
        setAuth(profileRes.data.user, accessToken)
      } catch {
        // if no valid refresh token then the user needs to sign in
        clearAuth()
      } finally {
        setIsRestoring(false)
      }
    }

    restoreSession()
  }, [])

  if (isRestoring) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return <>{children}</>
}