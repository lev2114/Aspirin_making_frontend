import { useEffect, useState } from 'react'
import { Button, Form, Alert } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { useAspirinDispatch, useAspirinSelector } from '../store/hooks'
import { createAspirinStage, publishAspirinStage, loadAspirinDraft, deleteAspirinStage } from '../store/aspirinStages'
import { selectAspirinBusy } from '../store'
import { StageImage, StageVideo } from '../components/StageMedia'
import type { Stage } from '../types/stage'

function AspirinPublicationForm({ stage }: { stage: Stage }) {
  const dispatch = useAspirinDispatch(), navigate = useNavigate()
  const busy = useAspirinSelector(selectAspirinBusy)
  const [description, setDescription] = useState(stage.aspirin_stage_description)
  const [duration, setDuration] = useState(stage.synthesis_duration_minutes ?? 1)
  const [yieldPercent, setYieldPercent] = useState(stage.pure_aspirin_yield_percent ?? 0)
  return <section><h2>{stage.aspirin_stage_name}</h2>
    <div className="aspirin-media-preview"><StageImage stage={stage} className="aspirin-preview-image" /><StageVideo stage={stage} className="aspirin-preview-video" /></div>
    <Form className="aspirin-form" onSubmit={async event => {
      event.preventDefault()
      const result = await dispatch(publishAspirinStage({ aspirin_stage_description: description.trim(), synthesis_duration_minutes: duration, pure_aspirin_yield_percent: yieldPercent }))
      if (publishAspirinStage.fulfilled.match(result)) navigate(`/aspirin-synthesis-stage?aspirin_synthesis_stage_id=${result.payload.aspirin_stage_id}`)
    }}>
      <Form.Group controlId="aspirin-description"><Form.Label>Описание этапа</Form.Label><Form.Control as="textarea" required rows={5} value={description} onChange={event => setDescription(event.target.value)} /></Form.Group>
      <Form.Group controlId="aspirin-duration"><Form.Label>Длительность синтеза, мин.</Form.Label><Form.Control type="number" required min={1} step={1} value={duration} onChange={event => setDuration(Number(event.target.value))} /></Form.Group>
      <Form.Group controlId="aspirin-yield"><Form.Label>Выход чистого аспирина, %</Form.Label><Form.Control type="number" required min={0} max={100} step="any" value={yieldPercent} onChange={event => setYieldPercent(Number(event.target.value))} /></Form.Group>
      <Button type="submit" disabled={busy || !description.trim()}>Опубликовать этап</Button>
      <Button type="button" variant="outline-danger" disabled={busy} onClick={() => { void dispatch(deleteAspirinStage(stage.aspirin_stage_id)) }}>Удалить черновик</Button>
    </Form>
  </section>
}

export function AspirinStageDraftPage() {
  const dispatch = useAspirinDispatch()
  const session = useAspirinSelector(state => state.aspirinAuthentication.session)
  const draft = useAspirinSelector(state => state.aspirinStages.draft)
  const busy = useAspirinSelector(selectAspirinBusy)
  const [name, setName] = useState('')
  const [image, setImage] = useState<File | undefined>(), [video, setVideo] = useState<File | undefined>()
  const [validation, setValidation] = useState('')
  useEffect(() => {
    if (!session) return
    const request = dispatch(loadAspirinDraft())
    return () => request.abort()
  }, [dispatch, session])
  if (!session) return <main className="aspirin-form-container"><h1>Добавление этапа аспирина</h1><p>Войдите, чтобы создать и опубликовать этап синтеза.</p><Link to="/aspirin-production-login">Войти</Link></main>
  return <main className="aspirin-form-container"><h1>{draft ? 'Черновик этапа аспирина' : 'Добавление этапа аспирина'}</h1>
    {draft ? <AspirinPublicationForm key={draft.aspirin_stage_id} stage={draft} /> : <Form className="aspirin-form" onSubmit={async event => {
      event.preventDefault()
      if (image && (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(image.type) || image.size > 10 * 1024 * 1024)) { setValidation('Изображение: JPEG, PNG, GIF или WebP до 10 МБ.'); return }
      if (video && (!['video/mp4', 'video/webm', 'video/quicktime'].includes(video.type) || video.size > 50 * 1024 * 1024)) { setValidation('Видео: MP4, WebM или MOV до 50 МБ.'); return }
      setValidation('')
      await dispatch(createAspirinStage({ aspirin_synthesis_stage_name: name.trim(), ...(image ? { aspirin_synthesis_stage_image: image } : {}), ...(video ? { aspirin_synthesis_stage_video: video } : {}) }))
    }}>
      <Form.Group controlId="aspirin-name"><Form.Label>Название этапа</Form.Label><Form.Control required value={name} onChange={event => setName(event.target.value)} /></Form.Group>
      <Form.Group controlId="aspirin-image"><Form.Label>Изображение этапа (до 10 МБ)</Form.Label><Form.Control type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={event => setImage((event.target as HTMLInputElement).files?.[0])} /></Form.Group>
      <Form.Group controlId="aspirin-video"><Form.Label>Видео этапа (до 50 МБ)</Form.Label><Form.Control type="file" accept="video/mp4,video/webm,video/quicktime" onChange={event => setVideo((event.target as HTMLInputElement).files?.[0])} /></Form.Group>
      {validation && <Alert variant="danger">{validation}</Alert>}
      <Button type="submit" disabled={busy || !name.trim()}>Создать черновик этапа</Button>
    </Form>}
  </main>
}
