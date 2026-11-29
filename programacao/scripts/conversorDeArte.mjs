// O conversor de arte (Parte 32, 29/11): transforma uma imagem "falsa" de pixel art (as do ChatGPT: pixels de tamanhos
// diferentes, bordas borradas, fundo e tamanho errados) em pixel art DE VERDADE no grid pedido, pronta para o Ateliê.
// Funções puras sobre imagens { largura, altura, dados } (dados: RGBA, 4 bytes por pixel), sem biblioteca: o PNG é
// lido e escrito à mão (zlib do Node). Quem usa: scripts/converterArte.mjs (npm run converter:arte).
import { inflateSync } from 'node:zlib'
import { criarPng } from './imagens.mjs'

// ---------- Ler o PNG ----------

// Lê um PNG (8 bits por cor, ou paleta de 1 a 8 bits; sem entrelaçamento) e devolve { largura, altura, dados } em RGBA
export function lerPng(arquivo) {
  if (arquivo.readUInt32BE(0) !== 0x89504e47) throw new Error('A imagem precisa ser PNG (abra no Paint e salve como PNG).')
  let i = 8
  let cabecalho = null
  let paleta = null
  let transparencia = null
  const partes = []
  while (i < arquivo.length) {
    const tamanho = arquivo.readUInt32BE(i)
    const tipo = arquivo.toString('ascii', i + 4, i + 8)
    const conteudo = arquivo.subarray(i + 8, i + 8 + tamanho)
    if (tipo === 'IHDR') cabecalho = { largura: conteudo.readUInt32BE(0), altura: conteudo.readUInt32BE(4), bits: conteudo[8], cor: conteudo[9], entrelacado: conteudo[12] }
    else if (tipo === 'PLTE') paleta = conteudo
    else if (tipo === 'tRNS') transparencia = conteudo
    else if (tipo === 'IDAT') partes.push(conteudo)
    else if (tipo === 'IEND') break
    i += 12 + tamanho
  }
  const { largura, altura, bits, cor, entrelacado } = cabecalho
  if (entrelacado) throw new Error('PNG entrelaçado: abra no Paint e salve de novo como PNG.')
  if (bits !== 8 && cor !== 3) throw new Error(`PNG com ${bits} bits por cor: só 8 bits (ou paleta).`)
  const canais = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[cor]
  const porPixel = cor === 3 ? bits / 8 : canais
  const porLinha = Math.ceil((largura * (cor === 3 ? bits : 8 * canais)) / 8)
  const cru = inflateSync(Buffer.concat(partes))
  const linhas = Buffer.alloc(porLinha * altura)
  const passo = Math.max(1, Math.round(porPixel))
  for (let y = 0; y < altura; y++) {
    const filtro = cru[y * (porLinha + 1)]
    for (let x = 0; x < porLinha; x++) {
      const valor = cru[y * (porLinha + 1) + 1 + x]
      const a = x >= passo ? linhas[y * porLinha + x - passo] : 0
      const b = y > 0 ? linhas[(y - 1) * porLinha + x] : 0
      const c = x >= passo && y > 0 ? linhas[(y - 1) * porLinha + x - passo] : 0
      let p = 0
      if (filtro === 1) p = a
      else if (filtro === 2) p = b
      else if (filtro === 3) p = (a + b) >> 1
      else if (filtro === 4) {
        const t = a + b - c
        const [pa, pb, pc] = [Math.abs(t - a), Math.abs(t - b), Math.abs(t - c)]
        p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c
      }
      linhas[y * porLinha + x] = (valor + p) & 255
    }
  }
  const dados = Buffer.alloc(largura * altura * 4)
  for (let y = 0; y < altura; y++) {
    for (let x = 0; x < largura; x++) {
      const o = (y * largura + x) * 4
      const l = y * porLinha
      if (cor === 3) {
        const indice = (linhas[l + Math.floor((x * bits) / 8)] >> (8 - bits - ((x * bits) % 8))) & ((1 << bits) - 1)
        dados.set([paleta[indice * 3], paleta[indice * 3 + 1], paleta[indice * 3 + 2], transparencia && indice < transparencia.length ? transparencia[indice] : 255], o)
      } else {
        const p = l + x * canais
        if (cor === 0) dados.set([linhas[p], linhas[p], linhas[p], 255], o)
        else if (cor === 4) dados.set([linhas[p], linhas[p], linhas[p], linhas[p + 1]], o)
        else if (cor === 2) dados.set([linhas[p], linhas[p + 1], linhas[p + 2], 255], o)
        else dados.set([linhas[p], linhas[p + 1], linhas[p + 2], linhas[p + 3]], o)
      }
    }
  }
  return { largura, altura, dados }
}

