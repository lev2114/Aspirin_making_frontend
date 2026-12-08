import { useEffect } from 'react'
import { Alert, Spinner } from 'react-bootstrap'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { BottomNav } from './components/BottomNav'
import { GridPage } from './pages/GridPage'
import { FeedPage } from './pages/FeedPage'
import { AspirinLoginPage } from './pages/AspirinLoginPage'
import { AspirinStageDraftPage } from './pages/AspirinStageDraftPage'
import { useAspirinDispatch, useAspirinSelector } from './store/hooks'
import { clearAspirinError } from './store/aspirinStages'
import { selectAspirinBusy } from './store'
import './App.css'

function App() {
  const dispatch = useAspirinDispatch()
  const { pathname } = useLocation()
  const busy = useAspirinSelector(selectAspirinBusy)
  const session = useAspirinSelector(state => state.aspirinAuthentication.session)
  const stageError = useAspirinSelector(state => state.aspirinStages.error)
  const authError = useAspirinSelector(state => state.aspirinAuthentication.error)
  const pageTitle = pathname.includes('draft') ? 'Добавление этапа' : pathname.includes('login') ? 'Вход' : pathname === '/aspirin-synthesis-stages' ? 'Плитка' : 'Лента'
  useEffect(() => {
    document.title = `${pageTitle} — Синтез аспирина`
    window.scrollTo(0, 0)
  }, [pathname, pageTitle])
  return <div className={`app-container ${pathname === '/aspirin-synthesis-stages' ? 'aspirin-grid-page' : pathname === '/aspirin-synthesis-stage' ? 'aspirin-feed-page' : ''}`} aria-busy={busy}>
    <div className="aspirin-app-content" inert={busy}>
      <nav className="aspirin-breadcrumbs" aria-label="Навигационная цепочка"><Link to="/aspirin-synthesis-stages">Этапы аспирина</Link>{pathname !== '/aspirin-synthesis-stages' && <span> / {pageTitle}</span>}</nav>
      <p className="aspirin-session">{session ? `Пользователь: ${session.user.production_username}` : 'Гость'}</p>
      {stageError && <Alert className="aspirin-error" variant="danger" dismissible onClose={() => dispatch(clearAspirinError())}>{stageError}</Alert>}
      {authError && <Alert className="aspirin-error" variant="danger">{authError}</Alert>}
      <Routes>
        <Route path="/" element={<Navigate to="/aspirin-synthesis-stage" replace />} />
        <Route path="/aspirin-synthesis-stage" element={<FeedPage />} />
        <Route path="/aspirin-synthesis-stages" element={<GridPage />} />
        <Route path="/aspirin-synthesis-stage-draft" element={<AspirinStageDraftPage key={session?.token ?? 'guest'} />} />
        <Route path="/aspirin-production-login" element={<AspirinLoginPage />} />
        <Route path="*" element={<main className="aspirin-form-container"><h1>Страница не найдена</h1><Link to="/aspirin-synthesis-stages">К плитке</Link></main>} />
      </Routes>
      <BottomNav />
    </div>
    {busy && <div className="aspirin-busy-overlay" role="status" aria-live="polite"><Spinner animation="border" /><p>Выполняется запрос…</p></div>}
  </div>
}
export default App
