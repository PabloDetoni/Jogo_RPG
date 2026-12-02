import { baseHumanoide, parteDaBase } from '../../dados/baseHumanoide.js'
import { coresDaJusta as C, efeitosDaJusta as F, justa as config, telaDaJusta as T } from '../../dados/justa.js'
import { forcaNaTela, lugarDosCavaleiros, ritmoDaRodada, sorteador, xDaPista, yDaNota } from '../../regras/justa.js'

// O DESENHO da justa (Parte 39: a justa com a cara do resto do jogo). Um canvas de 320 × 180 em pixels inteiros,
// ampliado pelo CSS sem suavizar. Para ficar leve no celular, tudo o que não mexe (o céu, os morros, o castelo do
// Reino, a arquibancada, a cerca, o chão e a moldura de madeira das pistas) é desenhado UMA vez numa tela guardada, e
// os cavaleiros (a base humanoide do Pablo vestida de armadura, com o escudo, e a versão com o escudo rachado) também;
// a cada quadro só entram as nuvens, o público pulando, os cavalos, a lança, a poeira, as faíscas, o tremor, os
// números de força e as notas (umas poucas centenas de retângulos).

const K = C.contorno
const guardados = new Map()

function novaTela(largura, altura) {
  const tela = document.createElement('canvas')
  tela.width = largura
  tela.height = altura
  const g = tela.getContext('2d')
  g.imageSmoothingEnabled = false
  return [tela, g]
}

// Um número de 0 a 1 que sempre sai igual para o mesmo k (as faíscas e os pedaços seguem o mesmo caminho a cada quadro)
function acaso(k) {
  const v = Math.sin(k * 12.9898) * 43758.5453
  return v - Math.floor(v)
}