export const escreverPng = (img) => criarPng(img.largura, img.altura, (x, y) => [...img.dados.subarray((y * img.largura + x) * 4, (y * img.largura + x) * 4 + 4)])

// ---------- Ajudantes ----------

const pixel = (img, x, y) => img.dados.subarray((y * img.largura + x) * 4, (y * img.largura + x) * 4 + 4)
const distancia = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const opaco = (p) => p[3] >= 128
const imagemVazia = (largura, altura) => ({ largura, altura, dados: Buffer.alloc(largura * altura * 4) })
const chave = (p) => (opaco(p) ? `${p[0] >> 3},${p[1] >> 3},${p[2] >> 3}` : 'transparente')

// ---------- 1. O fundo ----------

// Tira o fundo: se a imagem já tem transparência de verdade na borda, ela vale; senão, as 1 ou 2 cores que dominam a
// borda (uma cor sólida ou o xadrez "falso" de transparência) viram transparentes, num preenchimento a partir da borda
// (o que é da mesma cor DENTRO do desenho continua)
export function tirarFundo(img, tolerancia = 42) {
  const borda = []
  for (let x = 0; x < img.largura; x++) borda.push([x, 0], [x, img.altura - 1])
  for (let y = 0; y < img.altura; y++) borda.push([0, y], [img.largura - 1, y])
  const transparentes = borda.filter(([x, y]) => !opaco(pixel(img, x, y))).length
  if (transparentes > borda.length * 0.5) return { img, fundo: 'transparente' }
  const contagem = new Map()
  for (const [x, y] of borda) {
    const p = pixel(img, x, y)
    const k = `${p[0] >> 4},${p[1] >> 4},${p[2] >> 4}`
    const atual = contagem.get(k) ?? { n: 0, cor: [p[0], p[1], p[2]] }
    atual.n++
    contagem.set(k, atual)
  }
  const ordem = [...contagem.values()].sort((a, b) => b.n - a.n)
  const cores = ordem.slice(0, 2).filter((c, i) => i === 0 || c.n > borda.length * 0.15).map((c) => c.cor)
  const nova = { ...img, dados: Buffer.from(img.dados) }
  const visto = new Uint8Array(img.largura * img.altura)
  const fila = []
  const ehFundo = (x, y) => cores.some((c) => distancia(pixel(img, x, y), c) <= tolerancia)
  for (const [x, y] of borda) if (ehFundo(x, y) && !visto[y * img.largura + x]) (visto[y * img.largura + x] = 1), fila.push([x, y])
  while (fila.length) {
    const [x, y] = fila.pop()
    nova.dados[(y * img.largura + x) * 4 + 3] = 0
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx
      const ny = y + dy
      if (nx < 0 || ny < 0 || nx >= img.largura || ny >= img.altura || visto[ny * img.largura + nx]) continue
      if (ehFundo(nx, ny)) (visto[ny * img.largura + nx] = 1), fila.push([nx, ny])
    }
  }
  return { img: nova, fundo: cores.length === 2 ? 'xadrez' : 'cor sólida' }
}

// A caixa do que não é transparente
export function caixaDoDesenho(img) {
  let [x0, y0, x1, y1] = [img.largura, img.altura, -1, -1]
  for (let y = 0; y < img.altura; y++)
    for (let x = 0; x < img.largura; x++)
      if (opaco(pixel(img, x, y))) {
        x0 = Math.min(x0, x)
        y0 = Math.min(y0, y)
        x1 = Math.max(x1, x)
        y1 = Math.max(y1, y)
      }
  return x1 < 0 ? null : { x0, y0, x1, y1, largura: x1 - x0 + 1, altura: y1 - y0 + 1 }
}

