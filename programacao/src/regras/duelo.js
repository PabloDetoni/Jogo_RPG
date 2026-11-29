import { duelo as configPadrao } from '../dados/duelo.js'

// O duelo para 2 jogadores (Parte 27). Regras puras: o estado entra, o estado novo sai (nada de Phaser nem de tela).
// Cada quadro, cada jogador manda os botões que está segurando ({ esquerda, direita, cima, baixo, poder }); as regras
// percebem quando um botão acabou de ser apertado ou solto (o dash com dois toques, o pulo, o poder).
// Lutador: x (o meio), y (a altura dos pés acima do chão: 0 = no chão), vy, olhando (1 = direita, -1 = esquerda), vida,
// agachado, defendendo, dash, recargas, atordoado e o último toque de cada lado.

const lado = (botoes) => (botoes.direita && !botoes.esquerda ? 1 : botoes.esquerda && !botoes.direita ? -1 : 0)
const SOLTO = { esquerda: false, direita: false, cima: false, baixo: false, poder: false }

function novoLutador(indice, config) {
  const { largura } = config.tela
  return {
    indice,
    x: indice === 0 ? largura * 0.25 : largura * 0.75,
    y: 0,
    vy: 0,
    olhando: indice === 0 ? 1 : -1,
    vida: config.vidaMaxima,
    agachado: false,
    defendendo: false,
    andando: 0,
    dashAte: 0,
    dashLado: 0,
    dashAcertou: false,
    recargaDoDash: 0,
    recargaDoPoder: 0,
    carregandoDesde: null,
    atordoadoAte: 0,
    apanhouEm: -1e9,
    soltouPoderEm: -1e9,
    ultimoToque: { lado: 0, em: -1e9 },
    anterior: { ...SOLTO },
  }
}

export function novoDuelo(config = configPadrao) {
  return { config, agora: 0, fase: 'contagem', faseDesde: 0, rodada: 1, placar: [0, 0], lutadores: [novoLutador(0, config), novoLutador(1, config)], poderes: [], vencedorDaRodada: null, vencedor: null, sons: [] }
}

// A caixa do corpo: { x0, x1, y0, y1 } (y para cima, a partir do chão)
export function caixaDoLutador(l, config = configPadrao) {
  const meia = config.lutador.largura / 2
  const altura = l.agachado ? config.lutador.alturaAgachado : config.lutador.alturaEmPe
  return { x0: l.x - meia, x1: l.x + meia, y0: l.y, y1: l.y + altura }
}

const noChao = (l) => l.y <= 0

// Um quadro do duelo: entradas = [botões do jogador 1, botões do jogador 2]; ms = o tempo do quadro
export function passoDoDuelo(estadoAntes, entradas, ms) {
  const e = structuredClone({ ...estadoAntes, config: null })
  e.config = estadoAntes.config
  const c = e.config
  const dt = Math.min(ms, 50) / 1000
  e.agora += ms
  e.sons = []
  if (e.fase === 'contagem') {
    if (e.agora - e.faseDesde >= c.msDaContagem) mudarFase(e, 'luta')
    return e
  }
  if (e.fase === 'fimDaRodada') {
    if (e.agora - e.faseDesde >= c.msEntreRodadas) proximaRodada(e)
    return e
  }
  if (e.fase === 'fimDoDuelo') return e

  const [a, b] = e.lutadores
  e.lutadores.forEach((l, i) => moverLutador(e, l, e.lutadores[1 - i], entradas[i] ?? SOLTO, dt))
  // os corpos não se atravessam
  const minimo = c.lutador.largura
  if (Math.abs(a.x - b.x) < minimo && Math.abs(a.y - b.y) < c.lutador.alturaAgachado) {
    const meio = (a.x + b.x) / 2
    const s = a.x <= b.x ? 1 : -1
    a.x = meio - (s * minimo) / 2
    b.x = meio + (s * minimo) / 2
  }
  for (const l of e.lutadores) l.x = Math.max(c.tela.margem, Math.min(c.tela.largura - c.tela.margem, l.x))
  // na parede, quem está encostado nela fica e o outro sai do lado
  if (Math.abs(a.x - b.x) < minimo && Math.abs(a.y - b.y) < c.lutador.alturaAgachado) {
    const [perto, longe] = Math.min(a.x, b.x) <= c.tela.margem + 0.01 ? (a.x <= b.x ? [a, b] : [b, a]) : a.x >= b.x ? [a, b] : [b, a]
    longe.x = perto.x + (perto.x <= c.tela.margem + 0.01 ? minimo : -minimo)
  }
  moverPoderes(e, dt)
  // fim da rodada: quem zerou perde (os dois juntos: empate, a rodada se repete)
  const caidos = e.lutadores.filter((l) => l.vida <= 0)
  if (caidos.length) {
    e.vencedorDaRodada = caidos.length === 2 ? null : 1 - caidos[0].indice
    if (e.vencedorDaRodada !== null) e.placar[e.vencedorDaRodada]++
    e.sons.push('desmaio')
    mudarFase(e, 'fimDaRodada')
    if (e.vencedorDaRodada !== null && e.placar[e.vencedorDaRodada] >= c.rodadasParaVencer) {
      e.vencedor = e.vencedorDaRodada
      mudarFase(e, 'fimDoDuelo')
      e.sons.push('nivel')
    }
  }
  return e
}

