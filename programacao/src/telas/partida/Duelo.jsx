import { useEffect, useRef, useState } from 'react'
import { tocarEfeito } from '../../audio/gerenciador.js'
import Tela from '../../componentes/Tela.jsx'
import { useToque } from '../../componentes/useToque.js'
import { coresDoDuelo, duelo as config, teclasDoDuelo } from '../../dados/duelo.js'
import { useJogo } from '../../estado/contexto.js'
import { cargaDoPoder, direcaoDoJoystick, novoDuelo, passoDoDuelo, poseDoLutador } from '../../regras/duelo.js'

// O DUELO para 2 jogadores no mesmo aparelho (Parte 27; o extra "Multiplayer local"). Minijogo do Planalto, 8-bit, de
// lado. As regras ficam em regras/duelo.js; aqui só o desenho (um canvas de 320 × 180, pixelado), as teclas, os
// joysticks do toque e o placar (em React, por cima). Não dá XP nem ouro, não entra no ranking, não gasta rodada do dia.
// O tema decide o céu: claro = dia, escuro = noite (com estrelas e lua).

const { largura: L, altura: A, chao: CHAO } = config.tela
const SOLTO = { esquerda: false, direita: false, cima: false, baixo: false, poder: false }

export default function Duelo() {
  const { estado, acoes } = useJogo()
  const { toque } = useToque()
  const noite = estado.preferencias.tema === 'escuro'
  const tela = useRef(null)
  const [inicial] = useState(novoDuelo)
  const jogo = useRef(inicial)
  const botoes = useRef([{ ...SOLTO }, { ...SOLTO }])
  const [placar, setPlacar] = useState(() => resumo(inicial))
  // o toque muda os botões do jogador (o mesmo lugar que o teclado)
  const mudarBotoes = (jogador, novo) => (botoes.current[jogador] = { ...botoes.current[jogador], ...novo })

  // As teclas (o mesmo teclado): A D W S F e as setas e L. As setas e o espaço não rolam a página.
  useEffect(() => {
    const mudar = (evento, apertado) => {
      const tecla = teclasDoDuelo[evento.code]
      if (!tecla || evento.repeat) {
        if (tecla) evento.preventDefault()
        return
      }
      evento.preventDefault()
      const [jogador, botao] = tecla
      botoes.current[jogador] = { ...botoes.current[jogador], [botao]: apertado }
    }
    const apertar = (evento) => mudar(evento, true)
    const soltar = (evento) => mudar(evento, false)
    const largar = () => (botoes.current = [{ ...SOLTO }, { ...SOLTO }])
    window.addEventListener('keydown', apertar)
    window.addEventListener('keyup', soltar)
    window.addEventListener('blur', largar)
    return () => {
      window.removeEventListener('keydown', apertar)
      window.removeEventListener('keyup', soltar)
      window.removeEventListener('blur', largar)
    }
  }, [])

  // O laço: as regras andam no tempo da tela (parado com a aba escondida) e o desenho acompanha
  useEffect(() => {
    let pedido = 0
    let antes = performance.now()
    let ultimoPlacar = ''
    const quadro = (agora) => {
      const ms = document.hidden ? 0 : agora - antes
      antes = agora
      if (ms > 0) {
        jogo.current = passoDoDuelo(jogo.current, botoes.current, ms)
        for (const som of jogo.current.sons) tocarEfeito(som)
      }
      desenhar(tela.current, jogo.current, noite)
      const novo = resumo(jogo.current)
      const chave = JSON.stringify(novo)
      if (chave !== ultimoPlacar) {
        ultimoPlacar = chave
        setPlacar(novo)
      }
      pedido = requestAnimationFrame(quadro)
    }
    pedido = requestAnimationFrame(quadro)
    if (import.meta.env.DEV) window.__duelo = { estado: () => jogo.current, botoes }
    return () => cancelAnimationFrame(pedido)
  }, [noite])

  const jogarDeNovo = () => {
    jogo.current = novoDuelo()
    setPlacar(resumo(jogo.current))
  }

  return (
    <Tela className="tela-duelo">
      <div className={`duelo${toque ? ' duelo-no-toque' : ''}`}>
        <div className="duelo-placar" aria-live="polite">
          {placar.lutadores.map((l, i) => (
            <div key={i} className={`duelo-jogador duelo-jogador-${i + 1}`}>
              <strong>{coresDoDuelo.lutadores[i].nome}</strong>
              <span className="duelo-vida" role="meter" aria-label={`Vida do ${coresDoDuelo.lutadores[i].nome}`} aria-valuemin={0} aria-valuemax={config.vidaMaxima} aria-valuenow={l.vida}>
                <span style={{ width: `${(l.vida / config.vidaMaxima) * 100}%`, background: coresDoDuelo.lutadores[i].corpo }} />
              </span>
              <span className="duelo-rodadas" aria-label={`${placar.placar[i]} rodada(s) ganha(s)`}>
                {Array.from({ length: config.rodadasParaVencer }, (_, k) => (
                  <i key={k} className={k < placar.placar[i] ? 'ganha' : ''} />
                ))}
              </span>
            </div>
          ))}
          <span className="duelo-rodada">Rodada {placar.rodada} · melhor de 3</span>
        </div>
        <canvas ref={tela} className="duelo-tela" width={L} height={A} aria-label="O duelo: os dois lutadores na arena do Planalto" />
        {placar.aviso && <div className="duelo-aviso">{placar.aviso}</div>}
        {placar.fim && (
          <div className="duelo-fim" role="dialog" aria-label="Fim do duelo">
            <strong>{placar.aviso}</strong>
            <p>Só diversão: o duelo não dá XP nem ouro e não entra no ranking.</p>
            <div className="duelo-fim-botoes">
              <button type="button" className="botao" onClick={jogarDeNovo}>
                Jogar de novo
              </button>
              <button type="button" className="botao" onClick={() => acoes.irPara('mapa')}>
                Voltar ao Mapa
              </button>
            </div>
          </div>
        )}
        {toque ? (
          <>
            <ControleDoToque jogador={0} aoMudar={mudarBotoes} />
            <ControleDoToque jogador={1} aoMudar={mudarBotoes} />
          </>
        ) : (
          <p className="duelo-teclas">
            <span>
              <b>Jogador 1:</b> A e D andam · W pula · S agacha · F poder (segure para carregar)
            </span>
            <span>
              <b>Jogador 2:</b> ← → andam · ↑ pula · ↓ agacha · L poder (segure para carregar)
            </span>
            <span>Dois toques para um lado: dash · segurar para trás: defende · o poder carregado quebra a defesa</span>
          </p>
        )}
        {!placar.fim && (
          <button type="button" className="botao duelo-voltar" onClick={() => acoes.irPara('mapa')}>
            Voltar ao Mapa
          </button>
        )}
      </div>
    </Tela>
  )
}