// ---------- 2. O tamanho do "pixel grande" ----------

// Onde a cor muda de verdade, ao longo das linhas (eixo x) ou das colunas (eixo y): só o ponto mais forte de cada borda
// (numa borda borrada a cor muda aos poucos por vários pixels; vale o pico). Devolve as trocas e o comprimento dos
// trechos de uma cor só entre duas trocas da mesma linha.
function trocasDeCor(img, eixo, limite = 30) {
  const trocas = []
  const trechos = []
  const [n, m] = eixo === 'x' ? [img.altura, img.largura] : [img.largura, img.altura]
  const em = (a, b) => (eixo === 'x' ? pixel(img, b, a) : pixel(img, a, b))
  const diferenca = (p, q) => (opaco(p) !== opaco(q) ? 255 : opaco(p) ? distancia(p, q) : 0)
  for (let a = 0; a < n; a++) {
    const d = [0]
    for (let b = 1; b < m; b++) d.push(diferenca(em(a, b), em(a, b - 1)))
    d.push(0)
    // cada borda é um trecho seguido de pixels que mudam (numa borda borrada, vários); a troca fica no meio dele, pesado
    // pela força de cada mudança
    let anterior = null
    for (let b = 1; b < m; b++) {
      if (d[b] <= limite) continue
      let fim = b
      while (fim + 1 < m && d[fim + 1] > limite) fim++
      let [soma, peso, forca] = [0, 0, 0]
      for (let k = b; k <= fim; k++) {
        soma += k * d[k]
        peso += d[k]
        forca = Math.max(forca, d[k])
      }
      const meio = soma / peso
      trocas.push(meio)
      // o trecho de uma cor só conta entre duas bordas fortes (as fracas podem ser só ruído)
      if (forca >= 120) {
        if (anterior !== null) trechos.push(meio - anterior)
        anterior = meio
      }
      b = fim
    }
  }
  return { trocas, trechos }
}

// O tamanho da célula (o "pixel grande") e onde a grade começa, pelo espaçamento das trocas de cor: a MAIOR célula em
// que quase todas as trocas caem numa linha da grade (a metade dela também serviria; o dobro, não) e que não tem muitos
// trechos de cor menores que ela (um contorno de 1 pixel diz que a célula é 1)
export function tamanhoDaCelula(img) {
  const x = trocasDeCor(img, 'x')
  const y = trocasDeCor(img, 'y')
  const trechos = [...x.trechos, ...y.trechos]
  const total = x.trocas.length + y.trocas.length
  if (total < 4) return { celula: 1, inicioX: 0, inicioY: 0, nota: 1 }
  // o começo da grade num eixo: a média circular das trocas; e quantas caem numa linha da grade
  const inicio = (trocas, celula) => {
    let [s, c] = [0, 0]
    for (const t of trocas) {
      s += Math.sin((2 * Math.PI * t) / celula)
      c += Math.cos((2 * Math.PI * t) / celula)
    }
    return ((Math.atan2(s, c) / (2 * Math.PI)) * celula + celula) % celula
  }
  const certas = (trocas, celula, comeco) => {
    const folga = Math.max(0.5, celula * 0.18)
    return trocas.filter((t) => {
      const resto = (((t - comeco) % celula) + celula) % celula
      return Math.min(resto, celula - resto) <= folga
    }).length
  }
  let melhor = { celula: 1, inicioX: 0, inicioY: 0, nota: 1 }
  const maior = Math.min(64, Math.floor(Math.min(img.largura, img.altura) / 3))
  for (let celula = 1.5; celula <= maior; celula += celula < 4 ? 0.25 : 0.5) {
    const curtos = trechos.filter((t) => t < celula * 0.6).length
    if (curtos > trechos.length * 0.05) continue
    const inicioX = inicio(x.trocas, celula)
    const inicioY = inicio(y.trocas, celula)
    const nota = (certas(x.trocas, celula, inicioX) + certas(y.trocas, celula, inicioY)) / total
    if (nota >= 0.85 && celula > melhor.celula) melhor = { celula, inicioX, inicioY, nota }
  }
  return melhor
}

