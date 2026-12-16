import { render } from 'preact'
import { registerSW } from 'virtual:pwa-register'
import { App } from './app'
import { empiezaTiempo } from './lib/tiempo'
import { empiezaSubidas, leeConfigDeEnlace } from './lib/servidor'
import './styles.css'

registerSW({ immediate: true, onNeedRefresh() { location.reload() } })

const configurado = leeConfigDeEnlace()
empiezaTiempo()
empiezaSubidas()
if (configurado) setTimeout(() => alert('Listo: la app ya está configurada en este ordenador.'), 300)

render(<App />, document.getElementById('app')!)
