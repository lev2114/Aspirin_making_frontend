import { Button } from 'react-bootstrap'
import { useStages } from '../hooks/useStages'
import { useAspirinDispatch, useAspirinSelector } from '../store/hooks'
import { loadAspirinStages, setAspirinDuration } from '../store/aspirinStages'
import { selectAspirinBusy } from '../store'
import { DurationFilter } from '../components/DurationFilter'
import { StageCard } from '../components/StageCard'

export function GridPage() {
  const { stages, maxDuration, source } = useStages()
  const dispatch = useAspirinDispatch()
  const busy = useAspirinSelector(selectAspirinBusy)
  return <main className="aspirin-grid-wrapper">
    <h1>Этапы синтеза аспирина</h1>
    <DurationFilter key={maxDuration ?? 'all'} value={maxDuration} onApply={value => dispatch(setAspirinDuration(value))} />
    <Button size="sm" variant="outline-primary" disabled={busy} onClick={() => { void dispatch(loadAspirinStages()) }}>Обновить этапы</Button>
    {source === 'mock' && <p className="aspirin-source" role="status">Демонстрационные данные гостя · API недоступен или отключён</p>}
    <p className="result-count" aria-live="polite">Найдено этапов: {stages.length}</p>
    <section className="aspirin-grid-container" aria-label="Этапы синтеза">
      {stages.map(stage => <StageCard key={stage.aspirin_stage_id} stage={stage} />)}
      {stages.length === 0 && !busy && <p className="aspirin-empty-message">Опубликованные этапы синтеза по выбранному условию не найдены.</p>}
    </section>
  </main>
}
