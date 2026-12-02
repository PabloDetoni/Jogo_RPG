import { createBrowserRouter, Navigate } from 'react-router'
import { Jogo } from '../App.jsx'
import RotaDaEquipe from './RotaDaEquipe.jsx'

// AS ROTAS (Parte 43, React Router). O jogo inteiro continua em "/": as telas dele ficam no estado do jogo, como antes.
// As páginas da equipe são rotas de verdade, em "/dev/...", na mesma aba (o jogo trava "uma conta por aba"), com o
// histórico do navegador (o Voltar dele funciona) e uma guarda que confere no banco (telas/equipe/AreaDaEquipe.jsx).
// Não existe "/admin": qualquer outro endereço volta para "/" sem deixar rastro no histórico.

export const rotas = [
  { path: '/', element: <Jogo /> },
  { path: '/dev/*', element: <RotaDaEquipe /> },
  { path: '*', element: <Navigate to="/" replace /> },
]

export function criarRoteador() {
  return createBrowserRouter(rotas)
}
