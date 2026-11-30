import { useContext } from 'react'
import { createPortal } from 'react-dom'
import { ContextoDaCamada } from './camadaDasJanelas.js'

// Põe o que está dentro na camada das janelas (componentes/camadaDasJanelas.js), por portal. Sem a camada (nos
// testes das telas, por exemplo), fica onde está.
export default function NaCamadaDasJanelas({ children }) {
  const camada = useContext(ContextoDaCamada)
  return camada ? createPortal(children, camada) : children
}
