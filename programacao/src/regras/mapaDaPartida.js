import * as arenaDeTeste from '../dados/arenaDeTeste.js'
import { combateDeTeste, mundo } from '../dados/balanceamento.js'
import { floresta } from '../dados/mundo/floresta.js'
import { murosDoForte, raioExterno, torresDoForte, troncosDaPalicada } from './acampamento.js'
import { distanciaAteABorda, gerarObstaculos } from './mundo.js'
import { andavelNoTerreno, beiraDaMata, caixaDoPoligono, caixaDosPoligonos, criarTerreno, distanciaAoRio, ovoFrito, paredesDoTerreno, pontesDoRio, pontoNoPoligono } from './terreno.js'
import { criarSorteio } from './mundo.js'

// O mapa pronto para a partida (Fase 3): a Floresta, ou a arena de teste da Fase 1 (só no npm run dev).
// Junta o layout (dados/mundo/) com o que sai das regras: a mata fechada em volta, as árvores e pedras, o ponto
// inicial do bioma e a borda da taxa (RF48). A cena da partida só desenha e move o que vem daqui.
//
// Campos: id, nome, tamanho, area (onde dá para andar: { x, y, largura, altura } com o centro), comCamera,
// obstaculos ({ x, y, largura, altura, tipo: 'mata' | 'arvore' | 'pedra' | 'palicada' | 'muro' | 'fogueira' }), acampamentos (o forte com as torres), regioes (na Floresta, polígonos com a
// caixa), terreno e beiraDaMata (regras/terreno.js), areas, inicio (ponto inicial
// do bioma, de onde a taxa conta) e distanciaAteABorda. A arena tem também boneco, manchas, inimigosIniciais e
// pontosDeSurgimento.

// As matas espalhadas (Parte 23): numa grade com desvio, uma mancha de mata fechada (ovo frito) onde a sorte deixar, só
// nos Campos (dentro do contorno e longe das manchas das regiões, dos rios, das pontes e dos inícios). Pura e com semente.
export function matasEspalhadas(bioma, regioes, rios, pontes, config) {
  if (!config || !bioma.borda) return []
  const sortear = criarSorteio(bioma.semente + 23)
  const manchas = regioes.flatMap((regiao) => regiao.manchas ?? []).filter((mancha) => mancha.centro)
  const inicios = regioes.map((regiao) => regiao.inicio)
  const lista = []
  const { largura, altura } = bioma.tamanho
  const passo = config.espacamento
  for (let y = passo / 2; y < altura; y += passo) {
    for (let x = passo / 2; x < largura; x += passo) {
      const ponto = { x: x + (sortear() - 0.5) * passo * 0.6, y: y + (sortear() - 0.5) * passo * 0.6 }
      const raio = config.raio[0] + sortear() * (config.raio[1] - config.raio[0])
      const sorte = sortear()
      if (sorte > config.chance || !pontoNoPoligono(bioma.borda, ponto)) continue
      if (manchas.some((m) => Math.hypot(m.centro.x - ponto.x, m.centro.y - ponto.y) < m.raio * 1.25 + raio + config.longeDasManchas)) continue
      if (rios.some((rio) => distanciaAoRio(rio, ponto) < raio + config.longeDosRios)) continue
      if (pontes.some((ponte) => Math.hypot(ponte.x - ponto.x, ponte.y - ponto.y) < raio + config.longeDasPontes)) continue
      if (inicios.some((inicio) => Math.hypot(inicio.x - ponto.x, inicio.y - ponto.y) < raio + config.longeDosInicios)) continue
      lista.push(ovoFrito(Math.round(ponto.x), Math.round(ponto.y), Math.round(raio * (0.8 + sortear() * 0.5)), Math.round(raio * (0.7 + sortear() * 0.4)), Math.floor(sortear() * 1e6)))
    }
  }
  return lista
}

