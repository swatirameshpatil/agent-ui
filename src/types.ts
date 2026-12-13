export type PolicyEvaluation = {
  evaluation_id: string
  tenant_id: string
  agent_id: string | null
  session_id?: string | null
  task_id?: string | null
  execution_id?: string | null
  delegation_id?: string | null
  action?: { type?: string; metadata_keys?: string[] }
  resource?: Record<string, unknown>
  decision: 'ALLOW' | 'DENY' | 'INDETERMINATE'
  reason_code: string
  explanation: string
  policy_version_snapshot: string[]
  evaluator_version: string
  duration_ms: number
  correlation_id: string | null
  timestamp: string
}

export type PolicyGap = {
  id: string
  gap_id: string
  tenant_id: string
  evaluation_id: string
  agent_id: string | null
  session_id: string | null
  task_id: string | null
  execution_id: string | null
  delegation_id: string | null
  requested_action: string
  trusted_resource: Record<string, unknown>
  review_status: string
  reason_code: string
  correlation_id: string | null
  created_at: string
  updated_at: string
}

export type Policy = {
  id: string
  tenant_id: string | null
  owner_type: 'PLATFORM' | 'TENANT'
  name: string
  description: string | null
  category: string
  status: string
  active_version_id: string | null
  created_by: string
  updated_by: string
  created_at: string
  updated_at: string
}
