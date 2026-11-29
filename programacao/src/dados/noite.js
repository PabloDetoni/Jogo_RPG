// Dia e noite pelo tema (Parte 20): tema claro = dia, escuro = noite. As luzes acesas à noite nas peças do Pablo (as
// janelas do castelo, da Guilda, do Mercado e da Forja; no Mapa, o castelo, a fazenda e a mina), em pixels das imagens
// originais (dados/posicoes.js, reino.imagem e mapa.imagem). Só desenho: as peças não mudam, só escurecem.
export const luzesDoReino = [
  { x: 905, y: 170, raio: 26 },
  { x: 992, y: 145, raio: 30 },
  { x: 1075, y: 175, raio: 26 },
  { x: 992, y: 235, raio: 34 },
  { x: 780, y: 410, raio: 28 },
  { x: 880, y: 405, raio: 28 },
  { x: 450, y: 560, raio: 34 },
  { x: 610, y: 545, raio: 34 },
  { x: 1190, y: 600, raio: 40 },
  { x: 300, y: 360, raio: 24 },
]
export const luzesDoMapa = [
  { x: 970, y: 470, raio: 26 },
  { x: 945, y: 495, raio: 18 },
  { x: 1000, y: 500, raio: 18 },
  { x: 790, y: 505, raio: 16 },
  { x: 1120, y: 500, raio: 16 },
]
// A noite na partida (a cena da Floresta): o véu por cima de tudo e a luz em volta do Líder (a lanterna)
export const noiteNaPartida = { cor: 0x0b1440, alfa: 0.42, lanterna: { raio: 260, alfa: 0.5 }, msParaTrocar: 600 }