function mudarFase(e, fase) {
  e.fase = fase
  e.faseDesde = e.agora
}

function proximaRodada(e) {
  const c = e.config
  e.rodada++
  e.lutadores = [novoLutador(0, c), novoLutador(1, c)]
  e.poderes = []
  e.vencedorDaRodada = null
  mudarFase(e, 'contagem')
}

function moverLutador(e, l, outro, botoes, dt) {
  const c = e.config
  const apertou = (botao) => botoes[botao] && !l.anterior[botao]
  const soltou = (botao) => !botoes[botao] && l.anterior[botao]
  const atordoado = e.agora < l.atordoadoAte
  l.olhando = outro.x >= l.x ? 1 : -1
  const direcao = atordoado ? 0 : lado(botoes)
  // o dash: dois toques rápidos para o mesmo lado
  for (const ladoDoToque of [-1, 1]) {
    const botao = ladoDoToque === 1 ? 'direita' : 'esquerda'
    if (atordoado || !apertou(botao)) continue
    if (l.ultimoToque.lado === ladoDoToque && e.agora - l.ultimoToque.em <= c.dash.janela && e.agora >= l.recargaDoDash) {
      l.dashAte = e.agora + c.dash.ms
      l.dashLado = ladoDoToque
      l.dashAcertou = false
      l.recargaDoDash = e.agora + c.dash.recarga
      l.ultimoToque = { lado: 0, em: -1e9 }
      e.sons.push('esquiva')
    } else {
      l.ultimoToque = { lado: ladoDoToque, em: e.agora }
    }
  }
  const noDash = e.agora < l.dashAte
  l.agachado = !atordoado && !noDash && noChao(l) && botoes.baixo
  // segurar para trás (para longe do outro): defende, andando mais devagar
  l.defendendo = !atordoado && !noDash && direcao !== 0 && direcao === -l.olhando
  if (noDash) {
    l.x += l.dashLado * c.dash.velocidade * dt
    // o dash para a frente que encosta no outro dá um golpe (uma vez por dash); defendendo, não machuca
    if (l.dashLado === l.olhando && !l.dashAcertou && seEncostam(l, outro, c)) {
      l.dashAcertou = true
      if (outro.defendendo) {
        outro.x += l.olhando * c.defesa.empurrao * 0.2
        e.sons.push('bloqueio')
      } else {
        machucar(e, outro, c.golpeDoDash.dano)
        outro.x += l.olhando * c.golpeDoDash.empurrao * 0.2
      }
    }
  } else if (!l.agachado) {
    const velocidade = l.defendendo ? c.lutador.velocidadeDefendendo : c.lutador.velocidade
    l.x += direcao * velocidade * dt
  }
  l.andando = noDash || l.agachado ? 0 : direcao
  if (!atordoado && apertou('cima') && noChao(l)) {
    l.vy = c.pulo.velocidade
    e.sons.push('levantar')
  }
  // a gravidade
  if (!noChao(l) || l.vy > 0) {
    l.vy -= c.pulo.gravidade * dt
    l.y = Math.max(0, l.y + l.vy * dt)
    if (l.y === 0) l.vy = 0
  }
  // o poder: apertar começa a carregar; soltar dispara (o normal, ou o carregado se segurou o bastante)
  if (!atordoado && apertou('poder')) l.carregandoDesde = e.agora
  if (soltou('poder') && l.carregandoDesde !== null) {
    const segurou = e.agora - l.carregandoDesde
    l.carregandoDesde = null
    if (!atordoado) dispararPoder(e, l, segurou >= c.poderCarregado.msParaCarregar)
  }
  if (atordoado) l.carregandoDesde = null
  l.anterior = { ...SOLTO, ...botoes }
}

