// Terreno da Floresta grande (Parte 5 de 11/2026). Funções puras.
// As regiões e as zonas neutras são polígonos escritos à mão em dados (src/dados/mundo/floresta.js). Ao montar o mapa,
// eles viram uma grade de casas: cada casa é de uma zona (a primeira da lista que contém o centro dela) ou é mata
// fechada. A mata vira retângulos (as paredes de sempre: colisão, caminho e desenho não mudam de formato) e a beira da
// mata dá os pontos das copas desenhadas.
// Polígono: lista de pontos [[x, y], ...] (fechado: o último liga no primeiro). Retângulo de parede: x e y no centro.

// O ponto está dentro do polígono? (raio que cruza as arestas)
export function pontoNoPoligono(pontos, { x, y }) {
  let dentro = false
  for (let i = 0, j = pontos.length - 1; i < pontos.length; j = i++) {
    const [xi, yi] = pontos[i]
    const [xj, yj] = pontos[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro
  }
  return dentro
}

// A caixa em volta do polígono: { x0, x1, y0, y1 }
export function caixaDoPoligono(pontos) {
  const xs = pontos.map(([x]) => x)
  const ys = pontos.map(([, y]) => y)
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }
}

// Parte 19 (Floresta em leque): além da mata (0) e das zonas (1 a 253), a grade tem o rio e o mar (fora do leque).
// Os três bloqueiam; o desenho de cada um é outro (jogo/mapas.js).
export const AGUA = 254
export const MAR = 255
// Parte 23: a cadeia de montanhas (a parede de cima e da direita da Floresta, fora do contorno): bloqueia, desenhada com
// os picos (jogo/mapas.js). As zonas vão de 1 a 252.
export const MONTANHA = 253

// A distância do ponto até o segmento a–b
function distanciaAoSegmento([ax, ay], [bx, by], { x, y }) {
  const dx = bx - ax
  const dy = by - ay
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(x - ax - t * dx, y - ay - t * dy)
}

// Fora do contorno, o ponto é montanha ou mar? (Parte 23) É montanha se a aresta do contorno mais perto dele é uma das
// arestas da cadeia (do vértice "de" ao "ate") e ele está a menos de "faixa" px dela.
export function tipoForaDaBorda(borda, montanhas, ponto) {
  if (!montanhas) return MAR
  let menor = Infinity
  let indice = -1
  for (let i = 0; i < borda.length; i++) {
    const d = distanciaAoSegmento(borda[i], borda[(i + 1) % borda.length], ponto)
    if (d < menor) {
      menor = d
      indice = i
    }
  }
  return indice >= montanhas.de && indice < montanhas.ate && menor <= montanhas.faixa ? MONTANHA : MAR
}

// Uma mancha irregular, como um ovo frito (Parte 19): o contorno de uma elipse com o raio ondulado por três ondas
// sorteadas pela semente (a mesma semente, a mesma mancha). Devolve os pontos [[x, y], ...].
export function ovoFrito(cx, cy, rx, ry, semente = 1, pontos = 18) {
  let estado = (Math.abs(Math.floor(semente)) * 2654435761 + 12345) >>> 0
  const sortear = () => {
    estado = (Math.imul(estado, 1664525) + 1013904223) >>> 0
    return estado / 4294967296
  }
  const ondas = [2, 3, 5].map((k) => ({ k, amplitude: 0.05 + sortear() * 0.07, fase: sortear() * Math.PI * 2 }))
  return Array.from({ length: pontos }, (_, i) => {
    const angulo = (i / pontos) * Math.PI * 2
    const fator = 1 + ondas.reduce((soma, { k, amplitude, fase }) => soma + amplitude * Math.sin(k * angulo + fase), 0)
    return [Math.round(cx + Math.cos(angulo) * rx * fator), Math.round(cy + Math.sin(angulo) * ry * fator)]
  })
}

// Os polígonos de uma zona: a lista (várias manchas, Parte 19) ou o polígono único
export function poligonosDa(zona) {
  return zona.poligonos ?? (zona.poligono ? [zona.poligono] : [])
}

// A caixa em volta de vários polígonos
export function caixaDosPoligonos(poligonos) {
  const caixas = poligonos.map(caixaDoPoligono)
  return {
    x0: Math.min(...caixas.map((c) => c.x0)),
    x1: Math.max(...caixas.map((c) => c.x1)),
    y0: Math.min(...caixas.map((c) => c.y0)),
    y1: Math.max(...caixas.map((c) => c.y1)),
  }
}

// O ponto está em algum polígono da zona?
export function pontoNaZona(zona, ponto) {
  return poligonosDa(zona).some((pontos) => pontoNoPoligono(pontos, ponto))
}