// O que o React mostra por cima (a vida, o placar, a rodada e o aviso do meio)
function resumo(e) {
  const nomes = coresDoDuelo.lutadores.map((l) => l.nome)
  let aviso = null
  if (e.fase === 'contagem') {
    const falta = config.msDaContagem - (e.agora - e.faseDesde)
    aviso = falta > config.msDaContagem * 0.66 ? `Rodada ${e.rodada}` : falta > config.msDaContagem * 0.33 ? 'Prontos...' : 'Lutem!'
  } else if (e.fase === 'fimDaRodada') aviso = e.vencedorDaRodada === null ? 'Empate! A rodada se repete' : `${nomes[e.vencedorDaRodada]} ganhou a rodada`
  else if (e.fase === 'fimDoDuelo') aviso = `${nomes[e.vencedor]} venceu o duelo!`
  return { lutadores: e.lutadores.map((l) => ({ vida: Math.ceil(l.vida) })), placar: e.placar, rodada: e.rodada, aviso, fim: e.fase === 'fimDoDuelo' }
}

// O joystick de cada jogador no toque (Parte 27): um de cada lado da tela, com o botão de poder ao lado. O polegar
// encosta em qualquer lugar da metade dele; arrastar anda, para cima pula, para baixo agacha; dois toques rápidos para
// um lado fazem o dash (as regras percebem o "apertar" duas vezes).
function ControleDoToque({ jogador, aoMudar }) {
  const [polegar, setPolegar] = useState(null)
  const mudar = (novo) => aoMudar(jogador, novo)
  const mover = (evento) => {
    if (!polegar || evento.pointerId !== polegar.id) return
    const dx = evento.clientX - polegar.x
    const dy = evento.clientY - polegar.y
    setPolegar({ ...polegar, dx, dy })
    mudar(direcaoDoJoystick(dx, dy))
  }
  const largar = () => {
    setPolegar(null)
    mudar({ esquerda: false, direita: false, cima: false, baixo: false })
  }
  return (
    <div className={`duelo-controle duelo-controle-${jogador + 1}`}>
      <div
        className="duelo-joystick-zona"
        onPointerDown={(evento) => {
          evento.currentTarget.setPointerCapture?.(evento.pointerId)
          setPolegar({ id: evento.pointerId, x: evento.clientX, y: evento.clientY, dx: 0, dy: 0 })
        }}
        onPointerMove={mover}
        onPointerUp={largar}
        onPointerCancel={largar}
        aria-label={`Joystick do ${coresDoDuelo.lutadores[jogador].nome}`}
      >
        <span className="duelo-joystick" style={polegar ? { transform: `translate(${Math.max(-40, Math.min(40, polegar.dx))}px, ${Math.max(-40, Math.min(40, polegar.dy))}px)` } : undefined} />
      </div>
      <button
        type="button"
        className="duelo-poder"
        style={{ background: coresDoDuelo.lutadores[jogador].corpo }}
        onPointerDown={(evento) => {
          evento.currentTarget.setPointerCapture?.(evento.pointerId)
          mudar({ poder: true })
        }}
        onPointerUp={() => mudar({ poder: false })}
        onPointerCancel={() => mudar({ poder: false })}
        aria-label={`Poder do ${coresDoDuelo.lutadores[jogador].nome} (segure para carregar)`}
      >
        Poder
      </button>
    </div>
  )
}