function seEncostam(a, b, c) {
  const ca = caixaDoLutador(a, c)
  const cb = caixaDoLutador(b, c)
  return ca.x0 <= cb.x1 + 2 && cb.x0 <= ca.x1 + 2 && ca.y0 < cb.y1 && cb.y0 < ca.y1
}

function dispararPoder(e, l, carregado) {
  const c = e.config
  if (!carregado && e.agora < l.recargaDoPoder) return
  const ficha = carregado ? c.poderCarregado : c.poder
  // agachado, o poder sai baixo; no ar, sai da altura do peito
  const altura = (l.agachado ? c.lutador.alturaAgachado * 0.6 : ficha.altura) + l.y
  e.poderes.push({ dono: l.indice, x: l.x + l.olhando * (c.lutador.largura / 2 + ficha.raio), y: altura, vx: l.olhando * ficha.velocidade, raio: ficha.raio, dano: ficha.dano, carregado })
  l.recargaDoPoder = e.agora + c.poder.recarga
  l.soltouPoderEm = e.agora
  e.sons.push(carregado ? 'ataqueMago' : 'ataqueSacerdote')
}

function moverPoderes(e, dt) {
  const c = e.config
  for (const p of e.poderes) p.x += p.vx * dt
  // poder contra poder: os dois se anulam
  for (const p of e.poderes) {
    if (p.fim) continue
    for (const q of e.poderes) {
      if (q === p || q.fim || q.dono === p.dono) continue
      if (Math.abs(p.x - q.x) <= p.raio + q.raio && Math.abs(p.y - q.y) <= p.raio + q.raio + 4) {
        p.fim = true
        q.fim = true
        e.sons.push('bloqueio')
      }
    }
  }
  for (const p of e.poderes) {
    if (p.fim) continue
    const alvo = e.lutadores[1 - p.dono]
    const caixa = caixaDoLutador(alvo, c)
    const encosta = p.x + p.raio >= caixa.x0 && p.x - p.raio <= caixa.x1 && p.y + p.raio >= caixa.y0 && p.y - p.raio <= caixa.y1
    if (encosta) {
      p.fim = true
      // a defesa segura o poder normal que vem pela frente; o carregado quebra a defesa e atordoa
      const pelaFrente = Math.sign(p.vx) === -alvo.olhando
      if (alvo.defendendo && pelaFrente && !p.carregado) {
        alvo.x -= alvo.olhando * c.defesa.empurrao * 0.25
        e.sons.push('bloqueio')
      } else {
        machucar(e, alvo, p.dano)
        if (p.carregado) {
          alvo.atordoadoAte = e.agora + c.poderCarregado.atordoa
          alvo.defendendo = false
          e.sons.push('critico')
        }
      }
    }
    if (p.x < -20 || p.x > c.tela.largura + 20) p.fim = true
  }
  e.poderes = e.poderes.filter((p) => !p.fim)
}

function machucar(e, alvo, dano) {
  alvo.vida = Math.max(0, alvo.vida - dano)
  alvo.apanhouEm = e.agora
  e.sons.push('dano')
}

// A pose para o desenho: 'parado', 'andando', 'pulando', 'agachado', 'defendendo', 'dash', 'poder', 'atordoado', 'caido'
export function poseDoLutador(l, agora) {
  if (l.vida <= 0) return 'caido'
  if (agora < l.atordoadoAte) return 'atordoado'
  if (agora < l.dashAte) return 'dash'
  if (agora - l.soltouPoderEm < 220 || l.carregandoDesde !== null) return 'poder'
  if (!noChao(l)) return 'pulando'
  if (l.agachado) return 'agachado'
  if (l.defendendo) return 'defendendo'
  if (l.andando) return 'andando'
  return 'parado'
}

// Quanto do poder carregado já encheu (0 a 1), para o brilho na mão
export function cargaDoPoder(l, agora, config = configPadrao) {
  if (l.carregandoDesde === null) return 0
  return Math.min(1, (agora - l.carregandoDesde) / config.poderCarregado.msParaCarregar)
}

// O joystick do toque (o polegar arrastado dx, dy px desde onde encostou): os mesmos botões do teclado. Para cima pula
// e para baixo agacha só com o arrasto mais firme (para não pular sem querer andando)
export function direcaoDoJoystick(dx, dy, limite = 18) {
  return { esquerda: dx < -limite, direita: dx > limite, cima: dy < -limite * 1.5, baixo: dy > limite * 1.5 }
}
