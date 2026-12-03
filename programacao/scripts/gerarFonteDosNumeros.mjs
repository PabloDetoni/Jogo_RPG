// Parte 52: a fonte "Numeros do Jogo", com os algarismos de 0 a 9, o C, o c, o e, o Ç e o ç redesenhados em 5 × 7 pixels.
// Na Pixelify Sans o 2 parece um Z, o 5 parece um S e o C tem a abertura de um pixel só (vira O: "Oriar Oonta"). Esta
// fonte entra na frente da Pixelify só para esses caracteres (unicode-range em estilo/identidade.css), com as mesmas
// medidas dela (lidas no navegador: 1000 unidades por em, ascendente 922, descendente 281, os algarismos com 594 de
// avanço e o 1 com 406; no negrito, 609 e 422), para nada mudar de largura nem de altura.
// Uso: npm run gerar:fonte → src/assets/fontes/numeros-do-jogo.ttf e numeros-do-jogo-negrito.ttf. Sem biblioteca: o
// arquivo TrueType é montado aqui (cmap, glyf, loca, head, hhea, hmtx, maxp, OS/2, name, post).
import { writeFileSync } from 'node:fs'

// Cada desenho: as linhas de cima para baixo; '#' é pixel pintado. As 7 primeiras ficam entre a linha de base e a altura
// das maiúsculas; as que passam disso descem abaixo da linha de base (a cedilha). O 1 e os de 3 colunas ocupam 3 pixels.
const maiusculas = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.####', '#....', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#.....#', '##...##', '#.#.#.#', '#..#..#', '#.....#', '#.....#', '#.....#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#.....#', '#.....#', '#.....#', '#..#..#', '#.#.#.#', '##...##', '#.....#'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
}
const minusculaE = ['.###.', '#...#', '#####', '#....', '.####']

// Os acentos: duas linhas, uma linha vazia e a letra (nas maiúsculas, acima da altura delas; no é e no ê, acima do e)
const acentos = {
  agudo: (l) => (l === 3 ? ['..#', '.#.'] : ['...#.', '..#..']),
  grave: () => ['.#...', '..#..'],
  circunflexo: (l) => (l === 3 ? ['.#.', '#.#'] : ['..#..', '.#.#.']),
  til: () => ['.##.#', '#.##.'],
}
const comAcento = (acento, letra) => {
  const linhas = acentos[acento](letra[0].length)
  const vazia = '.'.repeat(letra[0].length)
  return { acima: letra.length === 5 ? 8 : 10, linhas: [...linhas, vazia, ...letra] }
}
const cedilha = ['..#..', '.##..']

// Cada desenho: as linhas de cima para baixo; '#' é pixel pintado. "acima" é quantas linhas ficam acima da linha de
// base (7, a altura das maiúsculas, se não disser); as outras descem abaixo dela (a cedilha). O I e o 1 têm 3 colunas
// e o M e o W, 7 (as larguras da Pixelify).
export const desenhos = {
  0: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  1: ['.#.', '##.', '.#.', '.#.', '.#.', '.#.', '###'],
  2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  3: ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  6: ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
  7: ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  8: ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  9: ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
  ...maiusculas,
  c: ['.....', '.....', '.####', '#....', '#....', '#....', '.####'],
  // o e da Pixelify perde o traço do meio no negrito pequeno ("Tela" virava "Tcla" nas Configurações)
  e: ['.....', '.....', ...minusculaE],
  Á: comAcento('agudo', maiusculas.A),
  À: comAcento('grave', maiusculas.A),
  Â: comAcento('circunflexo', maiusculas.A),
  Ã: comAcento('til', maiusculas.A),
  É: comAcento('agudo', maiusculas.E),
  Ê: comAcento('circunflexo', maiusculas.E),
  Í: comAcento('agudo', maiusculas.I),
  Ó: comAcento('agudo', maiusculas.O),
  Ô: comAcento('circunflexo', maiusculas.O),
  Õ: comAcento('til', maiusculas.O),
  Ú: comAcento('agudo', maiusculas.U),
  Ç: [...maiusculas.C, ...cedilha],
  é: comAcento('agudo', minusculaE),
  ê: comAcento('circunflexo', minusculaE),
  ç: ['.....', '.....', '.####', '#....', '#....', '#....', '.####', ...cedilha],
}

// Os caracteres da fonte, para o unicode-range do CSS (estilo/identidade.css; o teste confere que batem)
export const unicodeRange = 'U+0030-0039, U+0041-005A, U+0063, U+0065, U+00C0-00C3, U+00C7, U+00C9-00CA, U+00CD, U+00D3-00D5, U+00DA, U+00E7, U+00E9-00EA'

