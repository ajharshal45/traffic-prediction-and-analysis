import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/tokens.css'   // design tokens — must be first
import './styles/base.css'     // global reset + typography
import './index.css'           // legacy overrides (kept for backward compat)
import { AuthContextProvider } from './context/authContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthContextProvider>
        <App />
    </AuthContextProvider>
  </StrictMode>
)