// A zona (índice na lista) que contém o ponto, ou -1 (mata). zonas: [{ poligono | poligonos, x0, x1, y0, y1 }]
export function zonaQueContem(zonas, ponto) {
  for (let i = 0; i < zonas.length; i++) {
    const z = zonas[i]
    if (ponto.x < z.x0 || ponto.x > z.x1 || ponto.y < z.y0 || ponto.y > z.y1) continue
    if (pontoNaZona(z, ponto)) return i
  }
  return -1
}

// A distância do ponto até o meio do rio (a linha dos pontos)
export function distanciaAoRio(rio, { x, y }) {
  let menor = Infinity
  for (let i = 1; i < rio.pontos.length; i++) {
    const [ax, ay] = rio.pontos[i - 1]
    const [bx, by] = rio.pontos[i]
    const dx = bx - ax
    const dy = by - ay
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
    menor = Math.min(menor, Math.hypot(x - ax - t * dx, y - ay - t * dy))
  }
  return menor
}

// O ponto do rio na fração t (0 a 1) do comprimento dele, com a direção do trecho: { x, y, dx, dy }
export function pontoNoRio(rio, t) {
  const trechos = rio.pontos.slice(1).map((b, i) => {
    const a = rio.pontos[i]
    return { a, b, comprimento: Math.hypot(b[0] - a[0], b[1] - a[1]) }
  })
  let falta = Math.max(0, Math.min(1, t)) * trechos.reduce((soma, trecho) => soma + trecho.comprimento, 0)
  for (let i = 0; i < trechos.length; i++) {
    const { a, b, comprimento } = trechos[i]
    if (falta <= comprimento || i === trechos.length - 1) {
      const f = comprimento ? Math.min(1, falta / comprimento) : 0
      return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, dx: (b[0] - a[0]) / (comprimento || 1), dy: (b[1] - a[1]) / (comprimento || 1) }
    }
    falta -= comprimento
  }
  return { x: rio.pontos[0][0], y: rio.pontos[0][1], dx: 0, dy: 1 }
}

// As pontes de um rio: um retângulo atravessado no rio em cada fração de "pontes". Rio que desce (mais em pé) → ponte
// deitada (atravessa de lado); rio deitado → ponte em pé. medidas: { comprido, largo } em px.
export function pontesDoRio(rio, { comprido, largo, folgaDasPontas = 0 }) {
  return (rio.pontes ?? []).map((t) => {
    const { x, y, dx, dy } = pontoNoRio(rio, t)
    const deitada = Math.abs(dy) >= Math.abs(dx)
    // Parte 23: num rio torto, atravessar de lado (ou de cima para baixo) é mais longo que a largura dele: a ponte cresce
    const travessia = rio.largura ? Math.ceil(rio.largura / Math.max(Math.abs(dx), Math.abs(dy), 0.01)) + folgaDasPontas : 0
    const tamanho = Math.max(comprido, travessia)
    return { x: Math.round(x), y: Math.round(y), largura: deitada ? tamanho : largo, altura: deitada ? largo : tamanho, deitada }
  })
}

const dentroDoRetangulo = (r, { x, y }) => Math.abs(x - r.x) <= r.largura / 2 && Math.abs(y - r.y) <= r.altura / 2

// A grade do terreno: tipos[l * colunas + c] = 0 (mata), o índice da zona + 1, AGUA (rio) ou MAR (fora do leque).
// extras (Parte 19): { borda: o contorno do leque, matas: polígonos de mata fechada, rios: [{ pontos, largura }],
// pontes: retângulos onde o rio é atravessável }
export function criarTerreno(zonas, { largura, altura }, celula, { borda = null, montanhas = null, ilhas = [], matas = [], rios = [], pontes = [] } = {}) {
  const colunas = Math.ceil(largura / celula)
  const linhas = Math.ceil(altura / celula)
  const tipos = new Uint8Array(colunas * linhas)
  for (let l = 0; l < linhas; l++) {
    for (let c = 0; c < colunas; c++) {
      const ponto = { x: (c + 0.5) * celula, y: (l + 0.5) * celula }
      let tipo
      if (borda && !pontoNoPoligono(borda, ponto)) {
        tipo = tipoForaDaBorda(borda, montanhas, ponto)
        // as ilhotas no mar (Parte 23): mata fechada cercada de mar
        if (tipo === MAR && ilhas.some((ilha) => pontoNoPoligono(ilha.poligono, ponto))) tipo = 0
      }
      else {
        tipo = zonaQueContem(zonas, ponto) + 1
        if (matas.some((pontos) => pontoNoPoligono(pontos, ponto))) tipo = 0
        if (rios.some((rio) => distanciaAoRio(rio, ponto) < rio.largura / 2) && !pontes.some((ponte) => dentroDoRetangulo(ponte, ponto))) tipo = AGUA
      }
      tipos[l * colunas + c] = tipo
    }
  }
  return { colunas, linhas, celula, tipos }
}

// O tipo da casa do ponto (fora do mapa: 0, a mata)
export function tipoNoTerreno(terreno, { x, y }) {
  const c = Math.floor(x / terreno.celula)
  const l = Math.floor(y / terreno.celula)
  if (c < 0 || l < 0 || c >= terreno.colunas || l >= terreno.linhas) return 0
  return terreno.tipos[l * terreno.colunas + c]
}

