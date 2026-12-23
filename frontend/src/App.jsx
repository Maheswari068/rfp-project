
import { useState } from 'react'

import './App.css'

import Login from './components/Login/Login'
import Dashboard from './components/Dashboard/Dashboard'
import Loading from './components/common/Loading'

import useAuth from './hooks/useAuth'

function App() {
  const [email, setEmail] = useState('admin@sedin.example')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const {
    token,
    user,
    error,
    loading,
    authLoading,
    login,
    logout,

  } = useAuth()

  // Handle login form submission
  const handleSubmit = async (event) => {
    event.preventDefault()

    const success = await login(email, password)

    if (success) {
      setPassword('')
    }
  }

  // Handle logout
  const handleLogout = async () => {
    setPassword('')
    await logout()
  }

  // Show loading while restoring session
  if (authLoading) {
    return <Loading />
  }

  // Show dashboard after successful authentication
  if (token && user) {
    return (
      <Dashboard
        user={user}
        handleLogout={handleLogout}
      />
    )
  }

  // Show login page
  return (
    <Login
      email={email}
      setEmail={setEmail}
      password={password}
      setPassword={setPassword}
      showPassword={showPassword}
      setShowPassword={setShowPassword}
      error={error}
      loading={loading}
      handleSubmit={handleSubmit}
    />
  )
}

export default App
