import { createBrowserRouter } from 'react-router'
import JogoComRotas from './JogoComRotas.jsx'
import RotaDaEquipe from './RotaDaEquipe.jsx'

// AS ROTAS (Parte 43; Parte 70, DW2). O jogo atende as rotas principais numa rota só (JogoComRotas: a tela acompanha o
// endereço e o endereço acompanha a tela, sem recarregar; regras/rotasDoJogo.js):
//   /  /entrar  /cadastro  /ranking (público)  /reino  /jogar  /conta (protegida)
// As páginas da equipe ficam em "/dev/..." (a guarda confere no banco: telas/equipe/AreaDaEquipe.jsx). Qualquer outro
// endereço mostra a "Página não encontrada" (rotas/PaginaNaoEncontrada.jsx), com o botão de voltar ao início.

export const rotas = [
  { path: '/dev/*', element: <RotaDaEquipe /> },
  { path: '*', element: <JogoComRotas /> },
]

export function criarRoteador() {
  return createBrowserRouter(rotas)
}
