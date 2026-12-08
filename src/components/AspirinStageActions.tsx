import { Button } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import type { Stage } from '../types/stage'
import { useAspirinDispatch, useAspirinSelector } from '../store/hooks'
import { deleteAspirinStage, likeAspirinStage } from '../store/aspirinStages'
import { selectAspirinBusy } from '../store'

export function AspirinStageActions({ stage, afterDelete, showLike = true }: { stage: Stage; afterDelete?: string; showLike?: boolean }) {
  const dispatch = useAspirinDispatch()
  const session = useAspirinSelector(state => state.aspirinAuthentication.session)
  const busy = useAspirinSelector(selectAspirinBusy)
  const navigate = useNavigate()
  if (!session || !showLike && stage.is_creator !== 1) return null
  return <div className="aspirin-stage-actions">
    {showLike && <Button size="sm" disabled={busy} variant={stage.is_liked ? 'danger' : 'outline-danger'} aria-pressed={Boolean(stage.is_liked)}
      onClick={() => { void dispatch(likeAspirinStage({ id: stage.aspirin_stage_id, like: stage.is_liked ? 0 : 1 })) }}>
      {stage.is_liked ? '♥ Снять лайк' : '♡ Нравится'} ({stage.aspirin_synthesis_like_count})
    </Button>}
    {stage.is_creator === 1 && <Button size="sm" variant="danger" className="aspirin-delete-publication" disabled={busy}
      aria-label={`Удалить публикацию «${stage.aspirin_stage_name}»`} onClick={async () => {
      const result = await dispatch(deleteAspirinStage(stage.aspirin_stage_id))
      if (deleteAspirinStage.fulfilled.match(result) && afterDelete) navigate(afterDelete)
    }}>Удалить публикацию</Button>}
  </div>
}
