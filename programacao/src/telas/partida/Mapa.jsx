import { useState } from 'react'
import Botao from '../../componentes/Botao.jsx'
import Tela from '../../componentes/Tela.jsx'
import CenaIlustrada from '../../componentes/cenario/CenaIlustrada.jsx'
import IconeDePixel from '../../componentes/ui/IconeDePixel.jsx'
import { useAgora } from '../../componentes/useAgora.js'
import { useToque } from '../../componentes/useToque.js'
import { telasIlustradas } from '../../arte/telasIlustradas.js'
import { biomas } from '../../dados/biomas.js'
import { cenaDoMapa } from '../../dados/cenasIlustradas.js'
import { posicoes } from '../../dados/posicoes.js'
import { useJogo } from '../../estado/contexto.js'
import { podeJogarRodada, textoDasRodadas } from '../../regras/rodadasDoDia.js'

const pos = posicoes.mapa
const nomesDoPlanalto = { reino: 'Voltar ao Reino', fazenda: 'Fazenda', mina: 'Mina', lago: 'Lago', arena: 'Arena' }

// O cadeado dos biomas fora do beta, desenhado em pixels (SVG)
function Cadeado() {
  return (
    <svg className="cadeado" viewBox="0 0 8 9" aria-hidden="true" shapeRendering="crispEdges">
      <path d="M2 4V2.5a2 2 0 0 1 4 0V4" fill="none" stroke="#f0a000" strokeWidth="1" />
      <rect x="1" y="4" width="6" height="5" fill="#f0a000" />
      <rect x="3.5" y="5.5" width="1" height="2" fill="#2b1d1a" />
    </svg>
  )
}

// Mapa em ovo (RF30). Parte 61: a imagem nova do mundo (os 4 biomas quase se encostando e a arena no Planalto). Cada
// bioma e cada lugar do Planalto é uma área de clique no formato do desenho (dados/cenasIlustradas.js), com o contorno
// dourado e a placa com o nome ao passar o mouse (no toque, as placas aparecem sempre). Tundra, Vulcânico e Deserto
// ficam com o cadeado por cima e não abrem. O castelo volta ao Reino; Fazenda, Mina e Lago são os minijogos (RF54),
// com as rodadas de hoje; a arena abre a escolha: a justa (2 jogadores aqui) ou a partida online.
export default function Mapa() {
  const { estado, acoes } = useJogo()
  const agora = useAgora()
  const toque = useToque()
  const [naArena, setNaArena] = useState(false)

  const dosBiomas = Object.entries(cenaDoMapa.biomas).map(([id, pontos]) => {
    const bioma = biomas.find((b) => b.id === id)
    return {
      id,
      nome: bioma.nome,
      pontos,
      bloqueado: !bioma.noBeta,
      aoAbrir: () => acoes.escolherBioma(id),
      placa: { ...cenaDoMapa.placasDosBiomas[id], detalhe: bioma.noBeta ? 'Jogar' : 'Em breve', icone: bioma.noBeta ? null : <Cadeado /> },
    }
  })
  const doPlanalto = Object.entries(cenaDoMapa.planalto).map(([id, pontos]) => {
    const placa = cenaDoMapa.placasDoPlanalto[id]
    if (id === 'reino') return { id, nome: nomesDoPlanalto.reino, pontos, aoAbrir: () => acoes.irPara('reino'), placa: { ...placa, detalhe: 'o castelo' } }
    if (id === 'arena') return { id, nome: nomesDoPlanalto.arena, pontos, aoAbrir: () => setNaArena(true), placa: { ...placa, detalhe: 'contra ou com outros jogadores', icone: <IconeDePixel nome="arena" /> } }
    const pode = podeJogarRodada(estado.progresso.minijogosDoDia, id, agora)
    return {
      id,
      nome: nomesDoPlanalto[id],
      pontos,
      bloqueado: !pode.ok,
      aoAbrir: () => acoes.irPara(id),
      placa: { ...placa, detalhe: [textoDasRodadas(estado.progresso.minijogosDoDia, id, agora), pode.ok ? null : pode.motivo].filter(Boolean).join(' · ') },
    }
  })
  // os biomas primeiro (embaixo); os lugares do Planalto por cima
  const areas = [...dosBiomas, ...doPlanalto]
  const floresta = biomas.find((b) => b.id === 'floresta')

  return (
    <Tela className="tela-ilustrada tela-mapa tela-mapa-ilustrada">
      <CenaIlustrada imagens={telasIlustradas.mapa} noite={estado.preferencias.tema === 'escuro'} areas={areas} placasSempre={toque} className="cena-do-mapa" />
      {/* Parte 61: a arena do Planalto: a justa para 2 jogadores aqui (Parte 31) ou a partida online (Parte 45) */}
      {naArena && (
        <div className="escolha-da-arena posicionado" role="dialog" aria-label="Arena" style={{ left: '50%', top: '72%' }}>
          <strong>
            <IconeDePixel nome="arena" /> Arena
          </strong>
          <p>Lute contra outro jogador ou junte-se a amigos.</p>
          <div className="linha">
            <Botao onClick={() => acoes.irPara('justa')}>Justa: 2 jogadores aqui</Botao>
            {floresta?.noBeta && <Botao onClick={() => acoes.escolherBioma('floresta')}>Partida online (Floresta)</Botao>}
            <Botao onClick={() => setNaArena(false)}>Fechar</Botao>
          </div>
        </div>
      )}
      {/* Só no npm run dev: a arena da Fase 1, para testar o combate (e o roteiro do navegador) */}
      {import.meta.env.DEV && (
        <Botao em={pos.arenaDeTeste} onClick={() => acoes.escolherBioma('arena')}>
          Arena de teste
        </Botao>
      )}
    </Tela>
  )
}
