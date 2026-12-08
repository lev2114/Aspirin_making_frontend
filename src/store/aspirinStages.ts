import { createAsyncThunk, createSlice, type PayloadAction, isPending, isRejected, isFulfilled } from '@reduxjs/toolkit'
import axios from 'axios'
import { AspirinApi, type HandlerAspirinSynthesisStageResponse, type HandlerPublishAspirinSynthesisStageRequest } from '../api/generated/Api'
import { aspirinErrorMessage } from '../api/aspirinAuthentication'
import { STAGES_MOCK } from '../data/stages'
import type { Stage } from '../types/stage'
import { aspirinAuthenticated, aspirinLoggedOut, aspirinSessionExpired, type AspirinAuthenticationState } from './aspirinAuth'

type Source = 'api' | 'mock'
type ReadKey = 'list' | 'feed' | 'draft' | 'icon'
interface AspirinDraftIcon { aspirin_stage_id: number | null; aspirin_stage_count: number }
export interface AspirinStagesState {
  maxDuration: number | null
  stages: Stage[]
  stage: Stage | null
  draft: Stage | null
  icon: AspirinDraftIcon
  sources: Partial<Record<ReadKey, Source>>
  requests: Partial<Record<ReadKey, string>>
  pending: Record<string, boolean>
  error: string | null
  revision: number
}
const initialState: AspirinStagesState = {
  maxDuration: null, stages: [], stage: null, draft: null,
  icon: { aspirin_stage_id: null, 
    aspirin_stage_count: 0 },
    sources: {}, 
    requests: {}, 
    pending: {}, 
    error: null, 
    revision: 0,
}
type AspirinThunkState = { aspirinAuthentication: AspirinAuthenticationState; aspirinStages: AspirinStagesState }
const aspirinThunk = createAsyncThunk.withTypes<{ state: AspirinThunkState; rejectValue: string }>()
function stageFromApi(value: HandlerAspirinSynthesisStageResponse | null | undefined): Stage | null {
  if (value == null) return null
  if (!Number.isInteger(value.aspirin_stage_id) || !value.aspirin_stage_name) throw new Error('Некорректный этап в ответе сервера.')
  return {
    aspirin_stage_id: value.aspirin_stage_id!, aspirin_stage_name: value.aspirin_stage_name,
    aspirin_stage_description: value.aspirin_stage_description ?? '',
    aspirin_stage_image: value.aspirin_stage_image ?? null, aspirin_stage_video: value.aspirin_stage_video ?? null,
    synthesis_duration_minutes: value.synthesis_duration_minutes ?? null, pure_aspirin_yield_percent: value.pure_aspirin_yield_percent ?? null,
    aspirin_synthesis_like_count: value.aspirin_synthesis_like_count ?? 0, is_creator: value.is_creator ?? 0, is_liked: value.is_liked ?? 0,
  }
}
function client(token: string | null) {
  return new AspirinApi({ baseURL: '/api', timeout: 15000, headers: token ? { Authorization: `Bearer ${token}` } : {} }).aspirinStages
}
function tokenOf(state: AspirinThunkState) { return state.aspirinAuthentication.session?.token ?? null }
function assertSession(state: AspirinThunkState, token: string | null) {
  if (tokenOf(state) !== token) throw new Error('Сессия пользователя изменилась.')
}
function isUnavailable(error: unknown) {
  return !axios.isCancel(error) && (!axios.isAxiosError(error) || !error.response || error.response.status >= 500)
}
async function guestRead<T>(token: string | null, signal: AbortSignal, read: () => Promise<T>, mock: () => T): Promise<{ data: T; source: Source }> {
  if (!token && import.meta.env.VITE_USE_API === 'false') return { data: mock(), source: 'mock' }
  try { return { data: await read(), source: 'api' } }
  catch (error) {
    if (!token && !signal.aborted && isUnavailable(error)) return { data: mock(), source: 'mock' }
    throw error
  }
}
export const loadAspirinStages = aspirinThunk('aspirinStages/list', async (_, api) => {
  const token = tokenOf(api.getState()), maxDuration = api.getState().aspirinStages.maxDuration
  try {
    const result = await guestRead(token, api.signal, async () => {
      const response = await client(token).getAspirinStages(maxDuration === null ? {} : { max_synthesis_duration_minutes: maxDuration }, { signal: api.signal })
      if (!Array.isArray(response.data.data)) throw new Error('Некорректный список этапов.')
      return response.data.data.map(stage => stageFromApi(stage)!)
    }, () => STAGES_MOCK.filter(stage => maxDuration === null || stage.synthesis_duration_minutes !== null && stage.synthesis_duration_minutes <= maxDuration))
    assertSession(api.getState(), token)
    return result
  } catch (error) { if (token && tokenOf(api.getState()) === token && axios.isAxiosError(error) && error.response?.status === 401) api.dispatch(aspirinSessionExpired()); return api.rejectWithValue(aspirinErrorMessage(error)) }
})

