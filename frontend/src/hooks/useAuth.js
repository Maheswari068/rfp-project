
import { useEffect, useState } from 'react'

import {
  getToken,
  saveToken,
  clearToken,
  loginUser,
  getCurrentUser,
  logoutUser,
} from '../services/authService'

function useAuth() {
  const [token, setToken] = useState(getToken)
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [authLoading, setAuthLoading] = useState(
    () => Boolean(getToken())
  )

  // Restore and verify existing session
  useEffect(() => {
    if (!token) {
      return
    }

    let isActive = true

    const verifySession = async () => {
      try {
        const profile = await getCurrentUser(token)

        if (isActive) {
          setUser(profile)
        }
      } catch {
        if (isActive) {
          clearToken()
          setToken('')
          setUser(null)
          setError('Your session has expired. Please sign in again.')
        }
      } finally {
        if (isActive) {
          setAuthLoading(false)
        }
      }
    }

    verifySession()

    return () => {
      isActive = false
    }
  }, [token])

  // Login
  const login = async (email, password) => {
    setError('')
    setLoading(true)

    try {
      const data = await loginUser(email, password)

      setAuthLoading(true)
      saveToken(data.access_token)
      setToken(data.access_token)

      return true
    } catch (err) {
      setError(err.message || 'Unable to connect to server')
      return false
    } finally {
      setLoading(false)
    }
  }

  // Logout
  const logout = async () => {
    const currentToken = token

    clearToken()
    setToken('')
    setUser(null)
    setError('')

    try {
      await logoutUser(currentToken)
    } catch (err) {
      console.error('Logout request failed:', err)
    }
  }

  return {
    token,
    user,
    error,
    loading,
    authLoading,
    login,
    logout,
    setError,
    setUser,
  }
}

export default useAuth
