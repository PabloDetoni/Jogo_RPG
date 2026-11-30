import { useState } from 'react'
import { urlDaArte } from '../../arte/indice.js'
import Botao from '../../componentes/Botao.jsx'
import Tela from '../../componentes/Tela.jsx'
import CamadaAnimada from '../../componentes/cenario/CamadaAnimada.jsx'
import { useReduzirMovimento } from '../../componentes/cenario/useReduzirMovimento.js'
import CenaEmCamadas from '../../componentes/cenario/CenaEmCamadas.jsx'
import Noite from '../../componentes/cenario/Noite.jsx'
import { luzesDoMapa } from '../../dados/noite.js'
import { pontoEmPorcentagem } from '../../componentes/cenario/naImagem.js'
import { desenharMapa, imagensDoMapa, prepararMapa } from '../../componentes/cenario/desenhoDoMapa.js'
import { estiloPosicao } from '../../componentes/posicao.js'
import { useAgora } from '../../componentes/useAgora.js'
import { animacoesDoCenario } from '../../dados/animacoesDoCenario.js'
import { camadasDoMapa } from '../../dados/arte.js'
import { biomas } from '../../dados/biomas.js'
import { posicoes } from '../../dados/posicoes.js'
import { useJogo } from '../../estado/contexto.js'
import { animacoesLigadas } from '../../regras/cenario.js'
import { podeJogarRodada, textoDasRodadas } from '../../regras/rodadasDoDia.js'

const pos = posicoes.mapa
const oceano = urlDaArte(camadasDoMapa.oceano)
const nomesDoPlanalto = { reino: 'Voltar ao Reino', fazenda: 'Fazenda', mina: 'Mina', lago: 'Lago' }

// O cadeado dos biomas fora do beta, desenhado em pixels (SVG), como as placas do Reino
function Cadeado() {
  return (
    <svg className="cadeado" viewBox="0 0 8 9" aria-hidden="true" shapeRendering="crispEdges">
      <path d="M2 4V2.5a2 2 0 0 1 4 0V4" fill="none" stroke="#f0a000" strokeWidth="1" />
      <rect x="1" y="4" width="6" height="5" fill="#f0a000" />
      <rect x="3.5" y="5.5" width="1" height="2" fill="#2b1d1a" />
    </svg>
  )
}

// O estandarte da justa (Parte 31), em pixels (SVG): o mastro, a bandeira com as cores dos dois cavaleiros e duas lanças
function Estandarte() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" shapeRendering="crispEdges">
      <rect x="5" y="1" width="1" height="10" fill="#5c3a1f" />
      <rect x="6" y="2" width="4" height="2" fill="#3b7dd8" />
      <rect x="6" y="4" width="4" height="2" fill="#d8473b" />
      <rect x="9" y="6" width="1" height="1" fill="#d8473b" />
      <rect x="4" y="1" width="3" height="1" fill="#ffd54a" />
      <path d="M1 10h1v-1h1v-1h1v-1h1v1h-1v1h-1v1h-1v1h-1z" fill="#e8d2a0" />
      <path d="M11 10h-1v-1h-1v-1h-1v1h1v1h1v1h1z" fill="#e8d2a0" />
    </svg>
  )
}

