import { useCallback, useEffect, useRef, useState } from 'react'
import { tocarEfeito } from '../../audio/gerenciador.js'
import Tela from '../../componentes/Tela.jsx'
import { useToque } from '../../componentes/useToque.js'
import { coresDaJusta, escolhasDaJusta, justa as config, pistasDaJusta, telaDaJusta as T, teclasDaJusta } from '../../dados/justa.js'
import { useJogo } from '../../estado/contexto.js'
import { apertarPista, comecarJusta, escolher, forcaNaTela, lugarDosCavaleiros, novaJusta, passoDaJusta, ritmoDaRodada, textoDaContagem, xDaPista, yDaNota } from '../../regras/justa.js'
import '../../estilo/justa.css'

// A JUSTA para 2 jogadores no mesmo aparelho (Parte 31; troca o duelo da Parte 27, que ficou guardado sem botão).
// Minijogo do Planalto, 8-bit, de lado: os dois cavaleiros em cima e as pistas do ritmo embaixo (a metade de cada um).
// As regras ficam em regras/justa.js; aqui só o desenho (um canvas de 320 × 180, pixelado), as teclas, o toque e o
// placar (em React, por cima). Não dá XP nem ouro, não entra no ranking, não gasta rodada do dia. O tema decide o céu.

// KeyboardEvent.code → [jogador, pista]
const teclaDaPista = Object.fromEntries(pistasDaJusta.flatMap((pistas, jogador) => pistas.map((p, pista) => [p.tecla, [jogador, pista]])))
const nomes = coresDaJusta.cavaleiros.map((c) => c.nome)