// ---------- 3. A grade: cada célula vira um pixel de uma cor só ----------

// A cor que ocupa mais da célula (o miolo dela, longe das bordas borradas): nunca meio pixel nem cor misturada
function corDaCelula(img, x0, y0, x1, y1) {
  const contagem = new Map()
  const miolo = (a, b) => [a + (b - a) * 0.2, b - (b - a) * 0.2]
  const [mx0, mx1] = x1 - x0 >= 3 ? miolo(x0, x1) : [x0, x1]
  const [my0, my1] = y1 - y0 >= 3 ? miolo(y0, y1) : [y0, y1]
  for (let y = Math.floor(my0); y < Math.ceil(my1); y++)
    for (let x = Math.floor(mx0); x < Math.ceil(mx1); x++) {
      if (x < 0 || y < 0 || x >= img.largura || y >= img.altura) continue
      const p = pixel(img, x, y)
      const k = chave(p)
      const atual = contagem.get(k) ?? { n: 0, soma: [0, 0, 0], exemplo: p }
      atual.n++
      if (opaco(p)) for (let i = 0; i < 3; i++) atual.soma[i] += p[i]
      contagem.set(k, atual)
    }
  let vencedora = null
  for (const [k, v] of contagem) if (!vencedora || v.n > vencedora.v.n) vencedora = { k, v }
  if (!vencedora || vencedora.k === 'transparente') return [0, 0, 0, 0]
  return [...vencedora.v.soma.map((s) => Math.round(s / vencedora.v.n)), 255]
}

// Põe o desenho na grade: lê cada célula (o tamanho achado) e encaixa no grid de "tamanho" × "tamanho". Se a imagem
// inteira já é o grid (por exemplo, um desenho do Pablo de 32 × 32), ela fica no mesmo lugar; senão, o desenho é cortado
// na caixa dele e vai para o meio (os personagens, com o pé embaixo). Desenho maior que o grid diminui pela cor que
// ocupa mais de cada pedaço.
export function porNaGrade(img, tamanho, { celula, inicioX = 0, inicioY = 0 }, { apoiarEmbaixo = false } = {}) {
  const inteira = Math.round(img.largura / celula) === tamanho && Math.round(img.altura / celula) === tamanho
  const caixa = inteira ? { x0: 0, y0: 0, x1: img.largura - 1, y1: img.altura - 1 } : caixaDoDesenho(img)
  if (!caixa) return imagemVazia(tamanho, tamanho)
  // a grade começa na linha da grade logo antes (ou na) caixa
  const alinhar = (a, inicio) => (inteira ? 0 : a - ((((a - inicio) % celula) + celula) % celula))
  const gx = alinhar(caixa.x0, inicioX)
  const gy = alinhar(caixa.y0, inicioY)
  const colunas = Math.max(1, Math.round((caixa.x1 + 1 - gx) / celula))
  const linhas = Math.max(1, Math.round((caixa.y1 + 1 - gy) / celula))
  const escala = Math.max(1, colunas / tamanho, linhas / tamanho)
  const largura = Math.min(tamanho, Math.round(colunas / escala))
  const altura = Math.min(tamanho, Math.round(linhas / escala))
  const saida = imagemVazia(tamanho, tamanho)
  const ox = Math.floor((tamanho - largura) / 2)
  const oy = apoiarEmbaixo ? tamanho - altura : Math.floor((tamanho - altura) / 2)
  for (let y = 0; y < altura; y++)
    for (let x = 0; x < largura; x++) {
      const cor = corDaCelula(img, gx + x * escala * celula, gy + y * escala * celula, gx + (x + 1) * escala * celula, gy + (y + 1) * escala * celula)
      saida.dados.set(cor, ((oy + y) * tamanho + ox + x) * 4)
    }
  return saida
}

// ---------- 4. A paleta ----------

