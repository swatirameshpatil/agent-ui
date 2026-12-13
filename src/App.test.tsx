import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

describe('Platform Overview', () => {
  afterEach(() => cleanup())

  beforeEach(() => {
    sessionStorage.clear()
    sessionStorage.setItem('voyagerminds.admin.token', 'test-admin-token')
  })

  it('renders the platform overview and unavailable aggregate states', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const path = String(input)
      if (path.includes('/api/v1/policies')) {
        return new Response(JSON.stringify({ items: [], total: 0 }), { status: 200 })
      }
      if (path.includes('/api/v1/policy-evaluations')) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      if (path.includes('/api/v1/policy-gaps')) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      return new Response('{}', { status: 200 })
    }))

    render(<App />)

    expect((await screen.findAllByText('Platform Overview')).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Unavailable — endpoint not implemented/).length).toBeGreaterThan(0)
  })

  it('renders the login screen when no administrator credential is present', () => {
    sessionStorage.clear()
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Platform Administration' })).toBeInTheDocument()
  })
})
