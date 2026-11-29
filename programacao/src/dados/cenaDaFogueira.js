// A cena da Tela inicial (Parte 20): o acampamento à noite com os heróis do Pablo em volta da fogueira e o Reino ao
// longe. Tudo em pixels do canvas de 320 × 180 (componentes/cenario/CenaDaFogueira.jsx). Só desenho: trocar aqui não
// muda nenhuma regra.

// Um sorteio fixo, para as estrelas e os tufos ficarem sempre no mesmo lugar
function sorteado(semente, quantos, gerar) {
  let estado = semente
  const sortear = () => {
    estado = (Math.imul(estado, 1664525) + 1013904223) >>> 0
    return estado / 4294967296
  }
  return Array.from({ length: quantos }, () => gerar(sortear))
}

export const cenaDaFogueira = {
  quadrosPorSegundo: 10,
  horizonte: 112, // onde o céu acaba
  chao: 122, // onde o chão começa
  lua: { x: 262, y: 30, raio: 9 },
  sol: { x: 262, y: 30 },
  estrelas: sorteado(7, 70, (s) => [Math.floor(s() * 320), Math.floor(s() * 95), Math.floor(s() * 9)]),
  tufos: sorteado(11, 90, (s) => [Math.floor(s() * 320), 124 + Math.floor(s() * 54)]),
  nuvens: [
    { x: 20, y: 26, velocidade: 0.25 },
    { x: 150, y: 44, velocidade: 0.15 },
    { x: 250, y: 18, velocidade: 0.2 },
  ],
  formaDaNuvem: [[0, 2, 22, 4], [4, 0, 12, 3], [14, 1, 6, 2], [2, 5, 18, 2]],
  // os morros (de trás para a frente): pontos do contorno de cima
  morros: [
    [[0, 100], [40, 92], [90, 98], [150, 88], [205, 95], [240, 84], [280, 92], [320, 86]],
    [[0, 110], [60, 104], [120, 110], [190, 103], [250, 108], [320, 104]],
  ],
  // o Reino ao longe, em cima do morro: as torres e as muralhas (blocos) e as janelas
  reino: {
    blocos: [[226, 76, 30, 10], [229, 66, 5, 10], [238, 60, 6, 16], [248, 68, 5, 8], [237, 56, 8, 4], [240, 53, 2, 3], [222, 82, 38, 4]],
    janelas: [[231, 70], [240, 64], [241, 70], [250, 72], [230, 79], [235, 79], [245, 79], [252, 79]],
  },
  arvores: [
    { x: 14, y: 132, altura: 70, largura: 26, tom: 0, fase: 0 },
    { x: 40, y: 128, altura: 54, largura: 20, tom: 1, fase: 3 },
    { x: 62, y: 124, altura: 40, largura: 16, tom: 0, fase: 5 },
    { x: 300, y: 134, altura: 74, largura: 28, tom: 1, fase: 2 },
    { x: 276, y: 128, altura: 52, largura: 20, tom: 0, fase: 4 },
  ],
  fogueira: { x: 160, y: 166, raioDaLuz: 70, forcaDeDia: 0.45, faiscas: 10 },
  // os heróis em volta da fogueira (o pé de cada um), abertos para os lados: o meio fica livre para os botões
  herois: [
    { classe: 'guerreiro', x: 104, y: 170 },
    { classe: 'mago', x: 122, y: 154 },
    { classe: 'sacerdote', x: 198, y: 154 },
    { classe: 'tanque', x: 216, y: 170 },
    { classe: 'arqueiro', x: 184, y: 180 },
  ],
  // as cores do dia e da noite
  cores: {
    noite: {
      ceu: ['#0b1030', '#111a44', '#1a2658', '#24316a'],
      morros: ['#1b2a4a', '#152238'],
      reino: '#0e1628',
      janela: '#ffd770',
      chao: ['#163322', '#1f4430'],
      tronco: '#2b1d14',
      copa: ['#0f2a1c', '#143424'],
    },
    dia: {
      ceu: ['#5aa8ec', '#78bcf2', '#9bd0f6', '#c2e4fa'],
      morros: ['#6f9fd0', '#5a8fb8'],
      reino: '#4e6d92',
      janela: '#8fb0d6',
      chao: ['#4fae3c', '#3f9632'],
      tronco: '#6b4a2b',
      copa: ['#2f8a3e', '#3d9e46'],
    },
  },
}
