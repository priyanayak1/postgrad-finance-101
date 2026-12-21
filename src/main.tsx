import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './theme/base.css'
import './theme/components.css'
import './theme/simulator.css'
import App from './App.tsx'
import { ProgressProvider } from './storage/progress'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProgressProvider>
      <App />
    </ProgressProvider>
  </StrictMode>,
)
