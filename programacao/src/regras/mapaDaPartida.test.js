import { describe, expect, it } from 'vitest'
import { combateDeTeste, mundo } from '../dados/balanceamento.js'
import { mapaDoBioma } from './mapaDaPartida.js'
import { caminhoNaGrade, criarGrade, pontoLivreMaisProximo } from './movimento.js'
import { regiaoEm } from './mundo.js'
import { MAR, MONTANHA, bloqueia } from './terreno.js'
import { criarRecorte } from './recorteDoBioma.js'

const floresta = mapaDoBioma('floresta')
const { personagem } = combateDeTeste

describe('a Floresta recortada do mapa do mundo (Parte 23, provisória)', () => {
  const regiao = (id) => floresta.regioes.find((uma) => uma.id === id)
  const neutras = floresta.regioes.filter((uma) => uma.dificuldade === 'neutra')
  const t = floresta.terreno
  const idx = (c, l) => l * t.colunas + c
  const casa = (ponto) => [Math.floor(ponto.x / t.celula), Math.floor(ponto.y / t.celula)]
  // as casas andáveis, a partir do início do bioma (a distância em casas)
  const distancia = new Int32Array(t.tipos.length).fill(-1)
  const [c0, l0] = casa(floresta.inicio)
  distancia[idx(c0, l0)] = 0
  const fila = [[c0, l0]]
  while (fila.length > 0) {
    const [c, l] = fila.shift()
    for (const [dc, dl] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = c + dc
      const nl = l + dl
      if (nc < 0 || nl < 0 || nc >= t.colunas || nl >= t.linhas || bloqueia(t.tipos[idx(nc, nl)]) || distancia[idx(nc, nl)] >= 0) continue
      distancia[idx(nc, nl)] = distancia[idx(c, l)] + 1
      fila.push([nc, nl])
    }
  }

  it('as regiões são manchas irregulares, com as zonas neutras da Caravana, e os Campos (o resto do leque) por último', () => {
    for (const id of ['zonaSegura', 'facil', 'media', 'dificil', 'dominioDoBoss', 'campos']) expect(regiao(id), id).toBeDefined()
    expect(floresta.regioes.at(-1).id).toBe('campos')
    expect(regiao('dominioDoBoss').dominioDeBoss).toBe(true)
    expect(neutras.length).toBeGreaterThanOrEqual(4)
    expect(regiao('facil').poligonos.length).toBeGreaterThanOrEqual(2)
    for (const uma of floresta.regioes) {
      // forma natural: polígonos de muitos pontos, nunca um retângulo
      for (const poligono of uma.poligonos) expect(poligono.length, uma.id).toBeGreaterThanOrEqual(10)
      expect(regiaoEm(floresta.regioes, uma.inicio), uma.id).toBe(uma)
    }
  })

  it('fora do contorno é mar, e ninguém anda nele', () => {
    expect(t.tipos[idx(0, 0)]).toBe(MAR)
    expect(t.tipos[idx(t.colunas - 1, t.linhas - 1)]).toBe(MAR)
    expect(floresta.obstaculos.some((o) => o.tipo === 'mar')).toBe(true)
    expect(floresta.obstaculos.some((o) => o.tipo === 'agua')).toBe(true)
  })

  it('a cadeia de montanhas é a parede de cima e da direita, e o grupo começa colado nela', () => {
    expect(floresta.obstaculos.some((o) => o.tipo === 'montanha')).toBe(true)
    expect(bloqueia(MONTANHA)).toBe(true)
    // o canto de cima à direita do mundo é montanha; o de baixo à esquerda, mar
    expect(t.tipos[idx(t.colunas - 1, 0)]).toBe(MONTANHA)
    expect(t.tipos[idx(0, t.linhas - 1)]).toBe(MAR)
    // da zona segura do começo até a montanha mais perto: menos de 1.500 px
    const [ci, li] = casa(floresta.inicio)
    let perto = Infinity
    for (let l = 0; l < t.linhas; l++) for (let c = 0; c < t.colunas; c++) if (t.tipos[idx(c, l)] === MONTANHA) perto = Math.min(perto, Math.hypot(c - ci, l - li) * t.celula)
    expect(perto).toBeLessThan(1500)
  })

  it('a progressão vai em diagonal, para baixo e para a esquerda: as fáceis perto do começo, o chefe longe, junto ao mar', () => {
    const { inicio, lugarDoChefe } = floresta
    expect(lugarDoChefe.x).toBeLessThan(inicio.x)
    expect(lugarDoChefe.y).toBeGreaterThan(inicio.y)
    const longe = (id) => Math.hypot(regiao(id).inicio.x - inicio.x, regiao(id).inicio.y - inicio.y)
    expect(longe('facil')).toBeLessThan(longe('media'))
    expect(longe('media')).toBeLessThan(longe('dominioDoBoss'))
  })

  it('as ilhotas no mar ficam fora do alcance', () => {
    expect(floresta.ilhas.length).toBeGreaterThanOrEqual(5)
    for (const ilha of floresta.ilhas) expect(distancia[idx(...casa(ilha))], `${ilha.x},${ilha.y}`).toBe(-1)
  })

  it('mundo aberto: todas as regiões e todas as zonas se alcançam a pé, pelas pontes dos rios', () => {
    expect(floresta.pontes.length).toBeGreaterThanOrEqual(6)
    for (const uma of floresta.regioes) expect(distancia[idx(...casa(uma.inicio))], uma.id).toBeGreaterThan(-1)
    expect(distancia[idx(...casa(floresta.lugarDoChefe))]).toBeGreaterThan(-1)
  })

  it('da entrada ao chefe, perto de 2 a 3 minutos na velocidade do começo', () => {
    const ate = distancia[idx(...casa(floresta.lugarDoChefe))] * t.celula
    // pela grade, sem contornar árvores e pedras: a 220 px/s, entre 1,6 e 3 minutos (andando de verdade, mais perto de 3)
    expect(ate / 220).toBeGreaterThan(95)
    expect(ate / 220).toBeLessThan(180)
  })

  it('as fáceis ficam mais perto da entrada que as médias, e as médias mais perto que as difíceis e o chefe', () => {
    const longe = (id) => Math.min(...regiao(id).poligonos.map((p) => Math.min(...p.map(([x, y]) => Math.hypot(x - floresta.inicio.x, y - floresta.inicio.y)))))
    expect(longe('facil')).toBeLessThan(longe('media'))
    expect(longe('media')).toBeLessThan(longe('dificil'))
    expect(longe('dificil')).toBeLessThan(Math.hypot(floresta.lugarDoChefe.x - floresta.inicio.x, floresta.lugarDoChefe.y - floresta.inicio.y))
  })

  it('a borda da taxa (RF48) continua a distância em linha reta do início até o ponto andável mais longe', () => {
    expect(floresta.inicio).toEqual(floresta.regioes[0].inicio)
    expect(floresta.distanciaAteABorda).toBeGreaterThan(20000)
    expect(floresta.distanciaAteABorda).toBeLessThan(32000)
  })

  it('o início de cada zona e o lugar do chefe ficam livres (ninguém nasce em árvore, pedra, mata ou água)', () => {
    const regras = { area: floresta.area, paredes: floresta.obstaculos, raio: personagem.tamanho / 2, folga: 60 }
    for (const ponto of [...floresta.regioes.map((uma) => uma.inicio), floresta.lugarDoChefe]) {
      expect(pontoLivreMaisProximo(ponto, regras)).toEqual(ponto)
      expect(regiaoEm(floresta.regioes, ponto)).not.toBeNull()
    }
  })

  it('dá para andar do ponto inicial até a zona seguinte (a grade local do caminho acha a passagem)', () => {
    const a = floresta.inicio
    const b = regiao('neutraDaEntrada').inicio
    const grade = criarGrade(
      { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, largura: Math.abs(a.x - b.x) + 2400, altura: Math.abs(a.y - b.y) + 2400 },
      floresta.obstaculos,
      { celula: combateDeTeste.caminho.celula * 2, folga: personagem.tamanho / 2 + 2 },
    )
    expect(caminhoNaGrade(grade, a, b).length).toBeGreaterThan(0)
  })

  it('o chefe fica longe da entrada do domínio dele', () => {
    const entrada = regiao('dominioDoBoss').inicio
    expect(Math.hypot(floresta.lugarDoChefe.x - entrada.x, floresta.lugarDoChefe.y - entrada.y)).toBeGreaterThan(mundo.boss.raioDeDeteccao)
  })

  it('as paredes viram poucos retângulos, e há árvores e pedras numa quantidade que dá para desenhar', () => {
    expect(floresta.obstaculos.filter((o) => ['mata', 'agua', 'mar'].includes(o.tipo)).length).toBeLessThan(1500)
    const soltos = floresta.obstaculos.filter((o) => o.tipo === 'arvore' || o.tipo === 'pedra')
    expect(soltos.length).toBeGreaterThan(300)
    expect(soltos.length).toBeLessThan(2500)
    // nenhuma árvore ou pedra no rio, no mar ou na mata
    for (const o of soltos) expect(bloqueia(t.tipos[idx(...casa(o))])).toBe(false)
    expect(floresta.beiraDaMata.length).toBeGreaterThan(100)
  })
})