export const coresDe = (img) => {
  const cores = new Map()
  for (let i = 0; i < img.dados.length; i += 4) if (img.dados[i + 3] >= 128) cores.set(`${img.dados[i]},${img.dados[i + 1]},${img.dados[i + 2]}`, [img.dados[i], img.dados[i + 1], img.dados[i + 2]])
  return [...cores.values()]
}

// Corte pela mediana: divide as cores em "quantas" caixas e devolve a média de cada uma
function corteMediano(cores, quantas) {
  let caixas = [cores]
  while (caixas.length < quantas) {
    let maior = null
    for (const caixa of caixas) {
      if (caixa.length < 2) continue
      const faixa = [0, 1, 2].map((c) => Math.max(...caixa.map((p) => p[c])) - Math.min(...caixa.map((p) => p[c])))
      const canal = faixa.indexOf(Math.max(...faixa))
      if (!maior || faixa[canal] > maior.faixa) maior = { caixa, canal, faixa: faixa[canal] }
    }
    if (!maior || maior.faixa === 0) break
    const ordenada = [...maior.caixa].sort((a, b) => a[maior.canal] - b[maior.canal])
    const meio = Math.floor(ordenada.length / 2)
    caixas = caixas.filter((c) => c !== maior.caixa).concat([ordenada.slice(0, meio), ordenada.slice(meio)])
  }
  return caixas.map((c) => [0, 1, 2].map((i) => Math.round(c.reduce((s, p) => s + p[i], 0) / c.length)))
}

// No máximo "maximo" cores (as quase iguais, a menos de "juntar", viram uma) (pelo pixel: as cores que mais aparecem pesam mais), cada uma puxada para a cor do jogo mais
// perto quando estiver a até "perto" de distância
export function reduzirPaleta(img, { maximo = 16, doJogo = [], perto = 28, juntar = 18 } = {}) {
  const todas = []
  for (let i = 0; i < img.dados.length; i += 4) if (img.dados[i + 3] >= 128) todas.push([img.dados[i], img.dados[i + 1], img.dados[i + 2]])
  // as cores quase iguais (o ruído da imagem) viram uma só: a que mais aparece puxa as parecidas
  const vezes = new Map()
  for (const c of todas) vezes.set(c.join(), (vezes.get(c.join()) ?? 0) + 1)
  const unicas = []
  for (const cor of coresDe(img).sort((a, b) => vezes.get(b.join()) - vezes.get(a.join()))) if (!unicas.some((u) => distancia(u, cor) < juntar)) unicas.push(cor)
  let paleta = unicas.length <= maximo ? unicas : corteMediano(todas, maximo)
  paleta = paleta.map((cor) => {
    const jogo = doJogo.reduce((m, c) => (!m || distancia(cor, c) < distancia(cor, m) ? c : m), null)
    return jogo && distancia(cor, jogo) <= perto ? jogo : cor
  })
  const nova = { ...img, dados: Buffer.from(img.dados) }
  for (let i = 0; i < nova.dados.length; i += 4) {
    if (nova.dados[i + 3] < 128) {
      nova.dados.set([0, 0, 0, 0], i)
      continue
    }
    const p = [nova.dados[i], nova.dados[i + 1], nova.dados[i + 2]]
    const cor = paleta.reduce((m, c) => (distancia(p, c) < distancia(p, m) ? c : m))
    nova.dados.set([...cor, 255], i)
  }
  return nova
}

// ---------- 5. A limpeza: os pixels soltos e o contorno ----------

