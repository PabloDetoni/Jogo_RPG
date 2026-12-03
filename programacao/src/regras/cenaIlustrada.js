// Partes 60 a 63: as contas das telas ilustradas (componentes/cenario/CenaIlustrada.jsx), sem o navegador.

// A caixa (o menor retângulo) de um polígono em pixels da imagem
export function caixaDoPoligono(pontos) {
  const xs = pontos.map((p) => p[0])
  const ys = pontos.map((p) => p[1])
  const x = Math.min(...xs)
  const y = Math.min(...ys)
  return { x, y, largura: Math.max(...xs) - x, altura: Math.max(...ys) - y }
}

// O clip-path do botão: o polígono em % da caixa dele
export function recorteDoPoligono(pontos, caixa = caixaDoPoligono(pontos)) {
  const em = (v, ini, tam) => `${(((v - ini) / (tam || 1)) * 100).toFixed(2)}%`
  return `polygon(${pontos.map(([x, y]) => `${em(x, caixa.x, caixa.largura)} ${em(y, caixa.y, caixa.altura)}`).join(', ')})`
}

// O ponto está dentro do polígono? (a regra do raio: conta quantas vezes uma linha para a direita cruza a borda)
export function pontoNoPoligono([px, py], pontos) {
  let dentro = false
  for (let i = 0, j = pontos.length - 1; i < pontos.length; j = i++) {
    const [xi, yi] = pontos[i]
    const [xj, yj] = pontos[j]
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) dentro = !dentro
  }
  return dentro
}

// O centro de massa aproximado (a média dos vértices): onde o roteiro clica para abrir uma área
export function centroDoPoligono(pontos) {
  const caixa = caixaDoPoligono(pontos)
  const meio = [caixa.x + caixa.largura / 2, caixa.y + caixa.altura / 2]
  if (pontoNoPoligono(meio, pontos)) return meio
  const media = [pontos.reduce((s, p) => s + p[0], 0) / pontos.length, pontos.reduce((s, p) => s + p[1], 0) / pontos.length]
  return media
}
