import { useDispatch, useSelector } from 'react-redux'
import type { AspirinDispatch, AspirinRootState } from './index'
export const useAspirinDispatch = useDispatch.withTypes<AspirinDispatch>()
export const useAspirinSelector = useSelector.withTypes<AspirinRootState>()