// O tipo bloqueia? (mata, montanha, rio e mar)
export const bloqueia = (tipo) => tipo === 0 || tipo >= MONTANHA

// A casa do ponto é andável? (fora do mapa, não)
export function andavelNoTerreno(terreno, { x, y }) {
  const c = Math.floor(x / terreno.celula)
  const l = Math.floor(y / terreno.celula)
  if (c < 0 || l < 0 || c >= terreno.colunas || l >= terreno.linhas) return false
  return !bloqueia(terreno.tipos[l * terreno.colunas + c])
}

// A zona da casa do ponto (o objeto da lista "zonas", na mesma ordem de criarTerreno), ou null (mata ou fora do mapa).
// Na beira, a casa andável pode passar um pouco do polígono: a região do ponto continua a da casa onde ele pisa.
export function zonaNoTerreno(terreno, zonas, { x, y }) {
  const c = Math.floor(x / terreno.celula)
  const l = Math.floor(y / terreno.celula)
  if (c < 0 || l < 0 || c >= terreno.colunas || l >= terreno.linhas) return null
  const tipo = terreno.tipos[l * terreno.colunas + c]
  return bloqueia(tipo) ? null : (zonas[tipo - 1] ?? null)
}

// A mata em retângulos: junta as casas de mata em faixas por linha e depois junta as faixas iguais de linhas seguidas.
// Devolve retângulos com x e y no centro (o formato das paredes da cena).
// Parte 19: com o rio e o mar, cada retângulo diz o que é (tipo: 'mata', 'agua' ou 'mar')
export function paredesDoTerreno(terreno) {
  return [
    ...retangulosDoTipo(terreno, 0).map((r) => ({ ...r, tipo: 'mata' })),
    ...retangulosDoTipo(terreno, AGUA).map((r) => ({ ...r, tipo: 'agua' })),
    ...retangulosDoTipo(terreno, MAR).map((r) => ({ ...r, tipo: 'mar' })),
    ...retangulosDoTipo(terreno, MONTANHA).map((r) => ({ ...r, tipo: 'montanha' })),
  ]
}

// As casas de um tipo (0 = mata; o índice da zona + 1 = o chão dela) juntadas em retângulos, como as paredes. Serve
// também para o chão com imagem de grama seguir a forma da zona (jogo/mapas.js).
export function retangulosDoTipo({ colunas, linhas, celula, tipos }, tipo) {
  const abertas = new Map() // "c0,c1" → { c0, c1, l0 } da faixa que ainda pode crescer para baixo
  const paredes = []
  const fechar = ({ c0, c1, l0 }, l1) =>
    paredes.push({ x: ((c0 + c1 + 1) / 2) * celula, y: ((l0 + l1 + 1) / 2) * celula, largura: (c1 - c0 + 1) * celula, altura: (l1 - l0 + 1) * celula })
  for (let l = 0; l <= linhas; l++) {
    const faixas = new Set()
    if (l < linhas) {
      let c = 0
      while (c < colunas) {
        if (tipos[l * colunas + c] !== tipo) {
          c++
          continue
        }
        const c0 = c
        while (c < colunas && tipos[l * colunas + c] === tipo) c++
        faixas.add(`${c0},${c - 1}`)
      }
    }
    for (const [chave, aberta] of abertas) {
      if (faixas.has(chave)) {
        faixas.delete(chave)
        continue
      }
      fechar(aberta, l - 1)
      abertas.delete(chave)
    }
    for (const chave of faixas) {
      const [c0, c1] = chave.split(',').map(Number)
      abertas.set(chave, { c0, c1, l0: l })
    }
  }
  return paredes
}

// A beira da mata: o meio de cada lado de casa de mata encostado numa casa andável (onde vão as copas). Devolve
// [{ x, y }] em px, um pouco para dentro da mata.
export function beiraDaMata({ colunas, linhas, celula, tipos }, recuo = 0.2) {
  const pontos = []
  const mata = (c, l) => c < 0 || l < 0 || c >= colunas || l >= linhas || tipos[l * colunas + c] === 0
  for (let l = 0; l < linhas; l++) {
    for (let c = 0; c < colunas; c++) {
      if (!mata(c, l) || tipos[l * colunas + c] !== 0) continue
      const cx = (c + 0.5) * celula
      const cy = (l + 0.5) * celula
      if (!mata(c + 1, l)) pontos.push({ x: (c + 1 - recuo) * celula, y: cy })
      if (!mata(c - 1, l)) pontos.push({ x: (c + recuo) * celula, y: cy })
      if (!mata(c, l + 1)) pontos.push({ x: cx, y: (l + 1 - recuo) * celula })
      if (!mata(c, l - 1)) pontos.push({ x: cx, y: (l + recuo) * celula })
    }
  }
  return pontos
}
