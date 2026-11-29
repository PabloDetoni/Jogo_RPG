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

// Parte 24: para trocar o desenho de uma classe (o Pablo vai virar o Arqueiro e o Sacerdote um pouco para a direita), basta
// pôr o arquivo novo; se as partes mudarem de lugar no desenho, os recortes dessa classe entram aqui (o mesmo formato de
// pecasDoHeroi, só as partes que mudam; "maoDaArma" também). A animação não muda.
export const ajustesDaClasse = {
  // exemplo: arqueiro: { maoDireita: { x: 22, y: 22, largura: 5, altura: 4 }, maoDaArma: { x: 24.5, y: 24 } },
}

// A arma de cada classe (as do Pablo): o arquivo, o ponto onde a mão segura (pixels da arte de 32 × 32) e o jeito de
// atacar: "balanco" (a espada desce no golpe, passando pela mira), "estocada" (o cajado e o cetro vão para a frente),
// "escudo" (Parte 24: gira em volta do corpo seguindo a mira, na frente da mão) e "mira" (o arco gira em volta do corpo e
// aponta sempre para a mira). "costas": o que vai nas costas (a aljava).
export const armasDosHerois = {
  // Parte 30: a espada 2,5 px mais alta na mão (a mão no pé do cabo)
  guerreiro: { arma: 'heroi-arma-espada', pega: { x: 16, y: 26.5 }, jeito: 'balanco' },
  mago: { arma: 'heroi-arma-cajado', pega: { x: 16, y: 21 }, jeito: 'estocada' },
  tanque: { arma: 'heroi-arma-escudo', pega: { x: 15.5, y: 18 }, jeito: 'escudo' },
  sacerdote: { arma: 'heroi-arma-cetro', pega: { x: 15, y: 23 }, jeito: 'estocada' },
  arqueiro: { arma: 'heroi-arma-arco', pega: { x: 15.5, y: 16.5 }, jeito: 'mira', costas: 'heroi-arma-flechas' },
}

// O balanço em código (pixels da arte; o jogo arredonda para o pixel inteiro, como um desenho quadro a quadro)
export const movimentoDoHeroi = {
  passosPorSegundo: 3.2, // andando: cada pé sobe 1 px, um de cada vez
  respiracaoPorSegundo: 0.45, // parado: o corpo sobe 1 px de vez em quando
  flutuarDasMaos: 1, // as mãozinhas sobem e descem 1 px (andando, uma de cada vez)
  msDoGolpe: 260, // quanto dura o golpe da arma
  varredura: 1.25, // radianos para cada lado da mira, na espada (ela desce de um lado ao outro)
  // Parte 24: "travadinho" como nos jogos 8-bit (o Pablo gostou da troca de quadros): a mira da arma em 16 direções e o
  // golpe em 4 quadros
  direcoesDaMira: 16,
  quadrosDoGolpe: 4,
  avancoDaEspada: 4, // px da arte que a espada vai para a frente no meio do golpe
  // O escudo e o arco giram em volta do meio do corpo (pixels da arte), um pouco à frente dele; a mão que segura fica
  // "maoAtras" px mais perto do corpo (atrás do escudo)
  meioDoCorpo: { x: 16, y: 21 },
  orbitaDoEscudo: { raioX: 11, raioY: 9, maoAtras: 4 },
  orbitaDoArco: { raioX: 10, raioY: 7, maoAtras: 3 },
  avancoDaEstocada: 4, // px da arte para a frente no cajado, no cetro e no escudo
  inclinacaoParada: 0.3, // radianos: a arma parada, um pouco inclinada para fora
  maoDaArma: { x: 23.5, y: 24 }, // o meio da mão direita (pixels da arte)
  // Parte 30: a aljava nas costas na diagonal do próprio desenho (45°, sem girar: girar pixel art entorta os pixels),
  // com as penas por cima do ombro; espelha junto quando ele vira e fica atrás do corpo
  ondeVaiAAljava: { x: 11, y: 12, rotacao: 0 },
  // Parte 30: o escudo do Tanque fica sempre em pé e inclina no máximo isto (radianos, 20°) acompanhando a órbita
  inclinacaoDoEscudo: (20 * Math.PI) / 180,
}