// As medidas da Pixelify Sans (lidas no navegador, Parte 52) e o quanto o negrito engrossa cada traço
const pesos = {
  normal: { arquivo: 'numeros-do-jogo.ttf', peso: 400, avanco: 594, avancoDoEstreito: 406, avancoDoLargo: 766, x0: 60, largura: 464, y0: -11, altura: 642, engrossa: 0 },
  negrito: { arquivo: 'numeros-do-jogo-negrito.ttf', peso: 700, avanco: 609, avancoDoEstreito: 422, avancoDoLargo: 781, x0: 61, largura: 480, y0: -10, altura: 648, engrossa: 0.22 },
}

// ---------- O contorno de um desenho: os retângulos dos pixels, juntos, viram os contornos (no sentido do TrueType) ----------
export function contornos(entrada, engrossa = 0) {
  const desenho = Array.isArray(entrada) ? entrada : entrada.linhas
  const linhasAcima = Array.isArray(entrada) ? 7 : entrada.acima
  const colunas = desenho[0].length
  const retangulos = []
  desenho.forEach((linha, i) => {
    const y = linhasAcima - 1 - i
    ;[...linha].forEach((c, x) => {
      if (c === '#') retangulos.push([x - engrossa, y - engrossa, x + 1 + engrossa, y + 1 + engrossa])
    })
  })
  // grade comprimida com todas as bordas dos retângulos
  const xs = [...new Set(retangulos.flatMap((r) => [r[0], r[2]]))].sort((a, b) => a - b)
  const ys = [...new Set(retangulos.flatMap((r) => [r[1], r[3]]))].sort((a, b) => a - b)
  const cheio = (i, j) => {
    if (i < 0 || j < 0 || i >= xs.length - 1 || j >= ys.length - 1) return false
    const cx = (xs[i] + xs[i + 1]) / 2
    const cy = (ys[j] + ys[j + 1]) / 2
    return retangulos.some((r) => cx > r[0] && cx < r[2] && cy > r[1] && cy < r[3])
  }
  // bordas orientadas (o cheio fica à direita de quem anda: sentido horário com y para cima, o do TrueType)
  const saidas = new Map()
  const chave = (i, j) => `${i},${j}`
  const juntar = (a, b) => {
    if (!saidas.has(chave(...a))) saidas.set(chave(...a), [])
    saidas.get(chave(...a)).push(b)
  }
  for (let i = 0; i < xs.length - 1; i++)
    for (let j = 0; j < ys.length - 1; j++) {
      if (!cheio(i, j)) continue
      if (!cheio(i - 1, j)) juntar([i, j], [i, j + 1])
      if (!cheio(i, j + 1)) juntar([i, j + 1], [i + 1, j + 1])
      if (!cheio(i + 1, j)) juntar([i + 1, j + 1], [i + 1, j])
      if (!cheio(i, j - 1)) juntar([i + 1, j], [i, j])
    }
  const laços = []
  for (;;) {
    const inicio = [...saidas.entries()].find(([, lista]) => lista.length)
    if (!inicio) break
    const [ini] = inicio
    const pontos = []
    let atual = ini.split(',').map(Number)
    let direcao = null
    do {
      pontos.push(atual)
      const lista = saidas.get(chave(...atual))
      // num canto com duas saídas (pixels que se tocam só na ponta), vira para a direita: cada pedaço fica separado
      let k = 0
      if (lista.length > 1 && direcao) {
        const giro = (p) => direcao[0] * (p[1] - atual[1]) - direcao[1] * (p[0] - atual[0])
        k = lista.findIndex((p) => giro(p) < 0)
        if (k < 0) k = 0
      }
      const proximo = lista.splice(k, 1)[0]
      direcao = [proximo[0] - atual[0], proximo[1] - atual[1]]
      atual = proximo
    } while (chave(...atual) !== ini)
    // tira os pontos no meio de uma reta
    const enxutos = pontos.filter((p, n) => {
      const a = pontos[(n - 1 + pontos.length) % pontos.length]
      const b = pontos[(n + 1) % pontos.length]
      return (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]) !== 0
    })
    laços.push(enxutos.map(([i, j]) => [xs[i], ys[j]]))
  }
  return { laços, colunas, linhasAcima }
}

// ---------- O arquivo TrueType ----------
const u16 = (v) => [(v >> 8) & 255, v & 255]
const i16 = (v) => u16(v < 0 ? v + 65536 : v)
const u32 = (v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]
const texto = (t) => [...t].map((c) => c.charCodeAt(0))