// ---------- O desenho 8-bit (pixels inteiros; o canvas é ampliado pelo CSS sem suavizar) ----------
function desenhar(canvas, e, noite) {
  const g = canvas?.getContext('2d')
  if (!g) return
  g.imageSmoothingEnabled = false
  const cores = noite ? coresDoDuelo.noite : coresDoDuelo.dia
  // o céu em faixas (como os jogos 8-bit, sem degradê liso)
  for (let i = 0; i < 6; i++) {
    g.fillStyle = misturar(cores.ceu[0], cores.ceu[1], i / 5)
    g.fillRect(0, Math.floor((i * CHAO) / 6), L, Math.ceil(CHAO / 6) + 1)
  }
  if (noite) {
    g.fillStyle = cores.estrela
    for (let i = 0; i < 28; i++) {
      const x = (i * 73) % L
      const y = (i * 37) % 70
      if ((Math.floor(e.agora / 600) + i) % 7 !== 0) g.fillRect(x, y, 1, 1)
    }
    g.fillStyle = cores.lua
    g.fillRect(262, 18, 10, 10)
    g.fillRect(260, 20, 14, 6)
    g.fillStyle = misturar(cores.ceu[0], cores.lua, 0.2)
    g.fillRect(266, 18, 6, 6)
  } else {
    g.fillStyle = '#ffe27a'
    g.fillRect(262, 16, 12, 12)
    g.fillRect(260, 18, 16, 8)
  }
  // as nuvens andando devagar
  g.fillStyle = cores.nuvem
  for (const [x0, y, w] of [[20, 30, 26], [140, 22, 34], [230, 44, 22]]) {
    const x = Math.floor((x0 + e.agora / 180) % (L + 40)) - 40
    g.fillRect(x, y, w, 4)
    g.fillRect(x + 4, y - 3, w - 10, 3)
  }
  // as montanhas do Planalto ao fundo (dentes em degraus)
  for (const [x0, alto] of [[-10, 60], [40, 44], [90, 70], [150, 50], [200, 66], [255, 48], [300, 58]]) {
    for (let k = 0; k < alto; k += 2) {
      const meia = Math.floor(k * 0.75)
      g.fillStyle = k < 8 ? cores.montanhaClara : cores.montanha
      g.fillRect(x0 + 30 - meia, CHAO - alto + k, meia * 2, 2)
    }
  }
  // o chão: grama e terra
  g.fillStyle = cores.grama
  g.fillRect(0, CHAO, L, 4)
  g.fillStyle = cores.gramaEscura
  for (let x = 0; x < L; x += 6) g.fillRect(x, CHAO + 3, 3, 2)
  g.fillStyle = cores.terra
  g.fillRect(0, CHAO + 5, L, A - CHAO - 5)
  g.fillStyle = cores.terraEscura
  for (let x = 2; x < L; x += 11) g.fillRect(x, CHAO + 10 + ((x * 7) % 9), 4, 2)
  // os poderes
  for (const p of e.poderes) {
    const cor = coresDoDuelo.lutadores[p.dono].poder
    const pisca = Math.floor(e.agora / 80) % 2
    quadradinho(g, p.x, CHAO - p.y, p.raio + (pisca ? 1 : 0), cor)
    quadradinho(g, p.x, CHAO - p.y, Math.max(1, p.raio - 2), '#ffffff')
  }
  // os lutadores
  e.lutadores.forEach((l) => desenharLutador(g, l, e.agora))
}

