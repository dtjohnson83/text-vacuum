import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import TextVacuum from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <TextVacuum />
  </StrictMode>,
)
