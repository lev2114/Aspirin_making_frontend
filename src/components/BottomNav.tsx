import { useEffect } from 'react'
import { Navbar } from 'react-bootstrap'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAspirinDispatch, useAspirinSelector } from '../store/hooks'
import { loadAspirinDraftIcon } from '../store/aspirinStages'
import { aspirinAuthenticationStarted, aspirinAuthenticationFailed, aspirinLoggedOut } from '../store/aspirinAuth'
import { deauthenticateAspirinUser, aspirinErrorMessage } from '../api/aspirinAuthentication'
import { selectAspirinBusy } from '../store'
import axios from 'axios'

export function BottomNav() {
  const dispatch = useAspirinDispatch()
  const navigate = useNavigate()
  const session = useAspirinSelector(state => state.aspirinAuthentication.session)
  const { icon, revision } = useAspirinSelector(state => state.aspirinStages)
  const busy = useAspirinSelector(selectAspirinBusy)
  useEffect(() => {
    const request = dispatch(loadAspirinDraftIcon())
    return () => request.abort()
  }, [dispatch, session?.token, revision])
  async function logout() {
    if (!session || busy) return
    dispatch(aspirinAuthenticationStarted())
    try {
      await deauthenticateAspirinUser(session.token)
      dispatch(aspirinLoggedOut()); navigate('/aspirin-synthesis-stages')
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) { dispatch(aspirinLoggedOut()); navigate('/aspirin-synthesis-stages') }
      else dispatch(aspirinAuthenticationFailed(aspirinErrorMessage(error)))
    }
  }
  return <Navbar as="nav" className="bottom-nav" aria-label="Основная навигация">
    <NavLink to="/aspirin-synthesis-stage">Лента</NavLink>
    <NavLink to="/aspirin-synthesis-stage-draft">Добавление{icon.aspirin_stage_count ? ` (${icon.aspirin_stage_count})` : ''}</NavLink>
    <NavLink to="/aspirin-synthesis-stages">Плитка</NavLink>
    {session ? <button type="button" className="aspirin-logout" onClick={logout} disabled={busy}>Выход</button> : <NavLink to="/aspirin-production-login">Вход</NavLink>}
  </Navbar>
}