function quadradinho(g, x, y, r, cor) {
  g.fillStyle = cor
  g.fillRect(Math.round(x - r), Math.round(y - r), r * 2, r * 2)
}

function misturar(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16))
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16))
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`
}

// O lutador 8-bit (12 × 26): cabeça, corpo da cor do jogador, braços e pernas em pixels. Duas poses por animação,
// trocadas a cada 160 ms ("travadinho", como o Pablo gostou)
function desenharLutador(g, l, agora) {
  const cor = coresDoDuelo.lutadores[l.indice]
  const pose = poseDoLutador(l, agora)
  const quadro = Math.floor(agora / 160) % 2
  const apanhou = agora - l.apanhouEm < config.msDoPiscar && quadro === 0
  const x = Math.round(l.x)
  const pe = Math.round(CHAO - l.y)
  const f = l.olhando
  const px = (dx, dy, w, h, c) => {
    g.fillStyle = apanhou ? '#ffffff' : c
    g.fillRect(f === 1 ? x + dx : x - dx - w, pe - dy - h, w, h)
  }
  // a sombra no chão
  g.fillStyle = 'rgba(0,0,0,0.25)'
  g.fillRect(x - 6, CHAO, 12, 2)
  if (pose === 'caido') {
    px(-8, 0, 16, 4, cor.corpo)
    px(8, 0, 5, 5, coresDoDuelo.pele)
    return
  }
  const agachado = pose === 'agachado'
  const altura = agachado ? 15 : 26
  const corpoY = agachado ? 3 : 8
  // pernas (andando, uma de cada vez)
  const passo = pose === 'andando' ? (quadro ? 2 : -2) : 0
  if (pose === 'pulando') {
    px(-4, 3, 3, 5, cor.escuro)
    px(1, 4, 3, 4, cor.escuro)
  } else if (!agachado) {
    px(-4 + Math.min(0, passo), 0, 3, 8, cor.escuro)
    px(1 + Math.max(0, passo), 0, 3, 8, cor.escuro)
  } else {
    px(-5, 0, 4, 3, cor.escuro)
    px(1, 0, 4, 3, cor.escuro)
  }
  // o corpo
  px(-4, corpoY, 8, agachado ? 7 : 10, cor.corpo)
  px(-4, corpoY + (agachado ? 5 : 8), 8, 2, cor.claro)
  // a cabeça (com o olho para o lado que olha e a faixa da cor do jogador)
  const cabeca = altura - 7
  px(-3, cabeca, 7, 7, coresDoDuelo.pele)
  px(-3, cabeca + 5, 7, 2, cor.escuro)
  px(2, cabeca + 2, 1, 2, coresDoDuelo.contorno)
  // os braços pela pose
  const ombro = corpoY + (agachado ? 4 : 7)
  if (pose === 'defendendo') {
    px(3, ombro - 2, 2, 6, cor.claro)
    px(5, ombro - 3, 2, 8, '#c8c8d8')
  } else if (pose === 'poder') {
    px(4, ombro, 5, 2, cor.claro)
    const carga = cargaDoPoder(l, agora)
    if (carga > 0) {
      const r = 1 + Math.floor(carga * 3)
      g.fillStyle = carga >= 1 && quadro ? '#ffffff' : cor.poder
      g.fillRect((f === 1 ? x + 10 : x - 10) - r, pe - ombro - 1 - r, r * 2, r * 2)
    }
  } else if (pose === 'dash') {
    px(4, ombro, 6, 2, cor.claro)
    px(-9, ombro - 2, 4, 1, cor.claro)
    px(-11, ombro + 2, 5, 1, cor.claro)
  } else if (pose === 'atordoado') {
    px(-5, ombro + (quadro ? 1 : -1), 2, 4, cor.claro)
    px(4, ombro + (quadro ? -1 : 1), 2, 4, cor.claro)
    g.fillStyle = '#ffe27a'
    g.fillRect(x - 4 + (quadro ? 0 : 6), pe - altura - 4, 2, 2)
  } else {
    const balanco = pose === 'andando' ? (quadro ? 1 : -1) : quadro && pose === 'parado' ? 1 : 0
    px(-6, ombro - 3 + balanco, 2, 5, cor.claro)
    px(4, ombro - 3 - balanco, 2, 5, cor.claro)
  }
}
