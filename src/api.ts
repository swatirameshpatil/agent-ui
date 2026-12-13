import type { Policy, PolicyEvaluation, PolicyGap } from './types'

const TOKEN_KEY = 'voyagerminds.admin.token'

export function getAdminToken() {
  return sessionStorage.getItem(TOKEN_KEY) ?? ''
}

export function setAdminToken(token: string) {
  if (token) sessionStorage.setItem(TOKEN_KEY, token)
  else sessionStorage.removeItem(TOKEN_KEY)
}

async function apiRequest<T>(path: string): Promise<T> {
  const token = getAdminToken()
  const response = await fetch(path, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try {
      const body = await response.json()
      message = body?.error?.message || body?.detail || message
    } catch {
      // Keep the HTTP status fallback.
    }
    throw new Error(message)
  }
  return response.json() as Promise<T>
}

export async function login(token: string) {
  const previous = getAdminToken()
  setAdminToken(token)
  try {
    await apiRequest<{ status: string }>('/health')
    await apiRequest<{ items: Policy[]; total: number }>('/api/v1/policies?limit=1')
  } catch (error) {
    setAdminToken(previous)
    throw error
  }
}

export function fetchPolicies() {
  return apiRequest<{ items: Policy[]; total: number }>('/api/v1/policies?limit=100')
}

export function fetchEvaluations(decision?: string) {
  const params = new URLSearchParams({ limit: '100', offset: '0' })
  if (decision) params.set('decision', decision)
  return apiRequest<PolicyEvaluation[]>(`/api/v1/policy-evaluations?${params}`)
}

export function fetchGaps(status?: string) {
  const params = new URLSearchParams({ limit: '100', offset: '0' })
  if (status) params.set('status', status)
  return apiRequest<PolicyGap[]>(`/api/v1/policy-gaps?${params}`)
}
