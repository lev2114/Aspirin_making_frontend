const ASPIRIN_JWT_KEY = 'aspirin_production_jwt'

// Redux is never restored from storage; API requests use its in-memory session.
export function saveAspirinJwt(token: string) {
  localStorage.setItem(ASPIRIN_JWT_KEY, token)
}

export function clearAspirinJwt() {
  localStorage.removeItem(ASPIRIN_JWT_KEY)
}

// Move tokens saved by the previous version, then remove its cookie.
export function migrateAspirinJwtCookie() {
  const legacy = document.cookie.split('; ').find(cookie => cookie.startsWith(`${ASPIRIN_JWT_KEY}=`))
  if (!legacy) return
  try {
    if (!localStorage.getItem(ASPIRIN_JWT_KEY)) saveAspirinJwt(decodeURIComponent(legacy.slice(ASPIRIN_JWT_KEY.length + 1)))
  } finally {
    document.cookie = `${ASPIRIN_JWT_KEY}=; Max-Age=0; Path=/; SameSite=Lax${window.location.protocol === 'https:' ? '; Secure' : ''}`
  }
}