// Mapa em ovo (RF30). Em camadas com as peças do Pablo (21/10): o oceano (com ondas), os 4 biomas, o chão do Planalto
// e o anel de montanhas (enfeites) e, por cima, os lugares do Planalto. Cada lugar clica no formato do desenho dele e,
// com o mouse em cima (ou o foco do teclado), ganha o contorno dourado e a placa com o nome. Tundra, Vulcânico e
// Deserto ficam com as cores normais e só ao passar o mouse mostram o cadeado e "Em breve" (não abrem). O castelo volta
// ao Reino; Fazenda, Mina e Lago são os minijogos (RF54), com as rodadas de hoje; sem rodadas, a placa diz o motivo e
// o lugar não abre.
export default function Mapa() {
  const { estado, acoes } = useJogo()
  const agora = useAgora()
  const [emFoco, setEmFoco] = useState(null)
  const reduzirMovimento = useReduzirMovimento()
  const ligada = animacoesLigadas(estado.preferencias.animacoesDoCenario, reduzirMovimento)

  const doPlanalto = Object.entries(pos.planalto).map(([id, r]) => {
    if (id === 'reino') return { id, ...r, nome: nomesDoPlanalto.reino, detalhe: 'o castelo', aoAbrir: () => acoes.irPara('reino') }
    const pode = podeJogarRodada(estado.progresso.minijogosDoDia, id, agora)
    return {
      id,
      ...r,
      nome: nomesDoPlanalto[id],
      minijogo: true,
      bloqueado: !pode.ok,
      motivo: pode.ok ? null : pode.motivo,
      rodadas: textoDasRodadas(estado.progresso.minijogosDoDia, id, agora),
      aoAbrir: () => acoes.irPara(id),
    }
  })
  const dosBiomas = Object.entries(pos.biomas).map(([id, r]) => {
    const bioma = biomas.find((b) => b.id === id)
    return { id, ...r, nome: bioma.nome, bloqueado: !bioma.noBeta, detalhe: bioma.noBeta ? 'Jogar' : 'Em breve', aoAbrir: () => acoes.escolherBioma(id) }
  })
  // Da peça de cima para a de baixo: os lugares do Planalto, o anel de montanhas e o chão (sem clique) e os biomas
  const enfeites = Object.entries(pos.enfeites).map(([id, r]) => ({ id, ...r, clicavel: false }))
  const lugares = [...doPlanalto, ...enfeites, ...dosBiomas]
  const pecas = lugares.map((lugar) => ({ ...lugar, url: oceano ? urlDaArte(lugar.peca) : null }))
  const abrir = (id) => lugares.find((lugar) => lugar.id === id)?.aoAbrir?.()

  return (
    <Tela className="tela-ilustrada tela-mapa" imagemDeFundo={oceano}>
      <CenaEmCamadas
        imagem={pos.imagem}
        pecas={pecas}
        emFoco={emFoco}
        aoFocar={setEmFoco}
        aoAbrir={abrir}
        className={`cena-do-mapa${ligada ? ' cena-animada' : ''}`}
        estilo={{ '--periodo-das-ondas': `${animacoesDoCenario.ondas.periodo}s` }}
        atras={oceano && <div className="oceano-do-mapa" style={{ backgroundImage: `url("${oceano}")` }} aria-hidden="true" />}
        frente={
          oceano && (
            <>
              <CamadaAnimada imagem={pos.imagem} imagens={imagensDoMapa} preparar={prepararMapa} desenhar={desenharMapa} ligada={ligada} />
              {estado.preferencias.tema === 'escuro' && <Noite imagem={pos.imagem} luzes={luzesDoMapa} />}
            </>
          )
        }
      >
        {/* Parte 31: a justa para 2 jogadores (não gasta rodada do dia; sempre abre). O duelo da Parte 27 ficou guardado, sem botão */}
        <button type="button" className="justa-no-mapa" data-lugar="justa" style={{ left: `${pontoEmPorcentagem(pos.justa, pos.imagem).x}%`, top: `${pontoEmPorcentagem(pos.justa, pos.imagem).y}%` }} onClick={() => acoes.irPara('justa')} title="Justa — 2 jogadores">
          <Estandarte />
          <span className="placa-da-justa">Justa — 2 jogadores</span>
        </button>
        {/* Parte 40: o protótipo do multiplayer em rede, só no npm run dev */}
        {import.meta.env.DEV && (
          <button type="button" className="botao sala-em-rede-no-mapa" data-lugar="salaEmRede" onClick={() => acoes.irPara('salaEmRede')}>
            Sala em rede (protótipo)
          </button>
        )}
        {lugares
          .filter((lugar) => lugar.clicavel !== false)
          .map((lugar) => (
            <div
              key={lugar.id}
              className={`regiao-do-mapa${lugar.minijogo ? ' minijogo-no-mapa' : ''}${emFoco === lugar.id ? ' regiao-em-foco' : ''}${lugar.bloqueado ? ' regiao-bloqueada' : ''}`}
            >
              {/* O botão de verdade (teclado e leitor de tela); o mouse clica pelo desenho da peça */}
              <button
                type="button"
                data-lugar={lugar.id}
                className="regiao-area so-leitor"
                aria-disabled={lugar.bloqueado || undefined}
                onClick={() => !lugar.bloqueado && lugar.aoAbrir()}
                onFocus={() => setEmFoco(lugar.id)}
                onBlur={() => setEmFoco(null)}
                title={[lugar.nome, lugar.detalhe, lugar.rodadas, lugar.motivo].filter(Boolean).join(' · ')}
              >
                {lugar.nome}
              </button>
              {/* No toque (Parte 14) não há "mouse em cima": as placas aparecem sempre e tocar nelas também abre */}
              <div
                className="placa-do-lugar posicionado"
                style={estiloPosicao({
                  ...pontoEmPorcentagem(lugar.placa, pos.imagem),
                  toque: lugar.placa.toque ? pontoEmPorcentagem({ ...lugar.placa, ...lugar.placa.toque }, pos.imagem) : undefined,
                })}
                aria-hidden="true"
                onClick={() => !lugar.bloqueado && lugar.aoAbrir()}
              >
                {lugar.bloqueado && !lugar.minijogo && <Cadeado />}
                <strong>{lugar.nome}</strong>
                {lugar.detalhe && <span className="placa-do-lugar-detalhe">{lugar.detalhe}</span>}
                {lugar.rodadas && <span className="rodadas-do-dia">{lugar.rodadas}</span>}
                {lugar.motivo && <span className="placa-do-lugar-detalhe">{lugar.motivo}</span>}
              </div>
            </div>
          ))}
      </CenaEmCamadas>
      {/* Só no npm run dev: a arena da Fase 1, para testar o combate (e o roteiro do navegador) */}
      {import.meta.env.DEV && (
        <Botao em={pos.arenaDeTeste} onClick={() => acoes.escolherBioma('arena')}>
          Arena de teste
        </Botao>
      )}
    </Tela>
  )
}