// Tira o pixel solto (sem nenhum vizinho, nem na diagonal) e fecha o contorno escuro: se a maioria da beirada do
// desenho é da cor mais escura, a beirada que ficou de outra cor entre dois pixels de contorno vira contorno
export function limpar(img) {
  const nova = { ...img, dados: Buffer.from(img.dados) }
  const { largura, altura } = img
  const dentro = (x, y) => x >= 0 && y >= 0 && x < largura && y < altura
  const op = (im, x, y) => dentro(x, y) && opaco(pixel(im, x, y))
  let soltos = 0
  for (let y = 0; y < altura; y++)
    for (let x = 0; x < largura; x++) {
      if (!op(img, x, y)) continue
      let vizinhos = 0
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && op(img, x + dx, y + dy)) vizinhos++
      if (!vizinhos) {
        nova.dados.set([0, 0, 0, 0], (y * largura + x) * 4)
        soltos++
      }
    }
  const beirada = []
  for (let y = 0; y < altura; y++)
    for (let x = 0; x < largura; x++)
      if (op(nova, x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !op(nova, x + dx, y + dy))) beirada.push([x, y])
  const brilho = (p) => p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11
  const cores = coresDe(nova)
  const escura = cores.length ? cores.reduce((m, c) => (brilho(c) < brilho(m) ? c : m)) : null
  let fechados = 0
  const ehContorno = (x, y) => op(nova, x, y) && distancia(pixel(nova, x, y), escura) < 1
  if (escura && brilho(escura) < 90 && beirada.filter(([x, y]) => ehContorno(x, y)).length >= beirada.length * 0.6) {
    for (const [x, y] of beirada) {
      if (ehContorno(x, y)) continue
      let ao = 0
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && ehContorno(x + dx, y + dy)) ao++
      if (ao >= 2) {
        nova.dados.set([...escura, 255], (y * largura + x) * 4)
        fechados++
      }
    }
  }
  return { img: nova, soltos, fechados }
}

// ---------- Tudo junto ----------

// A conversão inteira. Um desenho que já é pixel art de verdade (o grid do tamanho pedido, transparente e com poucas
// cores, como os do Pablo) sai idêntico.
export function converter(original, { tamanho = 32, maximoDeCores = 16, coresDoJogo = [], apoiarEmbaixo = false } = {}) {
  const { img: semFundo, fundo } = tirarFundo(original)
  let grade = tamanhoDaCelula(semFundo)
  // sem uma grade clara numa imagem grande (textura, ruído), o desenho inteiro cabe no grid pedido
  const caixa = caixaDoDesenho(semFundo)
  if (grade.celula < 2 && caixa && Math.max(original.largura, original.altura) > tamanho * 2) {
    const celula = Math.max(caixa.largura, caixa.altura) / tamanho
    grade = { celula, inicioX: caixa.x0 % celula, inicioY: caixa.y0 % celula, nota: 0 }
  }
  // (a imagem já do tamanho do grid é o grid: cada pixel uma célula)
  const noGrid = porNaGrade(semFundo, tamanho, original.largura === tamanho && original.altura === tamanho ? { celula: 1, inicioX: 0, inicioY: 0 } : grade, { apoiarEmbaixo })
  if (original.largura === tamanho && original.altura === tamanho) grade.celula = 1
  const jaEra = fundo === 'transparente' && grade.celula === 1 && original.largura === tamanho && original.altura === tamanho && coresDe(noGrid).length <= maximoDeCores
  if (jaEra) return { img: noGrid, relatorio: { fundo, celula: 1, cores: coresDe(noGrid).length, soltos: 0, fechados: 0, jaEraPixelArt: true } }
  const reduzida = reduzirPaleta(noGrid, { maximo: maximoDeCores, doJogo: coresDoJogo })
  const { img, soltos, fechados } = limpar(reduzida)
  return { img, relatorio: { fundo, celula: grade.celula, cores: coresDe(img).length, soltos, fechados, jaEraPixelArt: false } }
}

// ---------- As saídas ----------

// Ampliada "vezes" (cada pixel um quadrado), com o xadrez de transparência atrás
export function ampliar(img, vezes, { xadrez = false } = {}) {
  const saida = imagemVazia(img.largura * vezes, img.altura * vezes)
  for (let y = 0; y < saida.altura; y++)
    for (let x = 0; x < saida.largura; x++) {
      const p = pixel(img, Math.floor(x / vezes), Math.floor(y / vezes))
      const fundo = (Math.floor(x / 8) + Math.floor(y / 8)) % 2 ? [204, 204, 204, 255] : [238, 238, 238, 255]
      saida.dados.set(opaco(p) ? p : xadrez ? fundo : [0, 0, 0, 0], (y * saida.largura + x) * 4)
    }
  return saida
}

