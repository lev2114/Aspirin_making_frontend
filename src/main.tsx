import { Provider } from 'react-redux'
import { aspirinStore } from './store'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={aspirinStore}><BrowserRouter><App /></BrowserRouter></Provider>
  </StrictMode>,
)
