import { nomesDasTelasIlustradas } from '../dados/arte.js'
import { urlDaArte } from './indice.js'

// Partes 60 a 64: o endereço das imagens de cada tela ilustrada (dia e noite), pelos nomes de dados/arte.js
export const telasIlustradas = Object.fromEntries(
  Object.entries(nomesDasTelasIlustradas).map(([tela, nomes]) => [tela, { dia: urlDaArte(nomes.dia), noite: nomes.noite ? urlDaArte(nomes.noite) : null }]),
)
