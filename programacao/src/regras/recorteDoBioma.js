// O recorte de um bioma no mapa do mundo (Parte 23, 29/11/2026). Cada bioma é desenhado nas coordenadas da imagem do
// mapa de seleção (documentacao/Telas/MapaRPG.jpeg, 1466 × 825 px): o contorno, a cadeia de montanhas, os rios, as
// manchas das regiões e as ilhas ficam onde estão no mapa. O recorte amplia esse desenho para o tamanho do mundo do
// jogo e, para os outros biomas, pode espelhá-lo (o Pablo: a Tundra é a mesma ideia mais para cima; o Vulcânico e o
// Deserto, espelhados para o outro lado). Funções puras.
//
// recorte: { origem: [x, y] no mapa (o canto de cima à esquerda do recorte), largura e altura no mapa, escala (px do mundo
// por px do mapa), escalaDasManchas (o tamanho das manchas e das matas: menor que a das posições deixa o mundo mais
// aberto entre elas), espelharX, espelharY }

export function criarRecorte({ origem: [ox, oy], largura, altura, escala, escalaDasManchas = escala, espelharX = false, espelharY = false }) {
  const x = (mx) => Math.round((espelharX ? largura - (mx - ox) : mx - ox) * escala)
  const y = (my) => Math.round((espelharY ? altura - (my - oy) : my - oy) * escala)
  return {
    tamanho: { largura: Math.round(largura * escala), altura: Math.round(altura * escala) },
    // um ponto do mapa ([x, y]) no mundo ([x, y])
    ponto: ([mx, my]) => [x(mx), y(my)],
    // um ponto do mapa ({ x, y }) no mundo ({ x, y })
    em: ({ x: mx, y: my }) => ({ x: x(mx), y: y(my) }),
    // uma medida do mapa (raio de mancha) no mundo
    medida: (n) => Math.round(n * escalaDasManchas),
    // uma distância do mapa no mundo (na escala das posições)
    distancia: (n) => Math.round(n * escala),
    espelhado: espelharX !== espelharY,
  }
}

// Uma lista de pontos do mapa no mundo. Com o espelho num eixo só, a ordem dos pontos inverte o sentido do contorno
// (horário vira anti-horário); a ordem é devolvida igual, porque o teste de "dentro" não depende do sentido.
export function pontosNoMundo(recorte, pontos) {
  return pontos.map(recorte.ponto)
}
