
import {
  render,
  screen,
  waitFor,
  fireEvent,
  cleanup,
} from '@testing-library/react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import App from './App'

const mockResponse = (data, ok = true) => ({
  ok,
  json: async () => data,
})

const loginSuccess = () => {
  return vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(
      mockResponse({
        access_token: 'test-token',
        token_type: 'bearer',
      })
    )
    .mockResolvedValueOnce(
      mockResponse({
        id: 1,
        name: 'Admin',
        email: 'admin@sedin.example',
        role: 'admin',
        is_active: true,
      })
    )
}

const fillPassword = () => {
  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: 'admin123' },
  })
}

const clickSignIn = () => {
  fillPassword()
  fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
}

describe('Login component', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('renders login form', () => {
    render(<App />)

    expect(screen.getByText('Sign in to Signal78')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
  })

  it('logs in and loads the user profile', async () => {
    loginSuccess()
    render(<App />)

    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'admin123' },
    })

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByText('Welcome, Admin.')).toBeInTheDocument()
  })

  it('calls login and profile endpoints correctly', async () => {
    const fetchMock = loginSuccess()
    render(<App />)

    clickSignIn()

    await screen.findByText('Welcome, Admin.')

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      'http://localhost:8000/auth/login',
      expect.objectContaining({
        method: 'POST',
      })
    )

    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      'http://localhost:8000/auth/me',
      expect.objectContaining({
        headers: {
          Authorization: 'Bearer test-token',
        },
      })
    )
  })

  it('shows error for invalid credentials', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      mockResponse({ detail: 'Invalid email or password' }, false)
    )

    render(<App />)
    clickSignIn()

    expect(
      await screen.findByText('Invalid email or password')
    ).toBeInTheDocument()
  })

  it('shows Coming soon for Brain and Files', async () => {
    loginSuccess()
    render(<App />)

    clickSignIn()

    await screen.findByText('Welcome, Admin.')

    fireEvent.click(screen.getByRole('button', { name: 'Brain' }))
    expect(screen.getByText('Coming soon')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Files' }))
    expect(screen.getByText('Coming soon')).toBeInTheDocument()
  })

  it('logs out and returns to login screen', async () => {
    const fetchMock = loginSuccess()
    fetchMock.mockResolvedValueOnce(
      mockResponse({ message: 'Logged out successfully' })
    )

    render(<App />)
    clickSignIn()

    await screen.findByText('Welcome, Admin.')

    fireEvent.click(screen.getByRole('button', { name: 'Log out' }))

    expect(
      await screen.findByText('Sign in to Signal78')
    ).toBeInTheDocument()
  })


it('updates email and shows/hides password', () => {
  render(<App />)

  const emailInput = screen.getByLabelText('Email')
  const passwordInput = screen.getByLabelText('Password')

  // Email update
  fireEvent.change(emailInput, {
    target: { value: 'test@example.com' },
  })

  expect(emailInput).toHaveValue('test@example.com')

  // Show password
  expect(passwordInput).toHaveAttribute('type', 'password')

  fireEvent.click(screen.getByRole('button', { name: /show password/i }))
  expect(passwordInput).toHaveAttribute('type', 'text')

  // Hide password
  fireEvent.click(screen.getByRole('button', { name: /hide password/i }))
  expect(passwordInput).toHaveAttribute('type', 'password')
})


  it('shows fallback error when backend returns no detail', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      mockResponse({}, false)
    )

    render(<App />)
    clickSignIn()

    expect(
      await screen.findByText(/something went wrong|login failed/i)
    ).toBeInTheDocument()
  })

  it('shows error when profile loading fails', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        mockResponse({
          access_token: 'test-token',
          token_type: 'bearer',
        })
      )
      .mockResolvedValueOnce(
        mockResponse({ detail: 'Profile loading failed' }, false)
      )

    render(<App />)
    clickSignIn()

    await waitFor(() => {
      expect(screen.queryByText('Welcome, Admin.')).not.toBeInTheDocument()
    })
  })

  it('shows an error when login network request fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(
      new Error('Network error')
    )

    render(<App />)
    clickSignIn()

    expect(
      await screen.findByText(/network error|something went wrong/i)
    ).toBeInTheDocument()
  })

  it('handles logout API failure and still returns to login', async () => {
    const fetchMock = loginSuccess()
    fetchMock.mockRejectedValueOnce(new Error('Network error'))

    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {})

    render(<App />)
    clickSignIn()

    await screen.findByText('Welcome, Admin.')

    fireEvent.click(screen.getByRole('button', { name: 'Log out' }))

    expect(
      await screen.findByText('Sign in to Signal78')
    ).toBeInTheDocument()

    expect(consoleError).toHaveBeenCalledWith(
      'Logout request failed:',
      expect.any(Error)
    )
  })

it('shows default error when profile response has no detail', async () => {
  vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(
      mockResponse({
        access_token: 'test-token',
        token_type: 'bearer',
      })
    )
    .mockResolvedValueOnce(mockResponse({}, false))

  render(<App />)
  clickSignIn()

  expect(
    await screen.findByText('Unable to load profile')
  ).toBeInTheDocument()
})

it('shows default error when caught error has no message', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(
    new Error('')
  )

  render(<App />)
  clickSignIn()

  expect(
    await screen.findByText('Unable to connect to server')
  ).toBeInTheDocument()
})

})
