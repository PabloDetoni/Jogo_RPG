import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Jogo } from '../App.jsx'
import { useAutenticacao } from '../conta/autenticacao.js'
import { telas } from '../dados/telas.js'
import { useJogo } from '../estado/contexto.js'
import { decidirPelaRota, normalizarCaminho, rotaConhecida, rotaDaTela } from '../regras/rotasDoJogo.js'
import PaginaNaoEncontrada from './PaginaNaoEncontrada.jsx'

// Parte 70 (DW2): o jogo em todas as rotas principais (/, /entrar, /cadastro, /ranking, /reino, /jogar, /conta). É UMA
// rota só (rotas/roteador.jsx), então trocar de endereço nunca desmonta o jogo: a partida em andamento não reinicia.
// - chegou um endereço novo (digitado, F5, o Voltar do navegador, um <Link>): abre a tela dele (regras/rotasDoJogo.js);
// - a tela mudou dentro do jogo (um botão): o endereço acompanha, com navigate, sem recarregar.
// Endereço desconhecido: a página "Página não encontrada".
export default function JogoComRotas() {
  const { pathname } = useLocation()
  const conhecido = rotaConhecida(pathname)
  return conhecido ? <JogoSincronizado /> : <PaginaNaoEncontrada />
}

function JogoSincronizado() {
  const { estado, acoes } = useJogo()
  const { logado } = useAutenticacao()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const anterior = useRef({ tela: null, caminho: null })
  const { tela } = estado
  const emPartida = Boolean(estado.partidaAtual) || Boolean(telas[tela]?.naPartida)

  useEffect(() => {
    const caminho = normalizarCaminho(pathname)
    const antes = anterior.current
    anterior.current = { tela, caminho }
    if (caminho !== antes.caminho) {
      const decisao = decidirPelaRota({ caminho, tela, temJogador: Boolean(estado.perfilLocal), logado, emPartida })
      if (decisao.redirecionar) navigate(decisao.redirecionar, { replace: true })
      if (decisao.tela && decisao.tela !== tela) acoes.irPara(decisao.tela)
    } else if (tela !== antes.tela) {
      const alvo = rotaDaTela(tela)
      if (alvo !== caminho) navigate(alvo)
    }
  }, [pathname, tela]) // eslint-disable-line react-hooks/exhaustive-deps

  return <Jogo />
}
