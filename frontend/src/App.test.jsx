
import { render, screen, waitFor, fireEvent, cleanup } from '@testing-library/react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import App from './App'

describe('Login component', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('renders the login form', () => {
    render(<App />)

    expect(screen.getByText('Sign in to Signal78')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
  })

  it('logs in successfully with valid credentials', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ access_token: 'test-token', token_type: 'bearer' }),
    })

    render(<App />)

    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'admin123' },
    })

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(screen.getByText('Welcome to Signal78')).toBeInTheDocument()
    })
  })

  it('shows an error for invalid credentials', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      json: async () => ({ detail: 'Invalid email or password' }),
    })

    render(<App />)

    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'wrongpassword' },
    })

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid email or password',
    )
  })

  it('logs out and returns to the login screen', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ access_token: 'test-token', token_type: 'bearer' }),
    })

    render(<App />)

    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'admin123' },
    })

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await screen.findByText('Welcome to Signal78')

    fireEvent.click(screen.getByRole('button', { name: 'Logout' }))

    expect(screen.getByText('Sign in to Signal78')).toBeInTheDocument()
  })

  it('updates email and toggles password visibility', () => {
  render(<App />)

  // Test email input
  const emailInput = screen.getByLabelText('Email')
  fireEvent.change(emailInput, {
    target: { value: 'test@example.com' },
  })

  expect(emailInput).toHaveValue('test@example.com')

  // Test password visibility
  const passwordInput = document.getElementById('password')

  expect(passwordInput).toHaveAttribute('type', 'password')

  fireEvent.click(screen.getByRole('button', { name: 'Show password' }))
  expect(passwordInput).toHaveAttribute('type', 'text')

  fireEvent.click(screen.getByRole('button', { name: 'Hide password' }))
  expect(passwordInput).toHaveAttribute('type', 'password')
  })
  it('shows fallback error when backend returns no detail', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: false,
    json: async () => ({}),
  })

  render(<App />)

  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: 'wrong' },
  })

  fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Login failed')
})

it('shows fallback error when network error has no message', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error(''))

  render(<App />)

  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: 'admin123' },
  })

  fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Unable to connect to server',
  )
  })
})