export function misturar(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16))
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16))
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`
}

// O que fica guardado por tema (dia ou noite): o fundo, os cavaleiros e as nuvens
function preparar(noite) {
  const chave = noite ? 'noite' : 'dia'
  if (!guardados.has(chave)) {
    guardados.set(chave, {
      fundo: desenharFundo(noite),
      cavaleiros: [0, 1].map((i) => ({ normal: vestirCavaleiro(i, false), rachado: vestirCavaleiro(i, true) })),
      nuvens: [22, 32, 16].map((largura) => desenharNuvem(largura, noite)),
      publico: lugaresDoPublico(),
    })
  }
  return guardados.get(chave)
}

// ---------- O cavaleiro: a base humanoide do Pablo vestida (o elmo com a viseira e a pluma, a roupa da cor do
// jogador, as luvas e as botas de aço) e o escudo na mão de trás. Olha para a direita; o do Jogador 2 é o espelho ----------
const ESCUDO = { x: 1, y: 17, linhas: ['aaaaaaaa', 'abbbbbba', 'abc11cfa', 'a111111a', 'abc11cfa', 'abc11cfa', 'abcccffa', '.abccfa.', '.abcffa.', '..affa..', '...aa...'] }
const RACHADURA = [[4, 1], [4, 2], [5, 3], [4, 4], [3, 5], [4, 6], [5, 7], [4, 8], [5, 4], [6, 5]]
const LASCA = [[6, 0], [7, 0], [7, 1]]
const PLUMA = [[12, 9], [13, 9], [14, 9], [15, 9], [16, 9], [17, 9], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8], [15, 8], [16, 8], [8, 7], [9, 7], [10, 7], [11, 7], [12, 7], [13, 7], [7, 6], [8, 6], [9, 6], [10, 6]]

export function vestirCavaleiro(indice, rachado) {
  const cor = C.cavaleiros[indice]
  const [tela, g] = novaTela(32, 32)
  const ponto = (x, y, c) => {
    g.fillStyle = c
    g.fillRect(x, y, 1, 1)
  }
  // o escudo (a mão de trás o segura pela borda: a mão é desenhada por cima)
  const doEscudo = { a: K, b: cor.claro, c: cor.manto, f: cor.escuro, 1: C.aco.b }
  ESCUDO.linhas.forEach((linha, y) => [...linha].forEach((letra, x) => letra !== '.' && ponto(ESCUDO.x + x, ESCUDO.y + y, doEscudo[letra])))
  if (rachado) {
    for (const [x, y] of LASCA) g.clearRect(ESCUDO.x + x, ESCUDO.y + y, 1, 1)
    for (const [x, y] of RACHADURA) ponto(ESCUDO.x + x, ESCUDO.y + y, K)
  }
  // a base, parte por parte
  const roupa = { a: K, b: cor.claro, c: cor.claro, d: cor.manto, e: cor.manto, f: cor.escuro, g: cor.escuro }
  const paletas = { cabeca: C.aco, corpo: roupa, maoDeTras: C.aco, maoDaFrente: C.aco, pes: C.bota }
  baseHumanoide.linhas.forEach((linha, i) => {
    const y = baseHumanoide.primeiraLinha + i
    ;[...linha].forEach((letra, x) => {
      if (letra === '.') return
      const parte = parteDaBase(x, y)
      ponto(x, y, (paletas[parte] ?? C.aco)[letra])
    })
  })
  // a viseira do elmo (olhando para a frente) e os furinhos
  for (let x = 15; x <= 20; x++) ponto(x, 15, K)
  for (let x = 16; x <= 20; x++) ponto(x, 16, C.aco.g)
  ponto(18, 18, K)
  ponto(20, 18, K)
  // a pluma da cor do jogador, caindo para trás, com o contorno
  const naPluma = new Set(PLUMA.map(([x, y]) => `${x},${y}`))
  for (const [x, y] of PLUMA) {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const [vx, vy] = [x + dx, y + dy]
      if (vy < baseHumanoide.primeiraLinha && !naPluma.has(`${vx},${vy}`)) ponto(vx, vy, K)
    }
  }
  for (const [x, y] of PLUMA) ponto(x, y, y === 9 ? cor.escuro : cor.pluma)
  if (indice === 0) return tela
  const [espelho, ge] = novaTela(32, 32)
  ge.translate(32, 0)
  ge.scale(-1, 1)
  ge.drawImage(tela, 0, 0)
  return espelho
}

function desenharNuvem(largura, noite) {
  const cores = C.cenario[noite ? 'noite' : 'dia']
  const [tela, g] = novaTela(largura, 9)
  g.fillStyle = cores.nuvem
  g.fillRect(0, 4, largura, 4)
  g.fillRect(Math.round(largura * 0.15), 1, Math.round(largura * 0.4), 4)
  g.fillRect(Math.round(largura * 0.45), 0, Math.round(largura * 0.35), 5)
  g.fillStyle = cores.nuvemSombra
  g.fillRect(1, 7, largura - 2, 1)
  return tela
}

// Os lugares do público nos dois degraus da arquibancada (com um buraco no meio, o camarote do rei)
function lugaresDoPublico() {
  const sorteio = sorteador(39)
  const lugares = []
  for (const y of [48, 57]) {
    for (let x = 33 + (y === 57 ? 3 : 0); x < 286; x += 6) {
      if (x > 138 && x < 178) continue
      const r = sorteio()
      if (r < 0.07) continue
      lugares.push({ x, y, roupa: C.roupasDoPublico[Math.floor(sorteio() * C.roupasDoPublico.length)], pele: C.peles[Math.floor(sorteio() * C.peles.length)], vez: Math.floor(sorteio() * 4), bracos: sorteio() < 0.4 })
    }
  }
  return lugares
}

// ---------- O fundo (desenhado uma vez por tema) ----------
function desenharFundo(noite) {
  const ceu = noite ? C.noite : C.dia
  const cores = C.cenario[noite ? 'noite' : 'dia']
  const [tela, g] = novaTela(T.largura, T.altura)
  const ret = (x, y, w, h, c) => {
    g.fillStyle = c
    g.fillRect(x, y, w, h)
  }
  // o céu em faixas
  for (let i = 0; i < 6; i++) ret(0, i * 11, T.largura, 12, misturar(ceu.ceu[0], ceu.ceu[1], i / 5))
  // o sol ou a lua (em bloco, como tudo)
  if (noite) {
    ret(283, 7, 10, 12, '#e8ecff')
    ret(282, 8, 12, 10, '#e8ecff')
    ret(286, 10, 2, 2, '#c0c6e0')
    ret(289, 14, 3, 2, '#c0c6e0')
  } else {
    ret(283, 6, 12, 14, '#ffe27a')
    ret(281, 8, 16, 10, '#ffe27a')
    ret(284, 8, 4, 2, '#fff6c8')
  }
  // os morros do Planalto (o de longe e o de perto)
  for (let x = 0; x < T.largura; x += 2) {
    const longe = Math.round(38 + 5 * Math.sin(x / 23) + 3 * Math.sin(x / 9 + 1))
    ret(x, longe, 2, 66 - longe, cores.morroLonge)
    const perto = Math.round(50 + 4 * Math.sin(x / 31 + 2) + 2 * Math.sin(x / 7))
    ret(x, perto, 2, 66 - perto, cores.morro)
  }
  // o castelo do Reino, à esquerda, longe
  ret(8, 30, 15, 36, cores.castelo)
  ret(3, 25, 6, 41, cores.casteloEscuro)
  ret(22, 25, 6, 41, cores.casteloEscuro)
  for (const x of [3, 7, 22, 26]) ret(x, 23, 2, 2, cores.casteloEscuro)
  for (const x of [9, 13, 17, 21]) ret(x, 28, 2, 2, cores.castelo)
  ret(14, 36, 3, 5, cores.casteloEscuro)
  ret(15, 18, 1, 7, cores.casteloEscuro)
  ret(16, 18, 4, 3, '#f0b429')
  // a arquibancada de madeira: a parede do fundo, os dois degraus, os postes com os estandartes e o telhado
  ret(30, 42, 260, 24, cores.madeiraEscura)
  for (const [y, alto] of [[53, 3], [62, 4]]) {
    ret(30, y, 260, alto, cores.madeira)
    ret(30, y, 260, 1, cores.madeiraClara)
  }
  ret(28, 39, 264, 3, cores.madeira)
  ret(28, 39, 264, 1, cores.madeiraClara)
  ret(28, 42, 264, 1, K)
  for (let x = 30; x <= 288; x += 26) {
    ret(x, 39, 2, 27, cores.madeiraEscura)
    const doLado = C.cavaleiros[x < 160 ? 0 : 1]
    ret(x - 2, 43, 6, 6, doLado.manto)
    ret(x - 1, 49, 4, 1, doLado.manto)
    ret(x, 50, 2, 1, doLado.manto)
    ret(x - 2, 43, 6, 1, doLado.claro)
  }
  // o camarote do rei, no meio: a cortina roxa, o toldo listrado com a barrinha recortada, o rei e a rainha
  ret(140, 33, 40, 22, misturar(C.rei, '#000000', noite ? 0.6 : 0.35))
  for (let x = 138; x < 182; x += 4) ret(x, 29, 4, 5, C.toldo[((x - 138) / 4) % 2])
  for (let x = 138; x < 182; x += 4) ret(x + 1, 34, 2, 1, C.toldo[((x - 138) / 4) % 2])
  ret(137, 28, 46, 1, K)
  for (const x of [138, 180]) ret(x, 29, 2, 37, cores.madeira)
  for (const [x, coroa] of [[154, true], [162, false]]) {
    ret(x, 45, 5, 5, C.rei)
    ret(x + 1, 42, 3, 3, C.peles[0])
    ret(x + 1, 41, 3, 1, '#f0b429')
    if (coroa) {
      ret(x + 1, 40, 1, 1, '#f0b429')
      ret(x + 3, 40, 1, 1, '#f0b429')
    }
  }
  // a grama na frente da arquibancada e o chão de terra batida da arena (com pedrinhas e as marcas dos cascos)
  ret(0, 66, T.largura, 3, ceu.grama)
  for (let x = 3; x < T.largura; x += 11) ret(x, 65, 2, 1, ceu.gramaEscura)
  ret(0, 69, T.largura, 18, ceu.terra)
  const sorteio = sorteador(7)
  for (let i = 0; i < 40; i++) ret(Math.floor(sorteio() * T.largura), 70 + Math.floor(sorteio() * 16), 1 + Math.floor(sorteio() * 2), 1, i % 3 ? cores.pedrinha : cores.marcaNaTerra)
  for (let i = 0; i < 14; i++) ret(Math.floor(sorteio() * 300), 79 + Math.floor(sorteio() * 6), 4 + Math.floor(sorteio() * 5), 1, cores.marcaNaTerra)
  // a cerca da justa (a barreira atrás dos cavaleiros)
  for (const y of [67, 71]) {
    ret(14, y, T.largura - 28, 2, cores.madeira)
    ret(14, y, T.largura - 28, 1, cores.madeiraClara)
  }
  for (let x = 14; x <= T.largura - 16; x += 20) ret(x, 65, 2, 11, cores.madeiraEscura)
  // os mastros das pontas com a bandeira de cada jogador
  for (const [i, x] of [[0, 8], [1, T.largura - 10]]) {
    ret(x, 36, 2, 40, cores.madeiraEscura)
    const lado = i ? -1 : 1
    const cor = C.cavaleiros[i]
    for (let k = 0; k < 9; k++) ret(lado === 1 ? x + 2 + k : x - 1 - k, 37 + Math.floor(k / 3), 1, 7 - Math.floor(k / 2), cor.manto)
    ret(lado === 1 ? x + 2 : x - 4, 37, 3, 1, cor.claro)
  }
  // ---- a moldura de madeira das pistas (como os painéis do jogo) ----
  const M = C.moldura
  ret(0, 86, T.largura, T.altura - 86, M.madeira)
  ret(0, 86, T.largura, 1, K)
  ret(0, 87, T.largura, 1, M.claro)
  for (let y = 95, fileira = 0; y < T.altura; y += 8, fileira++) {
    ret(0, y, T.largura, 1, M.tabua)
    for (let x = (fileira * 37) % 60; x < T.largura; x += 60) ret(x, y - 7, 1, 7, M.tabua)
  }
  for (const jogador of [0, 1]) {
    const x0 = Math.round(xDaPista(jogador, 0, T) - T.pistas.largura / 2)
    const largura = T.pistas.largura * 4
    ret(x0 - 4, 88, largura + 8, T.altura - 88, K)
    ret(x0 - 3, 89, largura + 6, T.altura - 89, M.ouroEscuro)
    ret(x0 - 3, 89, largura + 5, T.altura - 90, M.ouro)
    ret(x0 - 3, 89, largura + 5, 1, M.ouroClaro)
    ret(x0 - 3, 89, 1, T.altura - 90, M.ouroClaro)
    ret(x0 - 1, 91, largura + 2, T.altura - 91, K)
    ret(x0, 92, largura, T.altura - 92, M.fundo)
    ret(x0, 92, largura, 2, C.cavaleiros[jogador].manto)
    for (const [px, py] of [[x0 - 3, 89], [x0 + largura + 1, 89]]) {
      ret(px, py, 2, 2, M.prego)
      ret(px + 1, py + 1, 1, 1, M.ouroEscuro)
    }
    for (let pista = 0; pista < 4; pista++) {
      const m = Math.round(xDaPista(jogador, pista, T))
      const cor = C.pistas[pista]
      ret(m - 14, 94, 28, T.altura - 94, misturar(M.fundo, cor, 0.1))
      // a linha: um bloco do jogo (contorno, o meio e o brilho em cima)
      const y = T.pistas.linha - 3
      ret(m - 11, y, 22, 7, K)
      ret(m - 12, y + 1, 24, 5, K)
      ret(m - 11, y + 1, 22, 5, misturar(M.fundo, cor, 0.45))
      ret(m - 11, y + 1, 22, 1, misturar(M.fundo, cor, 0.8))
      // a plaquinha do nome da pista
      ret(m - 9, 169, 18, 10, K)
      ret(m - 8, 170, 16, 8, M.plaquinha)
    }
  }
  return tela
}

// ---------- Os números em pixel (3 × 5, ampliados), com contorno ----------
const GLIFOS = {
  0: ['111', '101', '101', '101', '111'],
  1: ['010', '110', '010', '010', '111'],
  2: ['111', '001', '111', '100', '111'],
  3: ['111', '001', '111', '001', '111'],
  4: ['101', '101', '111', '001', '001'],
  5: ['111', '100', '111', '001', '111'],
  6: ['111', '100', '111', '101', '111'],
  7: ['111', '001', '010', '010', '010'],
  8: ['111', '101', '111', '101', '111'],
  9: ['111', '101', '111', '001', '111'],
  ',': ['000', '000', '000', '010', '100'],
  '-': ['000', '000', '111', '000', '000'],
}

export function numeroEmPixel(g, texto, centro, topo, escala, cor) {
  const largura = texto.length * 4 * escala - escala
  const x0 = Math.round(centro - largura / 2)
  for (const passo of [0, 1]) {
    g.fillStyle = passo ? cor : K
    ;[...texto].forEach((letra, i) => {
      const glifo = GLIFOS[letra]
      if (!glifo) return
      glifo.forEach((linha, r) =>
        [...linha].forEach((aceso, c) => {
          if (aceso !== '1') return
          const x = x0 + i * 4 * escala + c * escala
          const y = topo + r * escala
          if (passo) g.fillRect(x, y, escala, escala)
          else g.fillRect(x - 1, y - 1, escala + 2, escala + 2)
        }),
      )
    })
  }
}

// ---------- O quadro ----------
export function desenharJusta(canvas, e, noite) {
  const g = canvas?.getContext('2d')
  if (!g) return
  g.imageSmoothingEnabled = false
  const guardado = preparar(noite)
  const desde = e.agora - e.faseDesde
  const noChoque = e.fase === 'choque' && e.choque
  // o tremor da tela no choque (mais forte quando a defesa quebra)
  let sx = 0
  let sy = 0
  if (noChoque && desde < F.tremor.ms) {
    const forca = (F.tremor.forca[e.choque.tipo] ?? 1) * (1 - desde / F.tremor.ms)
    sx = Math.round(forca * (Math.floor(desde / 35) % 2 ? 1 : -1))
    sy = Math.round(forca * 0.5 * (Math.floor(desde / 50) % 2 ? 1 : -1))
  }
  g.setTransform(1, 0, 0, 1, 0, 0)
  if (sx || sy) {
    g.fillStyle = '#000'
    g.fillRect(0, 0, T.largura, T.altura)
  }
  g.setTransform(1, 0, 0, 1, sx, sy)
  g.drawImage(guardado.fundo, 0, 0)
  desenharCeu(g, e, noite, guardado)
  desenharPublico(g, e, guardado.publico)
  // a poeira, os cavaleiros e o choque
  const lugar = lugarDosCavaleiros(e, T)
  for (const i of [0, 1]) desenharPoeira(g, e, i, noite)
  lugar.x.forEach((x, i) => desenharCavaleiro(g, i, Math.round(x), lugar.correndo, e, guardado.cavaleiros[i]))
  if (noChoque) desenharChoque(g, e, desde, lugar)
  desenharNumeros(g, e, lugar, desde)
  desenharPistas(g, e)
  g.setTransform(1, 0, 0, 1, 0, 0)
}

function desenharCeu(g, e, noite, guardado) {
  if (noite) {
    g.fillStyle = '#fff6c8'
    for (let i = 0; i < 24; i++) if ((Math.floor(e.agora / 700) + i) % 6 !== 0) g.fillRect((i * 73 + 11) % 270, (i * 29) % 34, 1, 1)
    // as tochas do camarote (a chama pisca)
    for (const [k, x] of [[0, 137], [1, 181]]) {
      const chama = C.tocha[(Math.floor(e.agora / 120) + k) % 3]
      g.fillStyle = 'rgba(255, 190, 90, 0.18)'
      g.fillRect(x - 4, 21, 10, 10)
      g.fillStyle = chama
      g.fillRect(x, 24, 2, 4)
      g.fillStyle = C.tocha[0]
      g.fillRect(x, 26, 2, 2)
    }
  }
  // as nuvens passando devagar
  guardado.nuvens.forEach((nuvem, i) => {
    const volta = T.largura + 40
    const x = Math.round(((i * 117 + e.agora * (0.004 + i * 0.002)) % volta) - 36)
    g.drawImage(nuvem, x, 5 + i * 7)
  })
}

// O público pula: muito na carga e no choque, de vez em quando nas notas, pouco no resto (alguns levantam os braços)
function desenharPublico(g, e, lugares) {
  const animado = ['investida', 'choque', 'fim'].includes(e.fase)
  const periodo = animado ? 110 : e.fase === 'ritmo' ? 360 : 650
  const cada = animado ? 1 : e.fase === 'ritmo' ? 3 : 5
  const batida = Math.floor(e.agora / periodo)
  lugares.forEach((p, i) => {
    const pula = i % cada === 0 && (batida + p.vez) % 2 ? 1 : 0
    const y = p.y - pula
    g.fillStyle = p.roupa
    g.fillRect(p.x, y, 4, 4)
    g.fillStyle = p.pele
    g.fillRect(p.x + 1, y - 2, 2, 2)
    if (animado && p.bracos && pula) {
      g.fillRect(p.x - 1, y - 3, 1, 2)
      g.fillRect(p.x + 4, y - 3, 1, 2)
    }
  })
}

// A poeira levantada pelos cascos na corrida (cada nuvenzinha nasce num instante e sobe, cresce e some)
function desenharPoeira(g, e, i, noite) {
  if (e.fase !== 'investida' && e.fase !== 'volta') return
  const { aCada, dura, nuvens } = F.poeira
  const cor = C.cenario[noite ? 'noite' : 'dia'].poeira
  const para = e.fase === 'investida' ? (i === 0 ? 1 : -1) : i === 0 ? -1 : 1
  for (let k = 0; k < nuvens; k++) {
    const nasceu = Math.floor(e.agora / aCada) * aCada - k * aCada
    const idade = e.agora - nasceu
    if (nasceu < e.faseDesde || idade > dura) continue
    const x = Math.round(lugarDosCavaleiros({ ...e, agora: nasceu }, T).x[i]) - para * (10 + Math.round(acaso(nasceu + i) * 6))
    const t = idade / dura
    const tamanho = 2 + Math.floor(t * 5)
    g.globalAlpha = 0.85 - t * 0.7
    g.fillStyle = cor
    g.fillRect(x - Math.floor(tamanho / 2), T.chao - 1 - Math.floor(t * 7) - tamanho, tamanho, tamanho)
    g.fillRect(x - para * 3, T.chao - 2 - Math.floor(t * 4), Math.max(1, tamanho - 2), Math.max(1, tamanho - 2))
  }
  g.globalAlpha = 1
}

function desenharCavaleiro(g, indice, x, correndo, e, sprites) {
  const cor = C.cavaleiros[indice]
  const chao = T.chao
  const f = indice === 0 ? 1 : -1
  const quadro = Math.floor(e.agora / (correndo ? 85 : 320)) % 2
  const pula = correndo && quadro ? 1 : 0
  const px = (dx, dy, w, h, c) => {
    g.fillStyle = c
    g.fillRect(f === 1 ? x + dx : x - dx - w, chao - dy - h, w, h)
  }
  // um bloco do jogo: o contorno com os cantos cortados, o meio, o brilho em cima e a sombra embaixo
  const bloco = (dx, dy, w, h, meio, brilho, sombra) => {
    px(dx + 1, dy, w - 2, h, K)
    px(dx, dy + 1, w, h - 2, K)
    px(dx + 1, dy + 1, w - 2, h - 2, meio)
    px(dx + 1, dy + h - 2, w - 2, 1, brilho)
    px(dx + 1, dy + 1, w - 2, 1, sombra)
  }
  const caiu = e.fase === 'fim' && (e.vencedor === 'empate' || e.vencedor === 1 - indice)
  const choque = (e.fase === 'choque' || e.fase === 'fim') && e.choque
  // a sombra
  g.fillStyle = 'rgba(0,0,0,0.25)'
  g.fillRect(x - 15, chao, 30, 2)
  // as patas (galopando: abertas e fechadas, trocando a cada quadro) com os cascos
  const patas = correndo ? (quadro ? [[-13, 2], [-9, 0], [6, 0], [11, 2]] : [[-11, 0], [-7, 2], [8, 2], [12, 0]]) : [[-12, 0], [-8, 0], [7, 0], [11, 0]]
  for (const [dx, sobe] of patas) {
    px(dx, 2 + sobe, 2, 8, C.cavaloEscuro)
    px(dx - 1, sobe, 4, 2, C.crina)
  }
  // o rabo, o corpo, o pescoço e a cabeça do cavalo (em blocos, a cabeça para a frente e para baixo), a orelha, a
  // crina, o olho, o focinho e o cabresto da cor do jogador
  const y = pula
  bloco(-19, 11 + y + (correndo && quadro ? 1 : 0), 5, 8, C.crina, '#5a3c22', '#241608')
  bloco(-15, 9 + y, 31, 11, C.cavalo, C.cavaloClaro, C.cavaloEscuro)
  bloco(10, 16 + y, 7, 12, C.cavalo, C.cavaloClaro, C.cavaloEscuro)
  bloco(13, 26 + y, 3, 4, C.cavalo, C.cavaloClaro, C.cavalo)
  bloco(13, 21 + y, 12, 7, C.cavalo, C.cavaloClaro, C.cavaloEscuro)
  bloco(21, 20 + y, 5, 5, C.cavaloEscuro, C.cavalo, C.crina)
  px(9, 18 + y, 2, 10, C.crina)
  px(18, 25 + y, 1, 1, K)
  px(24, 21 + y, 1, 1, C.crina)
  px(14, 23 + y, 10, 1, cor.escuro)
  px(20, 21 + y, 1, 4, cor.escuro)
  // a manta (a cor do jogador, com o friso claro, a barra recortada e o brasão) na metade de trás
  px(-14, 7 + y, 20, 11, cor.manto)
  px(-14, 17 + y, 20, 1, cor.claro)
  for (let k = 0; k < 10; k += 2) px(-14 + k * 2, 6 + y, 2, 1, cor.escuro)
  px(-6, 11 + y, 3, 3, cor.claro)
  if (caiu) {
    desenharCaido(g, indice, x, sprites.normal)
    return
  }
  // o cavaleiro (a base humanoide vestida; o escudo racha quando a defesa quebra)
  const rachado = choque && e.choque.tipo === 'defesaQuebrada' && e.choque.atacante === 1 - indice
  g.drawImage(rachado ? sprites.rachado : sprites.normal, x - f * 2 - 16, chao - 46 - pula)
  // a lança listrada: deitada na carga e no choque (quebra quando bate), em pé no resto, com a flâmula
  const deitada = e.fase === 'investida' || choque
  if (deitada) {
    const quebrou = choque && (e.choque.tipo === 'ataqueContraAtaque' || (e.choque.tipo === 'defesaSegurou' && e.choque.atacante === indice))
    const comprimento = quebrou ? 10 : 28
    px(4, 20 + pula, comprimento, 4, K)
    for (let s = 0; s < comprimento; s += 4) px(4 + s, 21 + pula, Math.min(4, comprimento - s), 2, (s / 4) % 2 ? C.lanca : cor.manto)
    if (quebrou) {
      px(4 + comprimento, 22 + pula, 1, 2, C.lanca)
      px(4 + comprimento, 21 + pula, 2, 1, C.lanca)
    } else {
      px(4 + comprimento, 20 + pula, 3, 4, K)
      px(4 + comprimento, 21 + pula, 2, 2, '#ffffff')
    }
    bloco(9, 18 + pula, 3, 8, C.aco.c, C.aco.b, C.aco.f)
  } else {
    px(4, 21 + pula, 4, 30, K)
    for (let s = 0; s < 28; s += 4) px(5, 22 + pula + s, 2, 4, (s / 4) % 2 ? C.lanca : cor.manto)
    px(5, 50 + pula, 2, 2, '#ffffff')
    const balanca = quadro ? 1 : 0
    px(7, 43 + pula, 6 + balanca, 5, K)
    px(7, 44 + pula, 5 + balanca, 3, cor.manto)
    px(7, 46 + pula, 5 + balanca, 1, cor.claro)
  }
}

// Quem perdeu cai do cavalo: o cavaleiro deitado no chão, atrás do cavalo (girado de 90°: os pixels continuam inteiros)
function desenharCaido(g, indice, x, sprite) {
  const f = indice === 0 ? 1 : -1
  g.save()
  if (f === 1) {
    g.translate(x - 38, T.chao + 5)
    g.rotate(-Math.PI / 2)
  } else {
    g.translate(x + 38, T.chao - 26)
    g.rotate(Math.PI / 2)
  }
  g.drawImage(sprite, 0, 0)
  g.restore()
  // a lança largada no chão
  g.fillStyle = K
  g.fillRect(f === 1 ? x - 44 : x + 20, T.chao - 3, 24, 3)
  g.fillStyle = C.lanca
  g.fillRect(f === 1 ? x - 43 : x + 21, T.chao - 2, 22, 1)
}

// O choque: o clarão, as faíscas, os pedaços do escudo que quebrou e as lascas das lanças que partiram
function desenharChoque(g, e, desde, lugar) {
  const { tipo, atacante } = e.choque
  const meioY = T.chao - 22
  if (desde < F.clarao) {
    g.fillStyle = 'rgba(255,255,255,0.55)'
    g.fillRect(0, 0, T.largura, 86)
  }
  const s = desde / 1000
  if (desde < F.faiscas.ms) {
    const quantas = F.faiscas.quantas[tipo] ?? 12
    for (let k = 0; k < quantas; k++) {
      const angulo = acaso(k + 1) * Math.PI * 2
      const v = 40 + 100 * acaso(k + 31)
      const x = T.meio + Math.cos(angulo) * v * s
      const y = meioY + Math.sin(angulo) * v * s + 0.5 * 160 * s * s
      g.fillStyle = C.faiscas[k % 3]
      const lado = desde < 250 ? 2 : 1
      g.fillRect(Math.round(x), Math.round(y), lado, lado)
    }
  }
  if (desde >= F.pedacos.ms) return
  const pedacos = []
  if (tipo === 'defesaQuebrada') {
    const d = 1 - atacante
    const f = d === 0 ? 1 : -1
    const cor = C.cavaleiros[d]
    const cx = lugar.x[d] - f * 13
    for (let k = 0; k < F.pedacos.quantos; k++) pedacos.push({ x: cx, y: T.chao - 24, vx: -f * (20 + 50 * acaso(k + 7)), vy: -(30 + 60 * acaso(k + 13)), cor: k % 2 ? cor.manto : cor.claro, lado: 3 })
  }
  const quebraram = tipo === 'ataqueContraAtaque' ? [0, 1] : tipo === 'defesaSegurou' ? [atacante] : []
  for (const i of quebraram) {
    for (let k = 0; k < F.pedacos.quantos; k++) pedacos.push({ x: T.meio + (i ? 6 : -6), y: meioY, vx: (i ? 1 : -1) * (10 + 50 * acaso(k + 3 + i * 17)), vy: -(20 + 70 * acaso(k + 23 + i * 5)), cor: k % 2 ? C.lanca : C.cavaleiros[i].manto, lado: 2 })
  }
  for (const p of pedacos) {
    const x = Math.round(p.x + p.vx * s)
    const y = Math.round(p.y + p.vy * s + 0.5 * 220 * s * s)
    if (y > T.chao + 4) continue
    g.fillStyle = K
    g.fillRect(x - 1, y - 1, p.lado + 2, p.lado + 2)
    g.fillStyle = p.cor
    g.fillRect(x, y, p.lado, p.lado)
  }
}

// A força de cada um, grande e em pixel, em cima do cavaleiro (pula a cada acerto; branca no perfeito) e o dano
// subindo no choque
function desenharNumeros(g, e, lugar, desde) {
  if (e.fase === 'instrucoes') return
  const choque = (e.fase === 'choque' || e.fase === 'fim') && e.choque
  e.jogadores.forEach((j, i) => {
    const cor = C.cavaleiros[i]
    const x = Math.round(lugar.x[i])
    const forca = choque ? e.choque.forcas[i] : j.forca
    const pulo = !choque && j.ultimoAcerto && e.agora - j.ultimoAcerto.em < F.pulinhoDaForca
    const escala = pulo ? F.numero.escalaNoPulo : F.numero.escala
    const topo = F.numero.alto - (pulo ? 2 : 0)
    numeroEmPixel(g, forcaNaTela(forca), x, topo, escala, pulo && j.ultimoAcerto.perfeito ? '#ffffff' : cor.claro)
    if (e.fase === 'choque' && e.choque.danos[i] > 0) {
      const f = i === 0 ? 1 : -1
      numeroEmPixel(g, `-${forcaNaTela(e.choque.danos[i])}`, x - f * 26, T.chao - 52 - Math.floor(Math.min(desde, config.msDoChoque) / 90), 2, C.dano)
    }
  })
}

// As pistas: a luz do acerto na linha e as notas (blocos da cor da pista)
function desenharPistas(g, e) {
  const queda = ritmoDaRodada(e.rodada).queda
  for (const jogador of [0, 1]) {
    const acerto = e.jogadores[jogador].ultimoAcerto
    if (!acerto || e.agora - acerto.em >= 160) continue
    const m = Math.round(xDaPista(jogador, acerto.pista, T))
    const cor = C.pistas[acerto.pista]
    g.fillStyle = acerto.perfeito ? '#ffffff' : cor
    g.fillRect(m - 13, T.pistas.linha - 8, 26, 16)
    g.fillStyle = misturar(cor, '#ffffff', 0.5)
    g.fillRect(m - 11, T.pistas.linha - 2, 22, 3)
  }
  for (const nota of e.notas) {
    if (nota.resultado === 'acerto' || nota.resultado === 'perfeito') continue
    if (nota.em - e.agora > queda) continue
    const y = Math.round(yDaNota(nota, e.agora, queda, T))
    if (y > T.altura - 10) continue
    const m = Math.round(xDaPista(nota.jogador, nota.pista, T))
    const errou = nota.resultado === 'errou'
    const cor = errou ? '#55596b' : C.pistas[nota.pista]
    g.fillStyle = K
    g.fillRect(m - 9, y - 4, 18, 8)
    g.fillRect(m - 10, y - 3, 20, 6)
    g.fillStyle = cor
    g.fillRect(m - 9, y - 3, 18, 6)
    g.fillStyle = errou ? '#6b7086' : misturar(C.pistas[nota.pista], '#ffffff', 0.55)
    g.fillRect(m - 9, y - 3, 18, 1)
    g.fillStyle = errou ? '#40434f' : misturar(C.pistas[nota.pista], '#000000', 0.3)
    g.fillRect(m - 9, y + 2, 18, 1)
  }
}