// O lado a lado: o original (reduzido pela média, da altura do resultado) e o resultado ampliado, num fundo neutro
export function ladoALado(original, resultado, vezes = 8) {
  const altura = resultado.altura * vezes
  const escala = altura / original.altura
  const larguraDoOriginal = Math.max(1, Math.round(original.largura * escala))
  const margem = 16
  const saida = imagemVazia(larguraDoOriginal + resultado.largura * vezes + margem * 3, altura + margem * 2)
  for (let i = 0; i < saida.dados.length; i += 4) saida.dados.set([46, 52, 70, 255], i)
  const colar = (img, ox) => {
    for (let y = 0; y < img.altura; y++)
      for (let x = 0; x < img.largura; x++) {
        const p = pixel(img, x, y)
        const fundo = (Math.floor(x / 8) + Math.floor(y / 8)) % 2 ? [204, 204, 204] : [238, 238, 238]
        const a = p[3] / 255
        saida.dados.set([...[0, 1, 2].map((c) => Math.round(p[c] * a + fundo[c] * (1 - a))), 255], ((margem + y) * saida.largura + ox + x) * 4)
      }
  }
  // o original reduzido pela média de cada pedaço
  const reduzido = imagemVazia(larguraDoOriginal, altura)
  for (let y = 0; y < altura; y++)
    for (let x = 0; x < larguraDoOriginal; x++) {
      const [x0, x1] = [Math.floor(x / escala), Math.max(Math.floor(x / escala) + 1, Math.floor((x + 1) / escala))]
      const [y0, y1] = [Math.floor(y / escala), Math.max(Math.floor(y / escala) + 1, Math.floor((y + 1) / escala))]
      const soma = [0, 0, 0, 0]
      let n = 0
      for (let yy = y0; yy < Math.min(y1, original.altura); yy++)
        for (let xx = x0; xx < Math.min(x1, original.largura); xx++) {
          const p = pixel(original, xx, yy)
          for (let c = 0; c < 4; c++) soma[c] += p[c]
          n++
        }
      reduzido.dados.set(soma.map((s) => Math.round(s / Math.max(1, n))), (y * larguraDoOriginal + x) * 4)
    }
  colar(reduzido, margem)
  colar(ampliar(resultado, vezes), margem * 2 + larguraDoOriginal)
  return saida
}

// O projeto do Ateliê (o mesmo formato dos desenhos do Pablo: uma camada, um quadro, a paleta com as cores usadas)
export function projetoDoAtelie(img, nome) {
  const hex = (c) => c.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()
  const paleta = coresDe(img).map((c, i) => ({ id: `cor-${i + 1}`, name: `Cor #${hex(c)}`, rgba: [...c, 255] }))
  return {
    schemaVersion: '1.3',
    encoding: 'rgba8-base64-v2',
    document: {
      schemaVersion: '1.3',
      id: `doc-${nome.replace(/[^a-z0-9]/gi, '').slice(0, 20).toLowerCase() || 'convertido'}`,
      name: nome,
      width: img.largura,
      height: img.altura,
      format: 'rgba8',
      colorSpace: 'srgb',
      alphaMode: 'binary',
      revision: 0,
      palette: { id: 'paleta-convertida', locked: false, colors: paleta },
      layers: [{ id: 'layer-0', name: 'Camada 1', visible: true, locked: false }],
      frames: [{ id: 'frame-0', durationMs: 150, cels: { 'layer-0': Buffer.from(img.dados).toString('base64') } }],
      anchor: { x: Math.floor(img.largura / 2), y: img.altura },
      history: { past: [], future: [] },
      appliedBatches: [],
    },
  }
}

// Lê um projeto do Ateliê de volta (para ajustar e converter de novo): a 1ª camada do 1º quadro
export function imagemDoAtelie(projeto) {
  const { width, height, frames, layers } = projeto.document
  const dados = Buffer.from(frames[0].cels[layers[0].id], 'base64')
  return { largura: width, altura: height, dados }
}
