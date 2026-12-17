import { render, screen, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import App from './App'

describe('App component', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders heading and healthy status', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'healthy' }),
    })

    render(<App />)

    expect(screen.getByText('RFP Management System')).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByText('Backend Status: healthy')).toBeInTheDocument()
    })
  })

  it('shows down when backend request fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'))

    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('Backend Status: Backend is down')).toBeInTheDocument()
    })
  })

  it('shows down when backend returns an error response', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: false,
  })

  render(<App />)

  await waitFor(() => {
    expect(screen.getByText('Backend Status: Backend is down')).toBeInTheDocument()
  })
})
})