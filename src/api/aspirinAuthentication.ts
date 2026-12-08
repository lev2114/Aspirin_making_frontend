import axios from 'axios'
import type { AspirinSession, AspirinUser } from '../store/aspirinAuth'
import { saveAspirinJwt } from './aspirinStorage'

const aspirinAuthenticationHttp = axios.create({ baseURL: '/api', timeout: 15000 })
export async function authenticateAspirinUser(username: string, password: string): Promise<AspirinSession> {
  const { data } = await aspirinAuthenticationHttp.post<{ access_token: string; expires_in: number; data: AspirinUser }>('/authentication', { username, password })
  if (!data.access_token || !data.data?.production_user_id || !Number.isFinite(data.expires_in) || data.expires_in < 1) throw new Error('Некорректный ответ аутентификации')
  saveAspirinJwt(data.access_token)
  return { token: data.access_token, user: data.data }
}
export async function deauthenticateAspirinUser(token: string) {
  await aspirinAuthenticationHttp.post('/deauthentication', undefined, { headers: { Authorization: `Bearer ${token}` } })
}
export function aspirinErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) return error.response?.data?.message || (error.code === 'ECONNABORTED' ? 'Время ожидания сервера истекло.' : 'Сервер недоступен. Повторите попытку.')
  return error instanceof Error ? error.message : 'Не удалось выполнить запрос.'
}
