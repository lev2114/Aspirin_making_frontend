import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit'
import aspirinAuthentication, { aspirinLoggedOut, aspirinSessionExpired } from './aspirinAuth'
import aspirinStages from './aspirinStages'
import { clearAspirinJwt, migrateAspirinJwtCookie } from '../api/aspirinStorage'

migrateAspirinJwtCookie()

const aspirinStorageListener = createListenerMiddleware()
aspirinStorageListener.startListening({
  matcher: isAnyOf(aspirinLoggedOut, aspirinSessionExpired),
  effect: () => { clearAspirinJwt() },
})

export const aspirinStore = configureStore({
  reducer: { aspirinAuthentication, aspirinStages },
  middleware: getDefaultMiddleware => getDefaultMiddleware().prepend(aspirinStorageListener.middleware),
  devTools: import.meta.env.DEV,
})

export type AspirinRootState = ReturnType<typeof aspirinStore.getState>
export type AspirinDispatch = typeof aspirinStore.dispatch
export const selectAspirinBusy = (state: AspirinRootState) => state.aspirinAuthentication.pending || Object.keys(state.aspirinStages.pending).length > 0