function glifo(laços) {
  if (!laços.length) return { bytes: [], caixa: [0, 0, 0, 0] }
  const todos = laços.flat()
  const caixa = [Math.min(...todos.map((p) => p[0])), Math.min(...todos.map((p) => p[1])), Math.max(...todos.map((p) => p[0])), Math.max(...todos.map((p) => p[1]))]
  const fins = []
  let n = 0
  for (const l of laços) {
    n += l.length
    fins.push(n - 1)
  }
  const bandeiras = todos.map(() => 1)
  const dx = []
  const dy = []
  let px = 0
  let py = 0
  for (const [x, y] of todos) {
    dx.push(...i16(x - px))
    dy.push(...i16(y - py))
    px = x
    py = y
  }
  const bytes = [...i16(laços.length), ...caixa.flatMap(i16), ...fins.flatMap(u16), ...u16(0), ...bandeiras, ...dx, ...dy]
  while (bytes.length % 4) bytes.push(0)
  return { bytes, caixa }
}

function somaDeConferencia(bytes) {
  const b = [...bytes]
  while (b.length % 4) b.push(0)
  let soma = 0
  for (let i = 0; i < b.length; i += 4) soma = (soma + ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3])) >>> 0
  return soma
}

export function montarFonte(p) {
  const caracteres = Object.keys(desenhos).sort((a, b) => a.codePointAt(0) - b.codePointAt(0))
  const glifos = [{ laços: [], avanco: p.avanco / 2, codigo: null }]
  for (const c of caracteres) {
    const { laços, colunas } = contornos(desenhos[c], p.engrossa)
    // os traços engrossados passam do quadro: a escala põe tudo de volta na caixa da Pixelify
    const largura = p.largura * (colunas / 5)
    const ex = largura / (colunas + 2 * p.engrossa)
    const ey = p.altura / (7 + 2 * p.engrossa)
    const emUnidades = laços.map((l) => l.map(([x, y]) => [Math.round(p.x0 + (x + p.engrossa) * ex), Math.round(p.y0 + (y + p.engrossa) * ey)]))
    const avanco = colunas === 3 ? p.avancoDoEstreito : colunas === 7 ? p.avancoDoLargo : p.avanco
    glifos.push({ laços: emUnidades, avanco, codigo: c.codePointAt(0) })
  }
  const feitos = glifos.map((g) => ({ ...g, ...glifo(g.laços) }))
  const glyf = feitos.flatMap((g) => g.bytes)
  const loca = []
  let deslocamento = 0
  for (const g of feitos) {
    loca.push(...u32(deslocamento))
    deslocamento += g.bytes.length
  }
  loca.push(...u32(deslocamento))
  const caixas = feitos.filter((g) => g.laços.length).map((g) => g.caixa)
  const caixaDaFonte = [Math.min(...caixas.map((c) => c[0])), Math.min(...caixas.map((c) => c[1])), Math.max(...caixas.map((c) => c[2])), Math.max(...caixas.map((c) => c[3]))]
  const maxPontos = Math.max(...feitos.map((g) => g.laços.flat().length))
  const maxContornos = Math.max(...feitos.map((g) => g.laços.length))

  const head = [...u32(0x00010000), ...u32(0x00010000), ...u32(0), ...u32(0x5f0f3cf5), ...u16(0x000b), ...u16(1000), ...u32(0), ...u32(0xe1a00000), ...u32(0), ...u32(0xe1a00000), ...caixaDaFonte.flatMap(i16), ...u16(p.peso === 700 ? 1 : 0), ...u16(8), ...i16(2), ...i16(1), ...i16(0)]
  const hhea = [...u32(0x00010000), ...i16(922), ...i16(-281), ...i16(0), ...u16(Math.max(...feitos.map((g) => g.avanco))), ...i16(0), ...i16(0), ...i16(caixaDaFonte[2]), ...i16(1), ...i16(0), ...i16(0), 0, 0, 0, 0, 0, 0, 0, 0, ...i16(0), ...u16(feitos.length)]
  const hmtx = feitos.flatMap((g) => [...u16(g.avanco), ...i16(g.laços.length ? g.caixa[0] : 0)])
  const maxp = [...u32(0x00010000), ...u16(feitos.length), ...u16(maxPontos), ...u16(maxContornos), ...u16(0), ...u16(0), ...u16(2), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u16(0)]
  const codigos = feitos.filter((g) => g.codigo !== null).map((g, n) => ({ codigo: g.codigo, indice: n + 1 }))
  const os2 = [
    ...u16(4), ...i16(p.avanco), ...u16(p.peso), ...u16(5), ...u16(0),
    ...i16(650), ...i16(600), ...i16(0), ...i16(75), ...i16(650), ...i16(600), ...i16(0), ...i16(350), ...i16(50), ...i16(260), ...i16(0),
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    ...u32(3), ...u32(0), ...u32(0), ...u32(0),
    ...texto('JRPG'),
    ...u16(p.peso === 700 ? 0x20 : 0x40), ...u16(codigos[0].codigo), ...u16(codigos.at(-1).codigo),
    ...i16(922), ...i16(-281), ...i16(0), ...u16(922), ...u16(281),
    ...u32(1), ...u32(0), ...i16(458), ...i16(642), ...u16(0), ...u16(32), ...u16(1),
  ]
  // cmap formato 4: um segmento por caractere (são poucos) e o 0xFFFF do fim
  const segmentos = [...codigos.map((c) => ({ ini: c.codigo, fim: c.codigo, delta: (c.indice - c.codigo + 65536) % 65536 })), { ini: 0xffff, fim: 0xffff, delta: 1 }]
  const n2 = segmentos.length * 2
  const busca = 2 ** Math.floor(Math.log2(segmentos.length)) * 2
  const sub4 = [
    ...u16(4), ...u16(16 + segmentos.length * 8), ...u16(0), ...u16(n2), ...u16(busca), ...u16(Math.log2(busca / 2)), ...u16(n2 - busca),
    ...segmentos.flatMap((s) => u16(s.fim)), ...u16(0), ...segmentos.flatMap((s) => u16(s.ini)), ...segmentos.flatMap((s) => u16(s.delta)), ...segmentos.flatMap(() => u16(0)),
  ]
  const cmap = [...u16(0), ...u16(1), ...u16(3), ...u16(1), ...u32(12), ...sub4]
  const subfamilia = p.peso === 700 ? 'Bold' : 'Regular'
  const nomes = [
    [1, 'Numeros do Jogo'],
    [2, subfamilia],
    [3, `Numeros do Jogo ${subfamilia}`],
    [4, `Numeros do Jogo ${subfamilia}`],
    [6, `NumerosDoJogo-${subfamilia}`],
  ].map(([id, t]) => ({ id, bytes: [...t].flatMap((c) => u16(c.charCodeAt(0))) }))
  let deslocamentoDoNome = 0
  const registros = nomes.flatMap((n) => {
    const r = [...u16(3), ...u16(1), ...u16(0x409), ...u16(n.id), ...u16(n.bytes.length), ...u16(deslocamentoDoNome)]
    deslocamentoDoNome += n.bytes.length
    return r
  })
  const name = [...u16(0), ...u16(nomes.length), ...u16(6 + nomes.length * 12), ...registros, ...nomes.flatMap((n) => n.bytes)]
  const post = [...u32(0x00030000), ...u32(0), ...i16(-75), ...i16(50), ...u32(0), ...u32(0), ...u32(0), ...u32(0), ...u32(0)]

  const tabelas = { 'OS/2': os2, cmap, glyf, head, hhea, hmtx, loca, maxp, name, post }
  const etiquetas = Object.keys(tabelas).sort()
  const quantas = etiquetas.length
  const faixa = 2 ** Math.floor(Math.log2(quantas)) * 16
  const cabecalho = [...u32(0x00010000), ...u16(quantas), ...u16(faixa), ...u16(Math.log2(faixa / 16)), ...u16(quantas * 16 - faixa)]
  let onde = 12 + quantas * 16
  const diretorio = []
  const corpo = []
  let posicaoDoHead = 0
  for (const etiqueta of etiquetas) {
    const dados = tabelas[etiqueta]
    if (etiqueta === 'head') posicaoDoHead = onde
    diretorio.push(...texto(etiqueta), ...u32(somaDeConferencia(dados)), ...u32(onde), ...u32(dados.length))
    const comPreenchimento = [...dados]
    while (comPreenchimento.length % 4) comPreenchimento.push(0)
    corpo.push(...comPreenchimento)
    onde += comPreenchimento.length
  }
  const arquivo = [...cabecalho, ...diretorio, ...corpo]
  const ajuste = (0xb1b0afba - somaDeConferencia(arquivo) + 2 ** 32) % 2 ** 32
  arquivo.splice(posicaoDoHead + 8, 4, ...u32(ajuste))
  return Uint8Array.from(arquivo)
}

if (process.argv[1]?.endsWith('gerarFonteDosNumeros.mjs')) {
  for (const p of Object.values(pesos)) {
    const bytes = montarFonte(p)
    writeFileSync(`src/assets/fontes/${p.arquivo}`, bytes)
    console.log(`  ok   src/assets/fontes/${p.arquivo} (${bytes.length} bytes)`)
  }
}
