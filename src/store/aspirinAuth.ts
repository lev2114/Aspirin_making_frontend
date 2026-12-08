import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface AspirinUser { production_user_id: number; production_username: string }
export interface AspirinSession { token: string; user: AspirinUser }
export interface AspirinAuthenticationState {
  session: AspirinSession | null
  pending: boolean
  error: string | null
}
const initialState: AspirinAuthenticationState = { 
  session: null, 
  pending: false, error: null }
  
const aspirinAuthenticationSlice = createSlice({
  name: 'aspirinAuthentication', initialState,
  reducers: {
    aspirinAuthenticationStarted(state) { state.pending = true; state.error = null },
    aspirinAuthenticated(state, action: PayloadAction<AspirinSession>) { state.session = action.payload; state.pending = false; state.error = null },
    aspirinAuthenticationFailed(state, action: PayloadAction<string>) { state.pending = false; state.error = action.payload },
    aspirinLoggedOut() { return initialState },
    aspirinSessionExpired() { return { ...initialState, error: 'Сессия истекла. Войдите снова.' } },
  },
})
export const { aspirinAuthenticationStarted, aspirinAuthenticated, aspirinAuthenticationFailed, aspirinLoggedOut, aspirinSessionExpired } = aspirinAuthenticationSlice.actions
export default aspirinAuthenticationSlice.reducer
