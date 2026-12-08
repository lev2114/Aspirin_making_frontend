import { useEffect, useState } from 'react'
import { Button } from 'react-bootstrap'
import { Link, useSearchParams } from 'react-router-dom'
import { StageVideo } from '../components/StageMedia'
import { AspirinStageActions } from '../components/AspirinStageActions'
import { useAspirinDispatch, useAspirinSelector } from '../store/hooks'
import { likeAspirinStage, loadAspirinStage } from '../store/aspirinStages'
import { selectAspirinBusy } from '../store'

export function FeedPage() {
  const dispatch = useAspirinDispatch()
  const [params, setParams] = useSearchParams()
  const [expanded, setExpanded] = useState(false)
  const { stage, sources, revision } = useAspirinSelector(state => state.aspirinStages)
  const token = useAspirinSelector(state => state.aspirinAuthentication.session?.token)
  const busy = useAspirinSelector(selectAspirinBusy)
  const requestedId = params.get('aspirin_synthesis_stage_id')
  const id = requestedId === null ? null : Number(requestedId)
  const validId = id === null || Number.isInteger(id) && id > 0
  useEffect(() => {
    if (!validId) return
    const request = dispatch(loadAspirinStage({ id }))
    return () => request.abort()
  }, [dispatch, id, validId, token, revision])
  if (!validId) return <main className="aspirin-grid-wrapper"><h1>Некорректный ID этапа</h1></main>
  if (!stage) return <main className="aspirin-grid-wrapper"><h1>Лента этапов</h1><p>{busy ? 'Загрузка этапа…' : 'Этап не найден или недоступен.'}</p><Link to="/aspirin-synthesis-stages">К плитке</Link><Button variant="link" disabled={busy} onClick={() => { void dispatch(loadAspirinStage({ id })) }}>Повторить запрос</Button></main>
  return <main className="aspirin-feed-card">
    <StageVideo key={stage.aspirin_stage_id} stage={stage} className="aspirin-feed-video" autoPlay showSoundToggle />
    <aside className="aspirin-feed-side-panel" aria-label="Показатели этапа">
      <div className="aspirin-feed-metric">{stage.synthesis_duration_minutes ?? '—'}<br />МИН.</div>
      <div className="aspirin-feed-metric">{stage.pure_aspirin_yield_percent ?? '—'}%</div>
      <div className="aspirin-feed-like-block">
        <button type="button" className={`aspirin-feed-like-button${stage.is_liked ? ' is-liked' : ''}`}
          disabled={busy || !token} aria-pressed={Boolean(stage.is_liked)}
          aria-label={`${stage.is_liked ? 'Снять лайк' : 'Поставить лайк'}. Лайков: ${stage.aspirin_synthesis_like_count}`}
          title={token ? (stage.is_liked ? 'Снять лайк' : 'Поставить лайк') : 'Войдите, чтобы поставить лайк'}
          onClick={() => { void dispatch(likeAspirinStage({ id: stage.aspirin_stage_id, like: stage.is_liked ? 0 : 1 })) }}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
          </svg>
          <span>{stage.aspirin_synthesis_like_count}</span>
        </button>
      </div>
      <Button variant="link" disabled={busy} className="aspirin-icon-link" aria-label="Следующий этап" onClick={async () => {
        const result = await dispatch(loadAspirinStage({ id: stage.aspirin_stage_id, next: true }))
        if (loadAspirinStage.fulfilled.match(result) && result.payload.data) {
          setParams({ aspirin_synthesis_stage_id: String(result.payload.data.aspirin_stage_id) }); setExpanded(false)
        }
      }}><img src="/media/next.png" alt="" /></Button>
    </aside>
    <div className={`aspirin-feed-description${expanded ? ' is-expanded' : ''}`}>
      <div className="aspirin-feed-copy">
        <h1>{stage.aspirin_stage_name}</h1>
        {sources.feed === 'mock' && <p role="status">Демонстрационные данные гостя</p>}
        <p id="aspirin-stage-description" className={expanded ? '' : 'aspirin-description-short'}>{stage.aspirin_stage_description}</p>
      </div>
      <div className="aspirin-feed-description-controls">
        <Button variant="link" disabled={busy} className="description-toggle" aria-expanded={expanded} aria-controls="aspirin-stage-description" onClick={() => setExpanded(value => !value)}>{expanded ? 'Свернуть' : 'Развернуть'}</Button>
        <AspirinStageActions stage={stage} afterDelete="/aspirin-synthesis-stages" showLike={false} />
      </div>
    </div>
  </main>
}