export const loadAspirinStage = aspirinThunk('aspirinStages/feed', async ({ id, next = false }: { id: number | null; next?: boolean }, api) => {
  const token = tokenOf(api.getState())
  try {
    const result = await guestRead(token, api.signal, async () => {
      const response = id === null ? await client(token).getAspirinFeed({ signal: api.signal }) : await client(token).getAspirinStage(id, { next }, { signal: api.signal })
      if (!response.data || !Object.hasOwn(response.data, 'data')) throw new Error('Некорректный ответ этапа.')
      return stageFromApi(response.data.data)
    }, () => {
      if (id === null) return STAGES_MOCK[0] ?? null
      const index = STAGES_MOCK.findIndex(stage => stage.aspirin_stage_id === id)
      return index < 0 ? null : STAGES_MOCK[next ? (index + 1) % STAGES_MOCK.length : index]
    })
    assertSession(api.getState(), token)
    return result
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return { data: null, source: 'api' as const }
    if (token && tokenOf(api.getState()) === token && axios.isAxiosError(error) && error.response?.status === 401) api.dispatch(aspirinSessionExpired())
    return api.rejectWithValue(aspirinErrorMessage(error))
  }
})
export const loadAspirinDraft = aspirinThunk('aspirinStages/draft', async (_, api) => {
  const token = tokenOf(api.getState())
  if (!token) return { data: null, source: 'api' as const }
  try {
    const response = await client(token).getAspirinDraft({ signal: api.signal })
    assertSession(api.getState(), token)
    return { data: stageFromApi(response.data.data), source: 'api' as const }
  } catch (error) { if (token && tokenOf(api.getState()) === token && axios.isAxiosError(error) && error.response?.status === 401) api.dispatch(aspirinSessionExpired()); return api.rejectWithValue(aspirinErrorMessage(error)) }
})
export const loadAspirinDraftIcon = aspirinThunk('aspirinStages/icon', async (_, api) => {
  const token = tokenOf(api.getState())
  try {
    const result = await guestRead(token, api.signal, async () => {
      const response = await client(token).getAspirinDraftIcon({ signal: api.signal })
      if (!response.data.data || typeof response.data.data.aspirin_stage_count !== 'number') throw new Error('Некорректный индикатор черновика.')
      return { aspirin_stage_id: response.data.data.aspirin_stage_id ?? null, aspirin_stage_count: response.data.data.aspirin_stage_count }
    }, () => ({ aspirin_stage_id: null, aspirin_stage_count: 0 }))
    assertSession(api.getState(), token)
    return result
  } catch (error) { if (token && tokenOf(api.getState()) === token && axios.isAxiosError(error) && error.response?.status === 401) api.dispatch(aspirinSessionExpired()); return api.rejectWithValue(aspirinErrorMessage(error)) }
})
export interface CreateAspirinStage {
  aspirin_synthesis_stage_name: string
  aspirin_synthesis_stage_image?: File
  aspirin_synthesis_stage_video?: File
}
const writeAllowed = (_: unknown, api: { getState: () => AspirinThunkState }) => Boolean(tokenOf(api.getState())) && Object.keys(api.getState().aspirinStages.pending).length === 0 && !api.getState().aspirinAuthentication.pending
export const createAspirinStage = aspirinThunk('aspirinStages/create', async (fields: CreateAspirinStage, api) => {
  const token = tokenOf(api.getState())
  try {
    const response = await client(token).createAspirinStage(fields, { signal: api.signal })
    assertSession(api.getState(), token)
    const stage = stageFromApi(response.data.data)
    if (!stage) throw new Error('Сервер не вернул созданный этап.')
    return stage
  } catch (error) { if (token && tokenOf(api.getState()) === token && axios.isAxiosError(error) && error.response?.status === 401) api.dispatch(aspirinSessionExpired()); return api.rejectWithValue(aspirinErrorMessage(error)) }
}, { condition: writeAllowed })
export const publishAspirinStage = aspirinThunk('aspirinStages/publish', async (fields: HandlerPublishAspirinSynthesisStageRequest, api) => {
  const token = tokenOf(api.getState())
  try {
    const response = await client(token).publishAspirinStage(fields, { signal: api.signal })
    assertSession(api.getState(), token)
    const stage = stageFromApi(response.data.data)
    if (!stage) throw new Error('Сервер не вернул опубликованный этап.')
    return stage
  } catch (error) { if (token && tokenOf(api.getState()) === token && axios.isAxiosError(error) && error.response?.status === 401) api.dispatch(aspirinSessionExpired()); return api.rejectWithValue(aspirinErrorMessage(error)) }
}, { condition: writeAllowed })
export const deleteAspirinStage = aspirinThunk('aspirinStages/delete', async (id: number, api) => {
  const token = tokenOf(api.getState())
  try {
    await client(token).deleteAspirinStage(id, { signal: api.signal })
    assertSession(api.getState(), token)
    return id
  } catch (error) { if (token && tokenOf(api.getState()) === token && axios.isAxiosError(error) && error.response?.status === 401) api.dispatch(aspirinSessionExpired()); return api.rejectWithValue(aspirinErrorMessage(error)) }
}, { condition: writeAllowed })
export const likeAspirinStage = aspirinThunk('aspirinStages/like', async ({ id, like }: { id: number; like: 0 | 1 }, api) => {
  const token = tokenOf(api.getState())
  try {
    const response = await client(token).setAspirinStageLike(id, { like }, { signal: api.signal })
    assertSession(api.getState(), token)
    const data = response.data.data
    if (!data || typeof data.aspirin_synthesis_like_count !== 'number' || typeof data.like !== 'number') throw new Error('Некорректный ответ лайка.')
    return { id, like: data.like, count: data.aspirin_synthesis_like_count }
  } catch (error) { if (token && tokenOf(api.getState()) === token && axios.isAxiosError(error) && error.response?.status === 401) api.dispatch(aspirinSessionExpired()); return api.rejectWithValue(aspirinErrorMessage(error)) }
}, { condition: writeAllowed })
const aspirinOperations = [loadAspirinStages, loadAspirinStage, loadAspirinDraft, loadAspirinDraftIcon, createAspirinStage, publishAspirinStage, deleteAspirinStage, likeAspirinStage] as const
const aspirinStagesSlice = createSlice({
  name: 'aspirinStages', initialState,
  reducers: {
    setAspirinDuration(state, action: PayloadAction<number | null>) { state.maxDuration = action.payload },
    clearAspirinError(state) { state.error = null },
  },
  extraReducers: builder => {
    // Reset filters, private data, and in-flight request identifiers on every session change.
    builder.addCase(aspirinLoggedOut, () => initialState)
      .addCase(aspirinSessionExpired, () => initialState)
      .addCase(aspirinAuthenticated, () => initialState)
    for (const [key, thunk] of [['list', loadAspirinStages], ['feed', loadAspirinStage], ['draft', loadAspirinDraft], ['icon', loadAspirinDraftIcon]] as const) {
      builder.addCase(thunk.pending, (state, action) => {
        state.requests[key] = action.meta.requestId
        state.error = null
        if (key === 'feed') state.stage = null
      })
    }
    builder.addCase(loadAspirinStages.fulfilled, (state, action) => {
      if (state.requests.list !== action.meta.requestId) return
      state.stages = action.payload.data; state.sources.list = action.payload.source
    }).addCase(loadAspirinStage.fulfilled, (state, action) => {
      if (state.requests.feed !== action.meta.requestId) return
      state.stage = action.payload.data; state.sources.feed = action.payload.source
    }).addCase(loadAspirinDraft.fulfilled, (state, action) => {
      if (state.requests.draft !== action.meta.requestId) return
      state.draft = action.payload.data; state.sources.draft = action.payload.source
      state.icon = { aspirin_stage_id: state.draft?.aspirin_stage_id ?? null, aspirin_stage_count: state.draft ? 1 : 0 }
    }).addCase(loadAspirinDraftIcon.fulfilled, (state, action) => {
      if (state.requests.icon !== action.meta.requestId) return
      state.icon = action.payload.data; state.sources.icon = action.payload.source
    }).addCase(createAspirinStage.fulfilled, (state, action) => {
      if (!state.pending[action.meta.requestId]) return
      state.draft = action.payload; state.icon = { aspirin_stage_id: action.payload.aspirin_stage_id, aspirin_stage_count: 1 }; state.revision++
    }).addCase(publishAspirinStage.fulfilled, (state, action) => {
      if (!state.pending[action.meta.requestId]) return
      state.draft = null; state.icon = initialState.icon; state.stage = action.payload; state.revision++
    }).addCase(deleteAspirinStage.fulfilled, (state, action) => {
      if (!state.pending[action.meta.requestId]) return
      state.stages = state.stages.filter(stage => stage.aspirin_stage_id !== action.payload)
      if (state.stage?.aspirin_stage_id === action.payload) state.stage = null
      if (state.draft?.aspirin_stage_id === action.payload) { state.draft = null; state.icon = initialState.icon }
      state.revision++
    }).addCase(likeAspirinStage.fulfilled, (state, action) => {
      if (!state.pending[action.meta.requestId]) return
      const { id, like, count } = action.payload
      for (const stage of [...state.stages, state.stage]) if (stage?.aspirin_stage_id === id) { stage.is_liked = like; stage.aspirin_synthesis_like_count = count }
    })
    builder.addMatcher(isPending(...aspirinOperations), (state, action) => {
      state.pending[action.meta.requestId] = true
      state.error = null
    }).addMatcher(isRejected(...aspirinOperations), (state, action) => {
      if (state.pending[action.meta.requestId] && !action.meta.aborted) state.error = (action.payload as string) || action.error.message || 'Ошибка запроса этапов.'
      delete state.pending[action.meta.requestId]
    }).addMatcher(isFulfilled(...aspirinOperations), (state, action) => { delete state.pending[action.meta.requestId] })
  },
})
export const { setAspirinDuration, clearAspirinError } = aspirinStagesSlice.actions
export default aspirinStagesSlice.reducer
