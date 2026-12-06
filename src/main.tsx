import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Polices : n'importer que celles utilisées par theme.css (Inter, Manrope, Sora, Fraunces sont installées).
import '@fontsource-variable/inter'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/cormorant-garamond'
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import '@fontsource-variable/manrope'
import '@fontsource-variable/fraunces/wght-italic.css'
import './kit/kit.css'
import './theme.css'
import { KitHost } from './kit'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <KitHost />
  </StrictMode>,
)