function montarFloresta() {
  const config = mundo.obstaculos
  // Floresta grande (Parte 5): cada zona é um polígono; a caixa em volta dele deixa as contas rápidas. Floresta em leque
  // (Parte 19): a zona pode ter várias manchas ("poligonos"), e os Campos são o leque inteiro (a borda)
  const regioes = floresta.regioes.map((regiao) => {
    const poligonos = regiao.campos ? [floresta.borda] : regiao.manchas ? regiao.manchas.map((mancha) => mancha.poligono) : [regiao.poligono]
    return { ...regiao, poligonos, poligono: poligonos[0], ...(poligonos.length > 1 ? caixaDosPoligonos(poligonos) : caixaDoPoligono(poligonos[0])) }
  })
  // Os rios e as pontes (Parte 19): a ponte é um retângulo atravessado no rio, onde dá para passar
  const rios = floresta.rios ?? []
  const pontes = rios.flatMap((rio) => pontesDoRio(rio, mundo.rio.ponte))
  const livres = [
    ...regioes.map((regiao) => ({ ...regiao.inicio, raio: config.raioLivreDoInicio })),
    { ...floresta.lugarDoChefe, raio: config.raioLivreDoBoss },
    // os acampamentos goblin (Parte 6b): nada de árvore ou pedra dentro nem encostado na paliçada
    ...(floresta.acampamentos ?? []).map((acampamento) => ({ ...acampamento.centro, raio: raioExterno(acampamento) + mundo.acampamento.longeDosOutros })),
  ]
  // A grade do terreno: a mata fechada vira retângulos (as paredes) e a beira dela dá os pontos das copas
  // As matas espalhadas nos Campos (Parte 23): a Floresta fica densa, com clareiras e caminhos
  const matas = [...(floresta.matas ?? []), ...matasEspalhadas(floresta, regioes, rios, pontes, mundo.matasEspalhadas)]
  const terreno = criarTerreno(regioes, floresta.tamanho, floresta.celulaDoTerreno, { borda: floresta.borda, montanhas: floresta.montanhas, ilhas: floresta.ilhas ?? [], matas, rios, pontes })
  // As paredes (a mata fechada e, no leque, o rio e o mar)
  const mata = paredesDoTerreno(terreno)
  // As árvores e pedras soltas só onde dá para andar em volta (nunca no rio, no mar nem na mata: Parte 19)
  const folga = config.margem
  const pisavel = (o) =>
    [
      [o.x, o.y],
      [o.x - o.largura / 2 - folga, o.y - o.altura / 2 - folga],
      [o.x + o.largura / 2 + folga, o.y - o.altura / 2 - folga],
      [o.x - o.largura / 2 - folga, o.y + o.altura / 2 + folga],
      [o.x + o.largura / 2 + folga, o.y + o.altura / 2 + folga],
    ].every(([x, y]) => andavelNoTerreno(terreno, { x, y }))
  const perto = (a, b, distancia) => Math.hypot(a.x - b.x, a.y - b.y) < distancia
  // As pedras gigantes (Parte 19): bloqueiam e separam as regiões; perto delas não nasce outra árvore ou pedra
  // (nunca no rio, na beira dele nem perto das pontes: todo o círculo em volta, com folga, tem de ser chão)
  const chaoEmVolta = (o, raio) =>
    Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2).every((angulo) => andavelNoTerreno(terreno, { x: o.x + Math.cos(angulo) * raio, y: o.y + Math.sin(angulo) * raio }))
  const gigantes = (floresta.pedrasGigantes ?? [])
    .map(([x, y]) => ({ x, y, ...mundo.pedraGigante, tipo: 'pedra', gigante: true }))
    .filter((g) => pisavel(g) && chaoEmVolta(g, Math.max(g.largura, g.altura) + folga * 2))
    .filter((g) => !pontes.some((ponte) => perto(g, ponte, Math.max(ponte.largura, ponte.altura) + Math.max(g.largura, g.altura))))
  const soltos = gerarObstaculos(regioes, livres, config, floresta.semente)
    .filter(pisavel)
    .filter((o) => !gigantes.some((g) => perto(o, g, (Math.max(g.largura, g.altura) + Math.max(o.largura, o.altura)) / 2 + config.passagemMinima)))
    .filter((o) => !pontes.some((ponte) => perto(o, ponte, Math.max(ponte.largura, ponte.altura))))
  // Acampamentos goblin (Parte 6b): a paliçada vira troncos (paredes) e a fogueira do meio também bloqueia. O forte
  // (Parte 6c) tem muros retos com portões e as torres dos arqueiros nos cantos (as torres são só desenho: o arqueiro
  // fica em cima, parado)
  const acampamentos = (floresta.acampamentos ?? []).map((acampamento) =>
    acampamento.forma === 'retangulo' ? { ...acampamento, torres: torresDoForte(acampamento, mundo.forte.recuoDaTorre) } : acampamento,
  )
  const medidas = mundo.acampamento
  const doAcampamento = acampamentos.flatMap((acampamento) => [
    ...(acampamento.forma === 'retangulo' ? murosDoForte(acampamento, mundo.forte) : troncosDaPalicada(acampamento, medidas)),
    { x: acampamento.centro.x, y: acampamento.centro.y, largura: medidas.fogueira, altura: medidas.fogueira, tipo: 'fogueira' },
  ])
  const { largura, altura } = floresta.tamanho
  const inicio = { ...regioes[0].inicio }
  return {
    ...floresta,
    regioes,
    terreno,
    beiraDaMata: beiraDaMata(terreno),
    comCamera: true,
    area: { x: largura / 2, y: altura / 2, largura, altura },
    obstaculos: [...mata, ...gigantes, ...soltos, ...doAcampamento],
    rios,
    pontes,
    acampamentos,
    inicio,
    distanciaAteABorda: distanciaAteABorda(inicio, regioes),
  }
}

function montarArena() {
  const { tamanhoDaArena, areaJogavel, pedras, manchas, inicio, boneco, inimigosIniciais, pontosDeSurgimento } = arenaDeTeste
  return {
    id: 'arena',
    nome: 'Arena de teste',
    soNoDev: true,
    comCamera: false,
    tamanho: tamanhoDaArena,
    area: areaJogavel,
    obstaculos: pedras.map((pedra) => ({ ...pedra, tipo: 'pedra' })),
    regioes: [],
    areas: [],
    manchas,
    inicio,
    boneco,
    inimigosIniciais,
    pontosDeSurgimento,
    distanciaAteABorda: combateDeTeste.distanciaAteABorda,
  }
}

const montados = new Map()

// No beta, só a Floresta existe; os outros biomas (fora do beta) caem nela
export function mapaDoBioma(id) {
  const chave = id === 'arena' ? 'arena' : 'floresta'
  if (!montados.has(chave)) montados.set(chave, chave === 'arena' ? montarArena() : montarFloresta())
  return montados.get(chave)
}
