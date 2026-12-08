import { useState } from 'react'
import { Button, Form } from 'react-bootstrap'
import { Navigate, useNavigate } from 'react-router-dom'
import { authenticateAspirinUser, aspirinErrorMessage } from '../api/aspirinAuthentication'
import { aspirinAuthenticated, aspirinAuthenticationFailed, aspirinAuthenticationStarted } from '../store/aspirinAuth'
import { useAspirinDispatch, useAspirinSelector } from '../store/hooks'
import { selectAspirinBusy } from '../store'

export function AspirinLoginPage() {
  const dispatch = useAspirinDispatch(), navigate = useNavigate()
  const session = useAspirinSelector(state => state.aspirinAuthentication.session)
  const busy = useAspirinSelector(selectAspirinBusy)
  const [username, setUsername] = useState(''), [password, setPassword] = useState('')
  if (session) return <Navigate to="/aspirin-synthesis-stages" replace />
  return <main className="aspirin-form-container"><h1>Вход в производство аспирина</h1>
    <Form className="aspirin-form" onSubmit={async event => {
      event.preventDefault()
      if (busy) return
      dispatch(aspirinAuthenticationStarted())
      try {
        const session = await authenticateAspirinUser(username.trim(), password)
        dispatch(aspirinAuthenticated(session)); setPassword(''); navigate('/aspirin-synthesis-stages', { replace: true })
      } catch (error) { dispatch(aspirinAuthenticationFailed(aspirinErrorMessage(error))) }
    }}>
      <Form.Group controlId="aspirin-username"><Form.Label>Имя пользователя</Form.Label><Form.Control autoComplete="username" required maxLength={100} value={username} onChange={event => setUsername(event.target.value)} /></Form.Group>
      <Form.Group controlId="aspirin-password"><Form.Label>Пароль</Form.Label><Form.Control type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} /></Form.Group>
      <Button type="submit" disabled={busy || !username.trim() || !password}>Войти</Button>
    </Form>
  </main>
}
