import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Provider } from 'react-redux'
import { store } from './store/store.js'
//registra L.tileLayer.grayscale no bundle principal (não no chunk lazy do Map), pra não correr risco
//de alguém clicar em "Tipo de Mapa" (sempre visível, não é lazy) antes desse chunk terminar de carregar
import './utils/TileLayer.Grayscale'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)
