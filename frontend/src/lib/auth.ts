export const TOKEN_KEY = 'runadapt_token'
export const USER_KEY = 'runadapt_user'

// Legacy keys from FitSkill for clean migration/cleanup
const LEGACY_TOKEN_KEY = 'fitskill_token'
const LEGACY_USER_KEY = 'fitskill_user'

export const getToken = (): string | null => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(TOKEN_KEY) || localStorage.getItem(LEGACY_TOKEN_KEY)
}

export const setToken = (token: string): void => {
  if (typeof window === 'undefined') return
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.removeItem(LEGACY_TOKEN_KEY)
  if (typeof document !== 'undefined') {
    document.cookie = `${TOKEN_KEY}=${token}; path=/; max-age=604800; SameSite=Lax`
    document.cookie = `${LEGACY_TOKEN_KEY}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`
  }
}

export const removeToken = (): void => {
  if (typeof window === 'undefined') return
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(LEGACY_TOKEN_KEY)
  if (typeof document !== 'undefined') {
    document.cookie = `${TOKEN_KEY}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`
    document.cookie = `${LEGACY_TOKEN_KEY}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`
  }
}

export const getUser = <T = unknown>(): T | null => {
  if (typeof window === 'undefined') return null
  const raw = localStorage.getItem(USER_KEY) || localStorage.getItem(LEGACY_USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export const setUser = (user: object): void => {
  if (typeof window === 'undefined') return
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  localStorage.removeItem(LEGACY_USER_KEY)
}

export const removeUser = (): void => {
  if (typeof window === 'undefined') return
  localStorage.removeItem(USER_KEY)
  localStorage.removeItem(LEGACY_USER_KEY)
}

export const isAuthenticated = (): boolean => !!getToken()

export const logout = (): void => {
  removeToken()
  removeUser()
  if (typeof window !== 'undefined') {
    localStorage.removeItem('runadapt-auth')
    localStorage.removeItem('fitskill-auth')
  }
}
