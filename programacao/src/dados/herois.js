// Os 5 heróis do Pablo na partida (Parte 18, 28/11/2026). Os desenhos dele (documentacao/arte-personagens, 32 × 32)
// entram como estão, sem mudar nenhum pixel: o jogo só recorta cada desenho em partes (o corpo, as duas mãozinhas e os
// dois pezinhos, que nos desenhos dele já flutuam soltos) e mexe as partes em código (regras/heroi.js), com a arma da
// classe na mão. Os arquivos ficam em src/assets/arte/herois (heroi-<classe>.png e heroi-arma-<arma>.png).

// Onde fica cada parte no desenho de 32 × 32 (igual nos 5): x, y do canto e largura, altura, em pixels da arte. O corpo
// são três recortes (a cabeça com o tronco, o meio entre as mãos e o pedacinho entre os pés, onde fica a barra da
// túnica do Sacerdote), para nenhum pixel ficar de fora.
export const pecasDoHeroi = {
  corpo: [
    { x: 0, y: 0, largura: 32, altura: 22 },
    { x: 11, y: 22, largura: 10, altura: 6 },
    { x: 15, y: 28, largura: 2, altura: 4 },
  ],
  maoEsquerda: { x: 6, y: 22, largura: 5, altura: 4 },
  maoDireita: { x: 21, y: 22, largura: 5, altura: 4 },
  peEsquerdo: { x: 9, y: 28, largura: 6, altura: 4 },
  peDireito: { x: 17, y: 28, largura: 6, altura: 4 },
}

// A arma de cada classe (as do Pablo): o arquivo, o ponto onde a mão segura (pixels da arte de 32 × 32) e o jeito de
// atacar: "balanco" (a espada varre em volta da mira), "estocada" (o cajado e o cetro vão para a frente), "empurrao" (o
// escudo vai para a frente) e "mira" (o arco aponta sempre para a mira). "costas": o que vai nas costas (a aljava).
export const armasDosHerois = {
  guerreiro: { arma: 'heroi-arma-espada', pega: { x: 16, y: 24 }, jeito: 'balanco' },
  mago: { arma: 'heroi-arma-cajado', pega: { x: 16, y: 21 }, jeito: 'estocada' },
  tanque: { arma: 'heroi-arma-escudo', pega: { x: 15, y: 18 }, jeito: 'empurrao' },
  sacerdote: { arma: 'heroi-arma-cetro', pega: { x: 15, y: 23 }, jeito: 'estocada' },
  arqueiro: { arma: 'heroi-arma-arco', pega: { x: 15, y: 16 }, jeito: 'mira', costas: 'heroi-arma-flechas' },
}

// O balanço em código (pixels da arte; o jogo arredonda para o pixel inteiro, como um desenho quadro a quadro)
export const movimentoDoHeroi = {
  passosPorSegundo: 3.2, // andando: cada pé sobe 1 px, um de cada vez
  respiracaoPorSegundo: 0.45, // parado: o corpo sobe 1 px de vez em quando
  flutuarDasMaos: 1, // as mãozinhas sobem e descem 1 px (andando, uma de cada vez)
  msDoGolpe: 260, // quanto dura o golpe da arma
  varredura: 1.25, // radianos para cada lado da mira, na espada
  avancoDaEstocada: 4, // px da arte para a frente no cajado, no cetro e no escudo
  inclinacaoParada: 0.3, // radianos: a arma parada, um pouco inclinada para fora
  maoDaArma: { x: 23.5, y: 24 }, // o meio da mão direita (pixels da arte)
  ondeVaiAAljava: { x: 8, y: 13, rotacao: -0.5 },
}
