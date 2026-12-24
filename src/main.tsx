import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fredoka'
import '@fontsource/lilita-one/latin.css'
import './shared/base.css'
import { exporting, SendSaves } from './menu/Transfer'
import Hub from './menu/Hub'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {exporting ? <SendSaves/> : <Hub />}
  </StrictMode>,
)
