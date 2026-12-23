
const API_URL = 'http://localhost:8000'

const TOKEN_KEY = 'access_token'

// Save token in localStorage
export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

// Get token from localStorage
export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}

// Remove token from localStorage
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

// Login API
export async function loginUser(email, password) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Login failed')
  }

  saveToken(data.access_token)

  return data
}

// Get logged-in user profile
export async function getCurrentUser(token) {
  const response = await fetch(`${API_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const profile = await response.json()

  if (!response.ok) {
    throw new Error(profile.detail || 'Session expired')
  }

  return profile
}

// Logout API
export async function logoutUser(token) {
  try {
    return await fetch(`${API_URL}/auth/logout`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
  } finally {
    clearToken()
  }
}