export default function Justa() {
  const { estado, acoes } = useJogo()
  const { toque } = useToque()
  const noite = estado.preferencias.tema === 'escuro'
  const tela = useRef(null)
  const [inicial] = useState(() => novaJusta({ semente: Math.floor(Math.random() * 100000) + 1 }))
  const jogo = useRef(inicial)
  const antes = useRef(0) // o instante do último passo (0: ainda não andou)
  const [placar, setPlacar] = useState(() => resumo(inicial))

  // O tempo anda até agora (parado com a aba escondida) e os sons do que aconteceu tocam
  const avancar = useCallback(() => {
    const agora = performance.now()
    const ms = document.hidden || !antes.current ? 0 : Math.min(100, agora - antes.current)
    antes.current = agora
    if (ms > 0) jogo.current = passoDaJusta(jogo.current, ms)
    tocar(jogo.current)
  }, [])
  // Uma jogada (apertar uma pista, atacar ou defender, começar): no tempo exato da tecla ou do dedo
  const jogar = useCallback(
    (mudar) => {
      avancar()
      jogo.current = mudar(jogo.current)
      tocar(jogo.current)
    },
    [avancar],
  )

  // As teclas (o mesmo teclado): as pistas, o atacar e o defender de cada um; Enter ou Espaço começam. As setas, o
  // Espaço e o Ctrl não fazem mais nada na página enquanto a justa está aberta.
  useEffect(() => {
    const apertar = (evento) => {
      const pista = teclaDaPista[evento.code]
      const escolha = escolhasDaJusta[evento.code]
      const comecar = (evento.code === 'Enter' || evento.code === 'Space') && jogo.current.fase === 'instrucoes'
      if (!pista && !escolha && !comecar) return
      evento.preventDefault()
      if (evento.repeat) return
      if (comecar) jogar(comecarJusta)
      else if (pista) jogar((e) => apertarPista(e, pista[0], pista[1]))
      else jogar((e) => escolher(e, escolha[0], escolha[1]))
    }
    window.addEventListener('keydown', apertar)
    return () => window.removeEventListener('keydown', apertar)
  }, [jogar])

  // O laço: as regras andam no tempo da tela e o desenho acompanha; o placar do React só muda quando precisa
  useEffect(() => {
    let pedido = 0
    let ultimoPlacar = ''
    const quadro = () => {
      avancar()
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
    if (import.meta.env.DEV) window.__justa = { estado: () => jogo.current, jogar, mudarEstado: (novo) => (jogo.current = novo) }
    return () => cancelAnimationFrame(pedido)
  }, [noite, avancar, jogar])

  // o toque: cada pista e cada botão recebe o seu dedo (multitoque)
  const tocarPista = (jogador, pista) => jogar((e) => apertarPista(e, jogador, pista))
  const escolherNoToque = (jogador, escolha) => jogar((e) => escolher(e, jogador, escolha))

  const jogarDeNovo = () => {
    jogo.current = comecarJusta(novaJusta({ semente: Math.floor(Math.random() * 100000) + 1 }))
    setPlacar(resumo(jogo.current))
  }

  return (
    <Tela className="tela-justa">
      <div className={`justa${toque ? ' justa-no-toque' : ''}`}>
        <div className="justa-placar" aria-live="polite">
          {placar.jogadores.map((j, i) => (
            <div key={i} className={`justa-jogador justa-jogador-${i + 1}`} data-jogador={i + 1}>
              <strong style={{ color: coresDaJusta.cavaleiros[i].claro }}>{nomes[i]}</strong>
              <span className="justa-vida" role="meter" aria-label={`Vida do ${nomes[i]}`} aria-valuemin={0} aria-valuemax={config.vidaMaxima} aria-valuenow={j.vida}>
                <span style={{ width: `${(j.vida / config.vidaMaxima) * 100}%`, background: coresDaJusta.cavaleiros[i].manto }} />
              </span>
              <span className="justa-numeros">
                <span>
                  Força <b className="justa-forca">{j.forca}</b>
                </span>
                <span>Sequência {j.sequencia}</span>
                <span className={`justa-escolha${j.escolheu ? ' feita' : ''}`}>{j.escolhaNaTela}</span>
              </span>
            </div>
          ))}
          <span className="justa-rodada">Rodada {placar.rodada}</span>
        </div>
        <div className="justa-palco">
          <canvas ref={tela} className="justa-tela" width={T.largura} height={T.altura} aria-label="A justa: os dois cavaleiros na arena do Planalto e as pistas do ritmo" />
          {/* o nome de cada pista embaixo dela; no toque, é o botão de tocar a pista */}
          {pistasDaJusta.map((pistas, jogador) =>
            pistas.map((p, pista) => {
              const estilo = { left: `${(xDaPista(jogador, pista, T) / T.largura) * 100}%`, width: `${(T.pistas.largura / T.largura) * 100}%` }
              return toque ? (
                <PistaDeToque key={p.tecla} jogador={jogador} pista={pista} rotulo={p.rotulo} estilo={estilo} aoTocar={tocarPista} />
              ) : (
                <span key={p.tecla} className="justa-pista" style={estilo} aria-hidden="true">
                  {p.rotulo}
                </span>
              )
            }),
          )}
          {placar.aviso && <div className={`justa-aviso justa-aviso-${placar.avisoTipo}`}>{placar.aviso}</div>}
        </div>
        {toque && [0, 1].map((jogador) => <BotoesDeEscolha key={jogador} jogador={jogador} aoEscolher={escolherNoToque} />)}
        {!toque && placar.fase !== 'instrucoes' && (
          <p className="justa-teclas">
            {teclasDaJusta.map((t, i) => (
              <span key={i}>
                <b>{nomes[i]}:</b> pistas {t.pistas} · atacar {t.atacar} · defender {t.defender}
              </span>
            ))}
          </p>
        )}
        {placar.fase === 'instrucoes' && (
          <div className="justa-instrucoes" role="dialog" aria-label="Como jogar a justa">
            <strong>Justa · 2 jogadores</strong>
            <p>As notas caem no ritmo: aperte a pista certa quando a nota chegar na linha. Cada acerto soma força (bem no meio, mais). Durante a rodada, escolha atacar ou defender, quantas vezes quiser: vale a última, e ela fica escondida até o choque. Sem escolher, você defende.</p>
            <div className="justa-instrucoes-colunas">
              {(toque ? ['Toque nas 4 pistas da sua metade e nos botões Atacar e Defender.', 'Toque nas 4 pistas da sua metade e nos botões Atacar e Defender.'] : teclasDaJusta.map((t) => `Pistas: ${t.pistas}. Atacar: ${t.atacar}. Defender: ${t.defender}.`)).map((texto, i) => (
                <div key={i} className={`justa-instrucao justa-instrucao-${i + 1}`}>
                  <b style={{ color: coresDaJusta.cavaleiros[i].claro }}>{nomes[i]}</b>
                  <span>{texto}</span>
                </div>
              ))}
            </div>
            <p className="justa-regras-do-choque">Ataque contra ataque: os dois levam a força do outro. Defesa contra defesa: nada. Ataque contra defesa: com mais força, o ataque quebra a defesa.</p>
            <button type="button" className="botao botao-principal" onClick={() => jogar(comecarJusta)}>
              Começar a justa
            </button>
          </div>
        )}
        {placar.fim && (
          <div className="justa-fim" role="dialog" aria-label="Fim da justa">
            <strong>{placar.fim}</strong>
            <p>Só diversão: a justa não dá XP nem ouro e não entra no ranking.</p>
            <div className="justa-fim-botoes">
              <button type="button" className="botao" onClick={jogarDeNovo}>
                Jogar de novo
              </button>
              <button type="button" className="botao" onClick={() => acoes.irPara('mapa')}>
                Voltar
              </button>
            </div>
          </div>
        )}
        {!placar.fim && (
          <button type="button" className="botao justa-voltar" onClick={() => acoes.irPara('mapa')}>
            Voltar ao Mapa
          </button>
        )}
      </div>
    </Tela>
  )
}

// A pista no toque: a pista inteira é o botão (encostar o dedo já conta, sem esperar soltar)
function PistaDeToque({ jogador, pista, rotulo, estilo, aoTocar }) {
  return (
    <button
      type="button"
      className="justa-pista"
      style={estilo}
      data-jogador={jogador + 1}
      data-pista={pista}
      aria-label={`${nomes[jogador]}: pista ${pista + 1}`}
      onPointerDown={(evento) => {
        evento.preventDefault()
        aoTocar(jogador, pista)
      }}
    >
      {rotulo}
    </button>
  )
}

// O Atacar e o Defender de cada lado, no toque
function BotoesDeEscolha({ jogador, aoEscolher }) {
  return (
    <div className={`justa-escolhas justa-escolhas-${jogador + 1}`}>
      {['atacar', 'defender'].map((escolha) => (
        <button
          key={escolha}
          type="button"
          className={`justa-botao-${escolha}`}
          data-jogador={jogador + 1}
          aria-label={`${nomes[jogador]}: ${escolha === 'atacar' ? 'atacar' : 'defender'}`}
          onPointerDown={(evento) => {
            evento.preventDefault()
            aoEscolher(jogador, escolha)
          }}
        >
          {escolha === 'atacar' ? 'Atacar' : 'Defender'}
        </button>
      ))}
    </div>
  )
}

function tocar(e) {
  for (const som of e.sons) tocarEfeito(som)
  e.sons = []
}

// O que o React mostra por cima: a vida, a força, a sequência, se já escolheu (sem dizer o quê, até o choque) e o aviso
function resumo(e) {
  const choque = e.fase === 'choque' || (e.fase === 'fim' && e.choque)
  const jogadores = e.jogadores.map((j, i) => ({
    vida: Math.round(j.vida * 10) / 10,
    forca: forcaNaTela(choque && e.choque ? e.choque.forcas[i] : j.forca),
    sequencia: j.sequencia,
    escolheu: Boolean(j.escolha),
    escolhaNaTela: choque && e.choque ? (e.choque.escolhas[i] === 'atacar' ? 'Atacou' : 'Defendeu') : ['contagem', 'ritmo', 'investida'].includes(e.fase) ? (j.escolha ? 'escolhido ✓' : 'sem escolha (defende)') : '',
  }))
  let aviso = textoDaContagem(e)
  let avisoTipo = 'contagem'
  if (e.fase === 'investida') aviso = 'À carga!'
  if (choque && e.choque) {
    avisoTipo = 'choque'
    const f = e.choque.forcas.map(forcaNaTela)
    const textos = {
      ataqueContraAtaque: `Ataque contra ataque! ${f[0]} × ${f[1]}`,
      defesaContraDefesa: 'Defesa contra defesa: os escudos batem',
      defesaQuebrada: `${nomes[e.choque.atacante]} quebrou a defesa! ${f[e.choque.atacante]} × ${f[1 - e.choque.atacante]}`,
      defesaSegurou: `A defesa do ${nomes[1 - (e.choque.atacante ?? 0)]} segurou! ${f[1 - (e.choque.atacante ?? 0)]} × ${f[e.choque.atacante ?? 0]}`,
    }
    aviso = textos[e.choque.tipo]
  }
  const fim = e.fase === 'fim' ? (e.vencedor === 'empate' ? 'Empate! Os dois caíram juntos' : `${nomes[e.vencedor]} venceu a justa!`) : null
  return { fase: e.fase, rodada: e.rodada, jogadores, aviso: fim ? null : aviso, avisoTipo, fim }
}

// ---------- O desenho 8-bit (pixels inteiros; o canvas é ampliado pelo CSS sem suavizar) ----------
function desenhar(canvas, e, noite) {
  const g = canvas?.getContext('2d')
  if (!g) return
  g.imageSmoothingEnabled = false
  const cores = noite ? coresDaJusta.noite : coresDaJusta.dia
  const { chao } = T
  // o céu em faixas e as montanhas do Planalto ao fundo
  for (let i = 0; i < 5; i++) {
    g.fillStyle = misturar(cores.ceu[0], cores.ceu[1], i / 4)
    g.fillRect(0, Math.floor((i * chao) / 5), T.largura, Math.ceil(chao / 5) + 1)
  }
  if (noite) {
    g.fillStyle = '#fff6c8'
    for (let i = 0; i < 22; i++) if ((Math.floor(e.agora / 700) + i) % 6 !== 0) g.fillRect((i * 73) % T.largura, (i * 29) % 40, 1, 1)
  } else {
    g.fillStyle = '#ffe27a'
    g.fillRect(286, 10, 10, 10)
  }
  g.fillStyle = cores.montanha
  for (const [x0, alto] of [[-6, 30], [44, 22], [96, 34], [150, 24], [204, 32], [258, 22], [300, 28]]) {
    for (let k = 0; k < alto; k += 2) {
      const meia = Math.floor(k * 0.8)
      g.fillRect(x0 + 26 - meia, chao - 12 - alto + k, meia * 2, 2)
    }
  }
  // a cerca da justa (a barreira no meio da arena) e os estandartes nas pontas
  g.fillStyle = cores.cerca
  g.fillRect(18, chao - 10, T.largura - 36, 2)
  g.fillRect(18, chao - 5, T.largura - 36, 2)
  for (let x = 18; x <= T.largura - 20; x += 16) g.fillRect(x, chao - 12, 2, 12)
  for (const [i, x] of [[0, 10], [1, T.largura - 14]]) {
    g.fillStyle = cores.cerca
    g.fillRect(x + 1, chao - 34, 2, 34)
    g.fillStyle = coresDaJusta.cavaleiros[i].manto
    g.fillRect(x + 3 - (i ? 9 : 0), chao - 33, 7, 9)
    g.fillStyle = coresDaJusta.cavaleiros[i].claro
    g.fillRect(x + 3 - (i ? 9 : 0) + 2, chao - 30, 3, 3)
  }
  // o chão de terra batida da arena
  g.fillStyle = cores.grama
  g.fillRect(0, chao, T.largura, 3)
  g.fillStyle = cores.terra
  g.fillRect(0, chao + 3, T.largura, T.pistas.alto - chao - 7)
  // os cavaleiros
  const { x, correndo } = lugarDosCavaleiros(e, T)
  x.forEach((xi, i) => desenharCavaleiro(g, i, Math.round(xi), chao, correndo, e))
  if (e.fase === 'choque' && e.agora - e.faseDesde < 500) faisca(g, T.meio, chao - 20, e.agora, e.choque?.tipo)
  // as pistas: a placa escura embaixo, a metade de cada jogador, a linha e as notas
  g.fillStyle = cores.placa
  g.fillRect(0, T.pistas.alto - 4, T.largura, T.altura - T.pistas.alto + 4)
  const queda = ritmoDaRodada(e.rodada).queda
  for (const jogador of [0, 1]) {
    for (let pista = 0; pista < 4; pista++) {
      const meio = Math.round(xDaPista(jogador, pista, T))
      const meia = T.pistas.largura / 2 - 2
      const cor = coresDaJusta.pistas[pista]
      g.fillStyle = misturar(cores.placa, cor, 0.12)
      g.fillRect(meio - meia, T.pistas.alto, meia * 2, T.altura - T.pistas.alto - 4)
      // a pista acende quando o jogador acerta (e mais no perfeito)
      const acerto = e.jogadores[jogador].ultimoAcerto
      if (acerto && acerto.pista === pista && e.agora - acerto.em < 160) {
        g.fillStyle = acerto.perfeito ? '#ffffff' : cor
        g.fillRect(meio - meia, T.pistas.linha - 6, meia * 2, 12)
      }
      // a linha (onde a nota tem de chegar)
      g.fillStyle = cor
      g.fillRect(meio - meia, T.pistas.linha - 1, meia * 2, 2)
    }
    // a divisa entre as duas metades
    g.fillStyle = coresDaJusta.cavaleiros[jogador].manto
    g.fillRect(jogador * (T.largura / 2) + (jogador ? 0 : T.largura / 2 - 2), T.pistas.alto - 4, 2, T.altura - T.pistas.alto + 4)
  }
  for (const nota of e.notas) {
    if (nota.resultado === 'acerto' || nota.resultado === 'perfeito') continue
    if (nota.em - e.agora > queda) continue
    const y = Math.round(yDaNota(nota, e.agora, queda, T))
    if (y > T.altura) continue
    const meio = Math.round(xDaPista(nota.jogador, nota.pista, T))
    const cor = nota.resultado === 'errou' ? '#55596b' : coresDaJusta.pistas[nota.pista]
    g.fillStyle = coresDaJusta.contorno
    g.fillRect(meio - 10, y - 4, 20, 8)
    g.fillStyle = cor
    g.fillRect(meio - 9, y - 3, 18, 6)
    g.fillStyle = 'rgba(255,255,255,0.55)'
    g.fillRect(meio - 9, y - 3, 18, 2)
  }
}

// O cavaleiro 8-bit de lado (o 1 olha para a direita; o 2, para a esquerda): o cavalo com as patas (galopando quando
// corre), o cavaleiro de armadura com a pluma da cor dele, o escudo da cor dele e a lança para a frente
function desenharCavaleiro(g, indice, x, chao, correndo, e) {
  const cor = coresDaJusta.cavaleiros[indice]
  const f = indice === 0 ? 1 : -1
  const quadro = Math.floor(e.agora / (correndo ? 90 : 300)) % 2
  const px = (dx, dy, w, h, c) => {
    g.fillStyle = c
    g.fillRect(f === 1 ? x + dx : x - dx - w, chao - dy - h, w, h)
  }
  const pula = correndo && quadro ? 1 : 0
  // a sombra
  g.fillStyle = 'rgba(0,0,0,0.25)'
  g.fillRect(x - 14, chao, 28, 2)
  // as patas (galopando: abertas e fechadas, trocando a cada quadro)
  const patas = correndo ? (quadro ? [-11, -6, 6, 11] : [-9, -4, 4, 9]) : [-10, -6, 6, 10]
  for (const dx of patas) px(dx, 0, 2, 7, coresDaJusta.cavaloEscuro)
  // o corpo do cavalo, o pescoço e a cabeça (para a frente), o rabo atrás e a manta da cor do jogador
  px(-12, 7 + pula, 24, 8, coresDaJusta.cavalo)
  px(10, 12 + pula, 5, 8, coresDaJusta.cavalo)
  px(13, 17 + pula, 7, 4, coresDaJusta.cavalo)
  px(18, 18 + pula, 1, 1, coresDaJusta.contorno)
  px(-15, 9 + pula + (quadro && correndo ? 1 : 0), 3, 5, coresDaJusta.cavaloEscuro)
  px(-10, 6 + pula, 18, 5, cor.manto)
  px(-10, 6 + pula, 18, 1, cor.claro)
  // o cavaleiro: pernas, corpo de armadura, cabeça com o elmo, a viseira e a pluma
  px(-2, 13 + pula, 4, 4, coresDaJusta.armaduraEscura)
  px(-3, 16 + pula, 7, 8, coresDaJusta.armadura)
  px(-3, 16 + pula, 7, 2, coresDaJusta.armaduraEscura)
  px(-2, 24 + pula, 6, 6, coresDaJusta.armadura)
  px(1, 26 + pula, 3, 1, coresDaJusta.contorno)
  px(-3, 29 + pula, 3, 4, cor.pluma)
  // o escudo (no braço de trás, virado para a frente) e a lança (para a frente, um pouco para baixo na carga)
  px(-6, 15 + pula, 5, 8, cor.manto)
  px(-5, 16 + pula, 3, 6, cor.claro)
  const baixa = correndo ? 1 : 0
  px(3, 21 + pula - baixa, 26, 2, coresDaJusta.lanca)
  px(27, 21 + pula - baixa, 3, 2, '#ffffff')
  px(2, 20 + pula - baixa, 3, 4, cor.escuro)
}

// As faíscas do choque no meio da arena (mais na defesa quebrada)
function faisca(g, x, y, agora, tipo) {
  const quantas = tipo === 'defesaQuebrada' ? 14 : 9
  for (let i = 0; i < quantas; i++) {
    const a = (i / quantas) * Math.PI * 2 + agora / 90
    const r = 4 + ((agora / 25 + i * 3) % 10)
    g.fillStyle = i % 2 ? '#ffe27a' : '#ffffff'
    g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.7), 2, 2)
  }
}

function misturar(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16))
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16))
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`
}
