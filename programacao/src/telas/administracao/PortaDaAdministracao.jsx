import { useEffect } from 'react'
import Tela from '../../componentes/Tela.jsx'
import { useJogo } from '../../estado/contexto.js'

// A tela "administracao" dentro do jogo (Parte 43): a Administração mora agora nas páginas da equipe, em "/dev"
// (telas/equipe/AreaDaEquipe.jsx, com a guarda que confere no banco). Quem volta para o jogo ("Voltar ao jogo" ou o
// Voltar do navegador) com a tela do jogo ainda nela vai para o Reino (ou para a Tela inicial, sem ninguém jogando).
export default function PortaDaAdministracao() {
  const { estado, acoes } = useJogo()
  useEffect(() => {
    acoes.irPara(estado.tipoJogador === 'nenhum' ? 'telaInicial' : 'reino')
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return <Tela />
}
