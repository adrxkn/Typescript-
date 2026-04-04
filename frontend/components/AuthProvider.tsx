'use client'

import { useEffect, useState } from 'react'
import { useAuthStore } from '@/lib/store'
import { authService } from '@/lib/authService'
import api from '@/lib/api'

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setAuth, clearAuth } = useAuthStore()
  const [isRestoring, setIsRestoring] = useState(true)

    useEffect(() => {
    let cancelled = false

    const restoreSession = async () => {
        try {
        const { accessToken } = await authService.refresh()
        if (cancelled) return
        const profileRes = await api.get('/auth/me')
        if (cancelled) return
        setAuth(profileRes.data.user, accessToken)
        } catch {
        if (!cancelled) clearAuth()
        } finally {
        if (!cancelled) setIsRestoring(false)
        }
    }

    restoreSession()

    return () => { cancelled = true }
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