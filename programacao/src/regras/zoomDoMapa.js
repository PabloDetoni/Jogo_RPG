// O ZOOM DO MAPA GRANDE (Parte 16, tecla Tab): escala e deslocamento da imagem do mapa dentro da janela. Regras puras.
// vista: { escala, x, y } (x e y: onde fica o canto de cima à esquerda do mapa, em px da janela, já com a escala).
// tamanho: { largura, altura } da janela (o mapa, na escala 1, ocupa a janela inteira).

export const limitesDoZoom = { minimo: 1, maximo: 6, passo: 1.25 }

// Não deixa o mapa sair da janela (com zoom 1, fica parado no lugar)
export function prenderVista({ escala, x, y }, tamanho) {
  const e = Math.min(limitesDoZoom.maximo, Math.max(limitesDoZoom.minimo, escala))
  const minX = tamanho.largura - tamanho.largura * e
  const minY = tamanho.altura - tamanho.altura * e
  return { escala: e, x: Math.min(0, Math.max(minX, x)), y: Math.min(0, Math.max(minY, y)) }
}

// Zoom em volta de um ponto da janela (o do mouse; nos botões, o meio): o que está embaixo dele continua embaixo dele
export function zoomNoPonto(vista, fator, ponto, tamanho) {
  const escala = Math.min(limitesDoZoom.maximo, Math.max(limitesDoZoom.minimo, vista.escala * fator))
  const real = escala / vista.escala
  return prenderVista({ escala, x: ponto.x - (ponto.x - vista.x) * real, y: ponto.y - (ponto.y - vista.y) * real }, tamanho)
}

// Arrastar: o mapa anda junto com o mouse (ou o dedo)
export function arrastarVista(vista, dx, dy, tamanho) {
  return prenderVista({ ...vista, x: vista.x + dx, y: vista.y + dy }, tamanho)
}

// Centraliza num ponto do mapa (em fração de 0 a 1), mantendo a escala: ao abrir, o "você está aqui" fica no meio
export function centralizar(vista, fracao, tamanho) {
  return prenderVista({ ...vista, x: tamanho.largura / 2 - fracao.x * tamanho.largura * vista.escala, y: tamanho.altura / 2 - fracao.y * tamanho.altura * vista.escala }, tamanho)
}
