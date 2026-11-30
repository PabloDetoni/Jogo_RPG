// Busca rápida dos obstáculos perto de um ponto ou de um caminho (Fase 3). Num mapa grande há centenas de pedras e
// árvores; olhar todas a cada quadro, para cada corpo, pesaria. O mapa é dividido em baldes quadrados, e cada
// obstáculo fica guardado em todos os baldes que ele toca. Retângulos com x e y no centro.

// A chave de um balde (um número, sem montar texto a cada busca: Parte 35)
const chaveDoBalde = (c, l) => (c + 32768) * 65536 + (l + 32768)

export function criarIndice(retangulos, balde = 400) {
  const mapa = new Map()
  for (const retangulo of retangulos) {
    const { c0, c1, l0, l1 } = faixaDeBaldes(retangulo, balde)
    for (let l = l0; l <= l1; l++) {
      for (let c = c0; c <= c1; c++) {
        const chave = chaveDoBalde(c, l)
        if (!mapa.has(chave)) mapa.set(chave, [])
        mapa.get(chave).push(retangulo)
      }
    }
  }
  return { balde, mapa, total: retangulos.length, busca: 0, vistos: new WeakMap() }
}

function faixaDeBaldes(caixa, balde) {
  return {
    c0: Math.floor((caixa.x - caixa.largura / 2) / balde),
    c1: Math.floor((caixa.x + caixa.largura / 2) / balde),
    l0: Math.floor((caixa.y - caixa.altura / 2) / balde),
    l1: Math.floor((caixa.y + caixa.altura / 2) / balde),
  }
}

// Os obstáculos que tocam a caixa (cada um uma vez só). Parte 35 (desempenho): chamada para cada corpo a cada quadro;
// em vez de um Set novo, cada busca tem um número e o obstáculo já achado nesta busca guarda esse número
export function retangulosNaCaixa(indice, caixa) {
  const c0 = Math.floor((caixa.x - caixa.largura / 2) / indice.balde)
  const c1 = Math.floor((caixa.x + caixa.largura / 2) / indice.balde)
  const l0 = Math.floor((caixa.y - caixa.altura / 2) / indice.balde)
  const l1 = Math.floor((caixa.y + caixa.altura / 2) / indice.balde)
  const umSo = c0 === c1 && l0 === l1
  const busca = umSo ? 0 : ++indice.busca
  const achados = []
  for (let l = l0; l <= l1; l++) {
    for (let c = c0; c <= c1; c++) {
      const lista = indice.mapa.get(chaveDoBalde(c, l))
      if (!lista) continue
      for (let i = 0; i < lista.length; i++) {
        const retangulo = lista[i]
        if (Math.abs(retangulo.x - caixa.x) * 2 > retangulo.largura + caixa.largura || Math.abs(retangulo.y - caixa.y) * 2 > retangulo.altura + caixa.altura) continue
        if (!umSo) {
          if (indice.vistos.get(retangulo) === busca) continue
          indice.vistos.set(retangulo, busca)
        }
        achados.push(retangulo)
      }
    }
  }
  return achados
}

// Os obstáculos a até "raio" de um ponto (na verdade, dentro do quadrado em volta dele)
export function retangulosPerto(indice, ponto, raio) {
  return retangulosNaCaixa(indice, { x: ponto.x, y: ponto.y, largura: raio * 2, altura: raio * 2 })
}

// Os obstáculos que podem cortar o caminho reto de a até b (a faixa em volta do caminho, com folga). Parte 35: só os
// baldes por onde a faixa passa (o centro do balde a até meia diagonal + folga da reta), e não a caixa inteira entre
// os dois pontos: para um caminho longo e torto, a caixa tinha dezenas de baldes à toa. Qualquer obstáculo que toca a
// faixa está num desses baldes, então a conferência da linha livre dá o mesmo resultado.
export function retangulosEntre(indice, a, b, folga = 0) {
  const caixa = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, largura: Math.abs(a.x - b.x) + folga * 2, altura: Math.abs(a.y - b.y) + folga * 2 }
  const { balde } = indice
  const c0 = Math.floor((caixa.x - caixa.largura / 2) / balde)
  const c1 = Math.floor((caixa.x + caixa.largura / 2) / balde)
  const l0 = Math.floor((caixa.y - caixa.altura / 2) / balde)
  const l1 = Math.floor((caixa.y + caixa.altura / 2) / balde)
  if ((c1 - c0 + 1) * (l1 - l0 + 1) <= 4) return retangulosNaCaixa(indice, caixa)
  const dx = b.x - a.x
  const dy = b.y - a.y
  const comprimento2 = dx * dx + dy * dy || 1
  const perto = balde * Math.SQRT1_2 + folga
  const perto2 = perto * perto
  const busca = ++indice.busca
  const achados = []
  for (let l = l0; l <= l1; l++) {
    for (let c = c0; c <= c1; c++) {
      const lista = indice.mapa.get((c + 32768) * 65536 + (l + 32768))
      if (!lista) continue
      // a distância do centro do balde até a reta (o segmento de a até b)
      const cx = (c + 0.5) * balde
      const cy = (l + 0.5) * balde
      const t = Math.max(0, Math.min(1, ((cx - a.x) * dx + (cy - a.y) * dy) / comprimento2))
      const ex = a.x + t * dx - cx
      const ey = a.y + t * dy - cy
      if (ex * ex + ey * ey > perto2) continue
      for (let i = 0; i < lista.length; i++) {
        const retangulo = lista[i]
        if (Math.abs(retangulo.x - caixa.x) * 2 > retangulo.largura + caixa.largura || Math.abs(retangulo.y - caixa.y) * 2 > retangulo.altura + caixa.altura) continue
        if (indice.vistos.get(retangulo) === busca) continue
        indice.vistos.set(retangulo, busca)
        achados.push(retangulo)
      }
    }
  }
  return achados
}
