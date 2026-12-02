// As regras da JUSTA para 2 jogadores (Parte 31). Puras: a tela (telas/partida/Justa.jsx) chama passoDaJusta a cada
// quadro com o tempo que passou, apertarPista quando alguém aperta uma pista e escolher no atacar ou defender; desenha o
// que o estado diz. Os números ficam em dados/justa.js.
//
// Uma rodada: contagem 3, 2, 1 → as notas caem por ~8 s (cada acerto soma força; o perfeito soma mais; errar só quebra a
// sequência) → a investida (os cavaleiros correm um contra o outro) → o choque (a escolha de cada um aparece e a vida
// cai) → a volta para as pontas. A cada rodada as notas caem mais rápido e mais seguidas. Quem zerar a vida do outro
// vence; os dois juntos, empate.
import { escolhasDaJusta, justa as padrao, pistasDaJusta } from '../dados/justa.js'

export const ESCOLHA_PADRAO = 'defender' // quem não apertou nada defende
export const PISTAS = 4

// Um sorteio que se repete com a mesma semente (as duas metades recebem as mesmas notas: é justo)
export function sorteador(semente) {
  let a = semente >>> 0 || 1
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// A velocidade das notas na rodada: o tempo de queda e o intervalo entre duas notas (cada rodada mais rápida)
export function ritmoDaRodada(rodada, config = padrao) {
  const { notas } = config
  const vezes = Math.max(0, rodada - 1)
  return {
    queda: Math.max(notas.quedaMinima, Math.round(notas.msDeQueda * notas.fatorDaQueda ** vezes)),
    intervalo: Math.max(notas.intervaloMinimo, Math.round(notas.intervalo * notas.fatorDoIntervalo ** vezes)),
  }
}

// As notas de uma rodada: o momento em que cada uma chega à linha (ms desde o começo do ritmo) e a pista. A primeira
// começa a cair no "Já!"; a pista é sorteada (nunca a mesma três vezes seguidas)
export function notasDaRodada(rodada, semente, config = padrao) {
  const { queda, intervalo } = ritmoDaRodada(rodada, config)
  const sorteio = sorteador(semente * 7919 + rodada * 104729)
  const notas = []
  for (let em = queda; em <= config.msDoRitmo; em += intervalo) {
    let pista = Math.floor(sorteio() * PISTAS)
    const [a, b] = notas.slice(-2)
    if (a && b && a.pista === pista && b.pista === pista) pista = (pista + 1 + Math.floor(sorteio() * (PISTAS - 1))) % PISTAS
    notas.push({ em, pista })
  }
  return notas
}

const jogadorNovo = (config) => ({ vida: config.vidaMaxima, forca: 0, sequencia: 0, melhorSequencia: 0, acertos: 0, perfeitos: 0, escolha: null, ultimoAcerto: null })

// Uma justa nova: na tela das teclas (fase "instrucoes"), esperando o "Começar"
export function novaJusta({ semente = 1, config = padrao } = {}) {
  return { fase: 'instrucoes', rodada: 1, agora: 0, faseDesde: 0, semente, jogadores: [jogadorNovo(config), jogadorNovo(config)], notas: [], choque: null, sons: [], vencedor: null }
}

const copiar = (e) => ({ ...e, jogadores: e.jogadores.map((j) => ({ ...j })), notas: e.notas.map((n) => ({ ...n })), sons: [] })

// Sai da tela das teclas para a contagem da 1ª rodada
export function comecarJusta(estado) {
  if (estado.fase !== 'instrucoes') return estado
  return { ...copiar(estado), fase: 'contagem', faseDesde: estado.agora }
}

// Ataque contra ataque: os dois levam dano igual à força do OUTRO. Defesa contra defesa: ninguém. Ataque contra
// defesa: com mais força, o ataque quebra a defesa e tira a diferença mais o bônus; com menos ou igual, a defesa segura.
// lados: [{ forca, escolha }, { forca, escolha }] (escolha null = defender)
export function resolverChoque(lados, config = padrao) {
  const escolhas = lados.map((l) => l.escolha ?? ESCOLHA_PADRAO)
  const [a, b] = lados.map((l) => l.forca)
  if (escolhas[0] === 'atacar' && escolhas[1] === 'atacar') return { tipo: 'ataqueContraAtaque', escolhas, danos: [b, a] }
  if (escolhas[0] === 'defender' && escolhas[1] === 'defender') return { tipo: 'defesaContraDefesa', escolhas, danos: [0, 0] }
  const atacante = escolhas[0] === 'atacar' ? 0 : 1
  const defensor = 1 - atacante
  const diferenca = lados[atacante].forca - lados[defensor].forca
  const danos = [0, 0]
  if (diferenca > 0) {
    danos[defensor] = diferenca + config.bonusDaQuebra
    return { tipo: 'defesaQuebrada', escolhas, danos, atacante }
  }
  return { tipo: 'defesaSegurou', escolhas, danos, atacante }
}

// Apertou a pista (o jogador 0 ou 1, a pista 0 a 3): acerta a nota daquela pista mais perto da linha, se ela estiver
// dentro da janela; senão, só quebra a sequência (não tira força). Só vale enquanto as notas caem.
export function apertarPista(estado, jogador, pista, config = padrao) {
  if (estado.fase !== 'ritmo') return estado
  const novo = copiar(estado)
  const quem = novo.jogadores[jogador]
  let melhor = null
  for (const nota of novo.notas) {
    if (nota.jogador !== jogador || nota.pista !== pista || nota.resultado) continue
    const longe = Math.abs(novo.agora - nota.em)
    if (longe <= config.acerto.janela && (!melhor || longe < Math.abs(novo.agora - melhor.em))) melhor = nota
  }
  if (!melhor) {
    quem.sequencia = 0
    return novo
  }
  const perfeito = Math.abs(novo.agora - melhor.em) <= config.acerto.perfeito
  melhor.resultado = perfeito ? 'perfeito' : 'acerto'
  quem.forca += perfeito ? config.acerto.forcaPerfeita : config.acerto.forca
  quem.acertos++
  if (perfeito) quem.perfeitos++
  quem.sequencia++
  quem.melhorSequencia = Math.max(quem.melhorSequencia, quem.sequencia)
  quem.ultimoAcerto = { pista, perfeito, em: novo.agora }
  novo.sons.push('notaDaJusta')
  return novo
}

// Atacar ou defender: quantas vezes quiser durante a contagem e as notas; vale a última. Fica escondida até o choque.
export function escolher(estado, jogador, escolha) {
  if (!['contagem', 'ritmo'].includes(estado.fase) || !['atacar', 'defender'].includes(escolha)) return estado
  const novo = copiar(estado)
  novo.jogadores[jogador].escolha = escolha
  return novo
}

// O tempo anda "ms": as notas que passaram da janela viram erro (quebram a sequência) e as fases se seguem
export function passoDaJusta(estado, ms, config = padrao) {
  const e = copiar(estado)
  e.agora += ms
  for (let volta = 0; volta < 6; volta++) {
    const desde = e.agora - e.faseDesde
    if (e.fase === 'contagem' && desde >= config.msDaContagem) {
      e.fase = 'ritmo'
      e.faseDesde += config.msDaContagem
      const notas = notasDaRodada(e.rodada, e.semente, config)
      e.notas = [0, 1].flatMap((jogador) => notas.map((n) => ({ jogador, pista: n.pista, em: e.faseDesde + n.em, resultado: null })))
      for (const j of e.jogadores) {
        j.forca = 0
        j.sequencia = 0
        j.ultimoAcerto = null
      }
    } else if (e.fase === 'ritmo') {
      for (const nota of e.notas) {
        if (!nota.resultado && e.agora > nota.em + config.acerto.janela) {
          nota.resultado = 'errou'
          e.jogadores[nota.jogador].sequencia = 0
        }
      }
      if (desde >= config.msDoRitmo + config.acerto.janela) {
        e.fase = 'investida'
        e.faseDesde += config.msDoRitmo + config.acerto.janela
      } else break
    } else if (e.fase === 'investida' && desde >= config.msDaInvestida) {
      e.fase = 'choque'
      e.faseDesde += config.msDaInvestida
      e.choque = resolverChoque(e.jogadores, config)
      e.choque.forcas = e.jogadores.map((j) => j.forca)
      e.jogadores.forEach((j, i) => (j.vida = Math.max(0, j.vida - e.choque.danos[i])))
      e.sons.push('choqueDaJusta')
      if (e.choque.tipo === 'defesaQuebrada') e.sons.push('defesaQuebrada')
    } else if (e.fase === 'choque' && desde >= config.msDoChoque) {
      const caidos = e.jogadores.map((j) => j.vida <= 0)
      if (caidos[0] || caidos[1]) {
        e.fase = 'fim'
        e.vencedor = caidos[0] && caidos[1] ? 'empate' : caidos[0] ? 1 : 0
      } else e.fase = 'volta'
      e.faseDesde += config.msDoChoque
    } else if (e.fase === 'volta' && desde >= config.msDaVolta) {
      e.fase = 'contagem'
      e.faseDesde += config.msDaVolta
      e.rodada++
      e.notas = []
      e.choque = null
      for (const j of e.jogadores) j.escolha = null
    } else break
  }
  return e
}

// O que a contagem mostra (3, 2, 1 e "Já!" no comecinho das notas)
export function textoDaContagem(estado, config = padrao) {
  const desde = estado.agora - estado.faseDesde
  if (estado.fase === 'contagem') return String(Math.max(1, 3 - Math.floor((desde / config.msDaContagem) * 3)))
  if (estado.fase === 'ritmo' && desde < 500) return 'Já!'
  return null
}

// Onde cada cavaleiro está (x no canvas) e se está correndo: nas pontas, correndo até perto do meio na investida,
// encostado no meio no choque (um pouco para trás no começo, o tranco) e voltando depois
export function lugarDosCavaleiros(estado, tela, config = padrao) {
  const desde = estado.agora - estado.faseDesde
  const [p0, p1] = tela.pontas
  const perto = tela.encontro ?? 14 // a distância do meio no choque (Parte 39: 22, os cavalos mais compridos)
  const encontro = [tela.meio - perto, tela.meio + perto]
  const entre = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t))
  if (estado.fase === 'investida') {
    // acelera: devagar no começo e depressa no fim
    const t = (desde / config.msDaInvestida) ** 2
    return { x: [entre(p0, encontro[0], t), entre(p1, encontro[1], t)], correndo: true }
  }
  if (estado.fase === 'choque' || (estado.fase === 'fim' && estado.choque)) {
    const tranco = estado.fase === 'choque' ? Math.max(0, 1 - desde / 300) * 8 : 0
    return { x: [encontro[0] - tranco, encontro[1] + tranco], correndo: false }
  }
  if (estado.fase === 'volta') {
    const t = desde / config.msDaVolta
    return { x: [entre(encontro[0], p0, t), entre(encontro[1], p1, t)], correndo: true }
  }
  return { x: [p0, p1], correndo: false }
}

