import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Privacidad from '../../shared/Privacidad'
import Terminos from '../../shared/Terminos'
import AvisoLegal from '../../shared/AvisoLegal'
import Soporte from '../../shared/Soporte'

// Páginas públicas (se abren sin iniciar sesión). Son las URLs que se dan a
// Google Play / Apple como política de privacidad, términos y soporte.
const LEGAL_ROUTES = {
  '/privacidad': Privacidad,
  '/terminos': Terminos,
  '/aviso': AvisoLegal,
  '/aviso-legal': AvisoLegal,
  '/soporte': Soporte,
}

const path = window.location.pathname.replace(/\/+$/, '').toLowerCase()
const LegalPage = LEGAL_ROUTES[path]

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {LegalPage ? <LegalPage onBack={() => window.location.assign('/')} /> : <App />}
  </StrictMode>,
)
