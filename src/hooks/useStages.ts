import { useEffect } from 'react'
import { useAspirinDispatch, useAspirinSelector } from '../store/hooks'
import { loadAspirinStages } from '../store/aspirinStages'

export function useStages() {
  const dispatch = useAspirinDispatch()
  const token = useAspirinSelector(state => state.aspirinAuthentication.session?.token)
  const { stages, maxDuration, sources, revision } = useAspirinSelector(state => state.aspirinStages)
  useEffect(() => {
    const request = dispatch(loadAspirinStages())
    return () => request.abort()
  }, [dispatch, token, maxDuration, revision])
  return { stages, maxDuration, source: sources.list }
}
