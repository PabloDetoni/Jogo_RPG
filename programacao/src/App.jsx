import { lazy, Suspense, useEffect, useState } from 'react'
import { aplicarPreferencias, prepararAudio, tocarMusica } from './audio/gerenciador.js'
import Avisos from './componentes/Avisos.jsx'
import { ContextoDaCamada } from './componentes/camadaDasJanelas.js'
import ControleDaTelaCheia from './componentes/ControleDaTelaCheia.jsx'
import AbrindoATela from './componentes/AbrindoATela.jsx'
import GireOCelular from './componentes/GireOCelular.jsx'
import { useToque } from './componentes/useToque.js'
import { preCarregarCenario } from './componentes/cenario/preCarregar.js'
import { ferramentasDeDevLigadas } from './regras/administracao.js'
import { useJogo } from './estado/contexto.js'
import ProvedorDoJogo from './estado/ProvedorDoJogo.jsx'
import { ProvedorDeAutenticacao } from './conta/AuthContext.jsx'
import { useAutenticacao } from './conta/autenticacao.js'
import { componentesDasJanelas } from './janelas/index.js'
import { arteDaInterfaceNaRaiz } from './componentes/ui/arteDaInterface.js'
import { componentesDasTelas, preCarregarTelas } from './telas/index.js'
import { musicaDaTela } from './regras/som.js'
import { marcarModoDev } from './rotas/navegar.js'

// O painel DEV é carregado à parte (Parte 15): no npm run dev e, no jogo publicado, só para a equipe no modo dev
const PainelDev = lazy(() => import('./componentes/PainelDev.jsx'))

// A tela atual do jogo fica no estado do jogo (estado/estadoDoJogo.js). Parte 43: o jogo é a rota "/" (rotas/roteador.jsx;
// o ProvedorDoJogo fica em volta do roteador, em main.jsx, para o estado não se perder nas páginas da equipe). Este App
// junta os dois para quem monta o jogo sem rotas (os testes).
export default function App() {
  return (
    <ProvedorDoJogo>
      <ProvedorDeAutenticacao>
        <Jogo />
      </ProvedorDeAutenticacao>
    </ProvedorDoJogo>
  )
}

// A arte da interface que já chegou (Fase 4.5): molduras, botões e quadradinhos de pixel art, por variáveis de CSS
const arteDaInterface = arteDaInterfaceNaRaiz()

export function Jogo() {
  const { estado, acoes } = useJogo()
  const TelaAtual = componentesDasTelas[estado.tela]
  // Parte 43: a marca do modo dev nesta aba, para as páginas da equipe (/dev) abrirem também depois do F5
  const idDaConta = estado.conta?.id ?? null
  const emModoDev = Boolean(estado.modoDev)
  useEffect(() => {
    if (idDaConta) marcarModoDev(emModoDev ? idDaConta : null)
  }, [idDaConta, emModoDev])
  // Toque (Parte 14): com o dedo como jeito de apontar, a moldura ganha data-toque (letra mínima, botões maiores, os
  // controles da partida); com mouse e teclado, nada muda. Em pé, a tela "Gire o celular" cobre tudo.
  const { toque, girar } = useToque()
  useEffect(() => {
    if (toque) document.documentElement.dataset.toque = 'sim'
    else delete document.documentElement.dataset.toque
  }, [toque])
  // Girou para em pé no meio da partida, sem janela aberta: pausa (se puder; em combate, a partida segue)
  const semJanela = estado.janelas.length === 0
  useEffect(() => {
    if (girar && estado.tela === 'partida' && semJanela) acoes.esc()
  }, [girar]) // eslint-disable-line react-hooks/exhaustive-deps

  // Som (Fase 4, TASK-105): o áudio espera o primeiro clique; Música, Som e o mudo seguem as Configurações; a música
  // muda com a tela (na partida, a Partida pede a do combate e a do chefe; no Resumo, a fanfarra pelo resultado)
  useEffect(() => prepararAudio(), [])
  // Parte 69 (mais leve): as telas à parte baixam em segundo plano logo depois da primeira tela
  useEffect(() => {
    const relogio = setTimeout(preCarregarTelas, 1200)
    return () => clearTimeout(relogio)
  }, [])
  useEffect(() => aplicarPreferencias(estado.preferencias), [estado.preferencias])
  useEffect(() => tocarMusica(musicaDaTela(estado.tela, { resultado: estado.ultimoResultado?.resultado })), [estado.tela]) // eslint-disable-line react-hooks/exhaustive-deps
  // As imagens das telas ilustradas chegam antes de a tela abrir (componentes/cenario/preCarregar.js)
  useEffect(() => preCarregarCenario(estado.tela, estado.preferencias.tema === 'escuro'), [estado.tela, estado.preferencias.tema])
  return (
    <>
      <Moldura>
        {/* Parte 35: as telas carregadas à parte (telas/index.js) mostram a moldura vazia por um instante */}
        <Suspense fallback={<AbrindoATela />}>
          <TelaAtual key={estado.tela} />
        </Suspense>
      </Moldura>
      {girar && <GireOCelular />}
      {ferramentasDeDevLigadas({ dev: import.meta.env.DEV, modoDev: Boolean(estado.modoDev) }) && (
        <Suspense fallback={null}>
          <PainelDev />
        </Suspense>
      )}
    </>
  )
}

// A caixa 16:9 que cabe na janela (o tema muda as cores dela), com os avisos, a camada das janelas (Parte 42) e o selo do
// modo dev. Parte 43: as páginas da equipe usam a mesma moldura (as Configurações e o "?" abrem do mesmo jeito).
export function Moldura({ children, className = '' }) {
  const { estado } = useJogo()
  const { toque } = useToque()
  const [camada, setCamada] = useState(null)
  return (
    <div className={`moldura ${arteDaInterface.classes} ${className}`} style={arteDaInterface.estilo} data-tema={estado.preferencias.tema} data-toque={toque ? 'sim' : undefined}>
      <ContextoDaCamada.Provider value={camada}>
        {children}
        <Avisos />
        <AvisoDaPontuacao />
        <div className="camada-das-janelas" ref={setCamada}>
          {estado.janelas.map((id) => {
            const JanelaAberta = componentesDasJanelas[id]
            return <JanelaAberta key={id} />
          })}
        </div>
      </ContextoDaCamada.Provider>
      <ControleDaTelaCheia />
      {/* Parte 15: a equipe no modo dev sabe que está num teste (nada vai para a nuvem nem para o ranking) */}
      {estado.modoDev && (
        <span className="selo-modo-dev" role="status">
          MODO DEV · teste
        </span>
      )}
    </div>
  )
}

// Parte 70 (DW2): a pontuação pendente foi registrada (ou não deu) depois do login ou do cadastro
function AvisoDaPontuacao() {
  const { avisoDaPontuacao, esquecerAviso } = useAutenticacao()
  if (!avisoDaPontuacao) return null
  return (
    <div className={`aviso-da-pontuacao aviso-da-pontuacao-${avisoDaPontuacao.tipo}`} role="status">
      <span>{avisoDaPontuacao.texto}</span>
      <button type="button" className="botao" onClick={esquecerAviso}>
        OK
      </button>
    </div>
  )
}