describe('a arena de teste continua igual (só no npm run dev)', () => {
  const arena = mapaDoBioma('arena')
  it('sem câmera, com as pedras, o boneco e a borda da taxa de 1400 px', () => {
    expect(arena.comCamera).toBe(false)
    expect(arena.obstaculos).toHaveLength(6)
    expect(arena.boneco).toBeDefined()
    expect(arena.distanciaAteABorda).toBe(1400)
  })

  it('os biomas fora do beta caem na Floresta', () => {
    expect(mapaDoBioma('deserto')).toBe(floresta)
  })
})

describe('o recorte do bioma no mapa do mundo (Parte 23)', () => {
  it('amplia o desenho do mapa e espelha para os outros biomas', () => {
    const r = criarRecorte({ origem: [10, 20], largura: 100, altura: 50, escala: 10, escalaDasManchas: 4 })
    expect(r.tamanho).toEqual({ largura: 1000, altura: 500 })
    expect(r.ponto([10, 20])).toEqual([0, 0])
    expect(r.em({ x: 60, y: 45 })).toEqual({ x: 500, y: 250 })
    expect(r.medida(5)).toBe(20)
    const espelho = criarRecorte({ origem: [10, 20], largura: 100, altura: 50, escala: 10, espelharX: true })
    expect(espelho.ponto([10, 20])).toEqual([1000, 0])
    expect(espelho.ponto([110, 70])).toEqual([0, 500])
    expect(espelho.espelhado).toBe(true)
  })
})
