/** Thin fetch wrapper for the hirist API (proxied at /api in dev, same origin in production). */
export const ADMIN_KEY = 'hirist.adminPassword'
export const ADMIN_LOCKED_EVENT = 'hirist-admin-locked'

export class ApiError extends Error {
  readonly status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export async function api<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const headers: Record<string, string> = {}
  const adminPassword = sessionStorage.getItem(ADMIN_KEY)
  if (adminPassword) headers['x-admin-password'] = adminPassword
  if (init?.body) headers['Content-Type'] = 'application/json'

  let res: Response
  try {
    res = await fetch(`/api${path}`, {
      method: init?.method ?? 'GET',
      headers,
      body: init?.body ? JSON.stringify(init.body) : undefined,
    })
  } catch {
    throw new ApiError('Cannot reach the hirist API. Is the server running?', 0)
  }
  if (res.status === 401) {
    sessionStorage.removeItem(ADMIN_KEY)
    window.dispatchEvent(new Event(ADMIN_LOCKED_EVENT))
  }
  const data = res.status === 204 ? undefined : await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError((data as { error?: string }).error ?? `Request failed (${res.status})`, res.status)
  return data as T
}