// A força para mostrar (uma casa depois da vírgula só quando precisa: 7 ou 7,5)
export const forcaNaTela = (forca) => (Number.isInteger(forca) ? String(forca) : forca.toFixed(1).replace('.', ','))

// Onde fica cada pista no canvas: o meio dela em x (cada jogador tem a sua metade da tela, com as 4 pistas no meio)
export function xDaPista(jogador, pista, tela) {
  const metade = tela.largura / 2
  const { largura } = tela.pistas
  const inicio = jogador * metade + (metade - largura * PISTAS) / 2
  return inicio + largura * pista + largura / 2
}

// Onde a nota está na pista (y no canvas): no alto quando falta o tempo de queda inteiro, na linha quando chega
export function yDaNota(nota, agora, queda, tela) {
  const { alto, linha } = tela.pistas
  return linha - ((nota.em - agora) / queda) * (linha - alto)
}

// O que uma tecla faz na justa (KeyboardEvent.code, o lugar da tecla): { jogador, pista } para as pistas, { jogador,
// escolha } para atacar e defender, { comecar: true } para o Enter e o Espaço; null para as outras
export function oQueATeclaFaz(code) {
  for (const [jogador, pistas] of pistasDaJusta.entries()) {
    const pista = pistas.findIndex((p) => p.tecla === code)
    if (pista >= 0) return { jogador, pista }
  }
  if (escolhasDaJusta[code]) return { jogador: escolhasDaJusta[code][0], escolha: escolhasDaJusta[code][1] }
  if (code === 'Enter' || code === 'Space') return { comecar: true }
  return null
}
