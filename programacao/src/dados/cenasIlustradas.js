// Partes 60 a 63: as telas ilustradas (a arte do ChatGPT aprovada pelo Pablo, documentacao/arte-chatgpt/telas/, 1600 ×
// 900; no jogo, cópias WEBP em assets/arte/telas/). As áreas de clique são polígonos em pixels da imagem, desenhados sobre
// o próprio desenho (o prédio, a placa, o objeto). "hud" e "ajuda" são os pontos livres onde ficam a faixa e o "?".
// O tema claro usa a imagem do dia e o escuro, a da noite (CenaIlustrada.jsx).
export const tamanhoDasTelas = { largura: 1600, altura: 900 }

export const cenaDoReino = {
  areas: {
    salaoGloria: [
      [70, 5],
      [190, 5],
      [190, 62],
      [255, 68],
      [255, 122],
      [12, 122],
      [12, 68],
      [70, 62],
    ],
    configuracoes: [
      [1440, 8],
      [1535, 8],
      [1535, 66],
      [1592, 68],
      [1592, 125],
      [1383, 125],
      [1383, 68],
      [1440, 66],
    ],
    guilda: [
      [775, 292],
      [830, 292],
      [835, 338],
      [882, 350],
      [906, 392],
      [906, 472],
      [700, 472],
      [700, 392],
      [722, 350],
      [770, 338],
    ],
    mercado: [
      [435, 486],
      [500, 486],
      [505, 528],
      [560, 518],
      [700, 532],
      [732, 575],
      [716, 642],
      [560, 646],
      [522, 600],
      [528, 570],
      [404, 570],
      [404, 532],
      [432, 528],
    ],
    forja: [
      [1110, 498],
      [1232, 492],
      [1268, 540],
      [1272, 632],
      [1078, 632],
      [1076, 560],
    ],
    mochila: [
      [60, 574],
      [182, 574],
      [216, 620],
      [212, 724],
      [252, 728],
      [252, 786],
      [44, 786],
      [44, 730],
      [18, 700],
      [24, 620],
    ],
    arvores: [
      [1400, 498],
      [1560, 498],
      [1600, 560],
      [1600, 792],
      [1330, 792],
      [1328, 600],
    ],
    jogar: [
      [770, 722],
      [830, 722],
      [832, 758],
      [986, 760],
      [986, 842],
      [614, 842],
      [614, 760],
      [768, 758],
    ],
  },
  // a faixa (apelido, Líder, ouro e missão) no céu, entre as duas placas de cima; o "?" ao lado das Configurações
  hud: { x: 800, y: 28 },
  ajuda: { x: 1352, y: 40 },
  // Parte 56: o aviso "Você tem pontos para gastar", em cima da árvore mística
  avisoDePontos: { x: 1440, y: 478 },
}

export const cenaDoMapa = {
  biomas: {
    tundra: [
      [92, 182],
      [200, 82],
      [520, 40],
      [800, 92],
      [806, 200],
      [700, 248],
      [600, 300],
      [545, 330],
      [520, 418],
      [400, 420],
      [250, 440],
      [100, 400],
      [60, 300],
    ],
    vulcanico: [
      [812, 200],
      [832, 92],
      [1000, 50],
      [1250, 40],
      [1450, 100],
      [1502, 250],
      [1502, 420],
      [1400, 470],
      [1200, 470],
      [1100, 442],
      [1042, 420],
      [962, 280],
      [880, 240],
    ],
    floresta: [
      [120, 470],
      [300, 422],
      [480, 432],
      [560, 482],
      [700, 572],
      [822, 622],
      [832, 720],
      [760, 832],
      [600, 852],
      [350, 822],
      [180, 762],
      [100, 640],
      [90, 520],
    ],
    deserto: [
      [832, 622],
      [962, 562],
      [1042, 420],
      [1200, 470],
      [1400, 470],
      [1502, 522],
      [1522, 650],
      [1452, 780],
      [1300, 842],
      [1050, 852],
      [872, 822],
      [832, 720],
    ],
  },
  // o nome de cada bioma (e o cadeado dos que estão fora do beta) fica no meio dele
  placasDosBiomas: {
    tundra: { x: 330, y: 260 },
    vulcanico: { x: 1210, y: 260 },
    floresta: { x: 430, y: 640 },
    deserto: { x: 1180, y: 660 },
  },
  planalto: {
    reino: [
      [760, 376],
      [800, 342],
      [850, 368],
      [854, 446],
      [756, 446],
    ],
    lago: [
      [705, 330],
      [752, 314],
      [880, 322],
      [893, 346],
      [856, 360],
      [800, 346],
      [756, 366],
      [720, 376],
      [704, 356],
    ],
    fazenda: [
      [610, 400],
      [650, 374],
      [702, 368],
      [726, 400],
      [716, 442],
      [640, 446],
      [611, 430],
    ],
    mina: [
      [880, 386],
      [930, 367],
      [990, 375],
      [1004, 420],
      [986, 453],
      [900, 453],
      [878, 420],
    ],
    arena: [
      [694, 480],
      [740, 461],
      [791, 478],
      [791, 521],
      [745, 536],
      [696, 522],
    ],
  },
  placasDoPlanalto: {
    reino: { x: 905, y: 470 },
    lago: { x: 800, y: 268 },
    fazenda: { x: 600, y: 362 },
    mina: { x: 1010, y: 362 },
    arena: { x: 742, y: 562 },
  },
}

export const cenaDaTelaInicial = {
  // a fogueira desenhada (o centro do fogo), para a chama tremular por cima em código
  fogueira: { x: 700, y: 470, largura: 200, altura: 170 },
  // à noite, algumas estrelas piscam por cima do céu desenhado
  estrelas: [
    [330, 60],
    [470, 120],
    [560, 40],
    [690, 150],
    [760, 70],
    [880, 30],
    [960, 130],
    [1050, 60],
    [1140, 170],
    [1230, 40],
    [1320, 110],
    [620, 230],
    [400, 200],
    [1000, 210],
  ],
}

// Parte 62: Mercado, Forja e Guilda como lugares. Cada placa desenhada (com o objeto embaixo dela) abre a aba da ação; o
// balão do NPC fica no chão livre, perto dele (o NPC já está no desenho).
export const cenasDosLugares = {
  mercado: {
    areas: {
      comprar: [
        [225, 170],
        [350, 170],
        [352, 262],
        [436, 262],
        [540, 300],
        [540, 700],
        [30, 700],
        [30, 300],
        [140, 262],
        [223, 262],
      ],
      vender: [
        [710, 165],
        [840, 165],
        [842, 255],
        [926, 255],
        [1035, 300],
        [1030, 700],
        [545, 700],
        [545, 300],
        [630, 255],
        [708, 255],
      ],
      trocar: [
        [1265, 215],
        [1385, 215],
        [1387, 300],
        [1470, 305],
        [1470, 395],
        [1590, 470],
        [1590, 690],
        [1095, 690],
        [1095, 560],
        [1190, 395],
        [1190, 305],
        [1263, 300],
      ],
    },
    balao: { x: 800, y: 800 },
  },
  forja: {
    areas: {
      fabricar: [
        [265, 125],
        [365, 125],
        [370, 190],
        [437, 195],
        [437, 275],
        [655, 580],
        [650, 700],
        [250, 700],
        [200, 580],
        [200, 195],
        [262, 190],
      ],
      equipar: [
        [655, 130],
        [755, 130],
        [760, 195],
        [815, 200],
        [815, 262],
        [900, 440],
        [880, 610],
        [760, 610],
        [660, 570],
        [575, 560],
        [575, 262],
        [598, 200],
        [650, 195],
      ],
      comprar: [
        [1010, 125],
        [1115, 125],
        [1118, 190],
        [1190, 195],
        [1240, 265],
        [1240, 570],
        [910, 570],
        [910, 265],
        [945, 195],
        [1008, 190],
      ],
      vender: [
        [1370, 130],
        [1470, 130],
        [1472, 195],
        [1525, 200],
        [1525, 265],
        [1600, 480],
        [1600, 640],
        [1240, 640],
        [1240, 480],
        [1300, 400],
        [1318, 265],
        [1318, 200],
        [1368, 195],
      ],
    },
    balao: { x: 560, y: 800 },
  },
  guilda: {
    areas: {
      missoes: [
        [205, 95],
        [335, 95],
        [340, 185],
        [505, 205],
        [495, 300],
        [495, 760],
        [10, 760],
        [20, 300],
        [25, 205],
        [203, 185],
      ],
      contratos: [
        [1300, 100],
        [1425, 100],
        [1428, 180],
        [1555, 215],
        [1545, 300],
        [1590, 520],
        [1590, 760],
        [1060, 760],
        [1060, 560],
        [1170, 520],
        [1170, 300],
        [1168, 215],
        [1298, 180],
      ],
    },
    balao: { x: 800, y: 805 },
  },
}

// Parte 63: o Salão da Glória. Cada pedestal (com a placa já escrita) é uma aba do ranking; os 3 primeiros aparecem em
// cima do pódio desenhado (o meio de cada degrau, um pouco acima)
export const cenaDoSalao = {
  pedestais: {
    melhoresPontuacoes: [
      [60, 280],
      [230, 280],
      [245, 430],
      [255, 640],
      [20, 640],
      [20, 430],
    ],
    nivelTotal: [
      [240, 220],
      [400, 220],
      [410, 410],
      [420, 610],
      [255, 610],
      [245, 410],
    ],
    porClasse: [
      [405, 265],
      [660, 265],
      [660, 400],
      [660, 590],
      [425, 590],
      [415, 400],
    ],
    ouro: [
      [985, 280],
      [1170, 280],
      [1170, 420],
      [1180, 590],
      [960, 590],
      [960, 420],
    ],
    monstros: [
      [1200, 210],
      [1370, 210],
      [1370, 420],
      [1375, 620],
      [1182, 620],
      [1182, 420],
    ],
    maiorDuracao: [
      [1410, 250],
      [1560, 250],
      [1572, 430],
      [1595, 660],
      [1378, 660],
      [1385, 430],
    ],
  },
  // (Parte 66: o nome fica em cima da cabeça do herói desenhado no pódio)
  podio: [
    { x: 796, y: 432 },
    { x: 586, y: 545 },
    { x: 1012, y: 559 },
  ],
}

// Partes 54 e 63: a Preparação no portão. O topo de cada pedestal (de onde o herói fica de pé), da esquerda para a
// direita; os de trás ficam um pouco menores. A carroça "MOCHILA DA PARTIDA" abre a mochila.
export const cenaDaPreparacao = {
  // (o topo de cada pedestal, onde o herói pisa; alturaDoPedestal: até embaixo da pedra, onde fica a placa do nome)
  pedestais: [
    { x: 315, y: 600, escala: 1 },
    { x: 543, y: 522, escala: 0.9 },
    { x: 798, y: 486, escala: 0.86 },
    { x: 1055, y: 522, escala: 0.9 },
    { x: 1285, y: 600, escala: 1 },
  ],
  alturaDoPedestal: 112,
  carroca: [
    [1270, 150],
    [1540, 150],
    [1545, 300],
    [1560, 430],
    [1530, 560],
    [1220, 560],
    [1240, 430],
    [1290, 300],
    [1270, 300],
  ],
}

// Parte 64: a viagem da Caravana em camadas (documentacao/arte-chatgpt/telas/10-caravana/caravana.json). Cada camada
// tem 3200 × 900 e se repete na horizontal; "velocidade" é a relativa do caravana.json (a estrada, 1). A carroça vazia
// (os heróis desenhados saíram: só o Seu Tobias continua) e o cavalo em 2 quadros; os heróis da partida sentados nos
// lugares da carroça (em pixels do desenho da carroça, 600 × 300: o meio e o topo de cada um).
export const cenaDaCaravana = {
  tela: { largura: 1600, altura: 900 },
  camadas: [
    { nome: 'ceu', velocidade: 0.12 },
    { nome: 'arvores-distantes', velocidade: 0.38 },
    { nome: 'arvores-proximas-estrada', velocidade: 1 },
  ],
  segundosPorVoltaDaEstrada: 6,
  carroca: { x: 320, y: 492, largura: 600, altura: 300 },
  cavalo: { x: 905, y: 489, largura: 445, altura: 302 },
  msPorQuadro: 180,
  // Parte 68: os sentados de 96 px, da altura do Seu Tobias (a cabeça na altura do chapéu dele), lado a lado sem se cobrir
  lugaresNaCarroca: [
    { x: 405, y: 30, lado: 118 },
    { x: 320, y: 30, lado: 118 },
    { x: 235, y: 30, lado: 118 },
    { x: 150, y: 30, lado: 118 },
    { x: 65, y: 30, lado: 118 },
  ],
}

// Parte 66: os heróis do ChatGPT nas cenas (documentacao/arte-chatgpt/herois-e-cenas/, posicoes.json em 1600 × 900; as
// camadas já têm a sombra e a luz do dia ou da noite, em assets/arte/cenas/herois/cena-<cena>-<período>-<posição>-<classe>).
// "espelhar": a camada daquela posição já vem virada para o meio da cena.
export const heroisNasCenas = {
  // a Tela inicial: os 5 sentados em volta da fogueira (a posição 1 é a do mago, e assim por diante)
  clareira: [
    { x: 523, y: 391, largura: 192, altura: 192, espelhar: false, classe: 'mago' },
    { x: 334, y: 493, largura: 192, altura: 192, espelhar: false, classe: 'guerreiro' },
    { x: 524, y: 563, largura: 192, altura: 192, espelhar: false, classe: 'tanque' },
    { x: 877, y: 396, largura: 192, altura: 192, espelhar: true, classe: 'sacerdote' },
    { x: 1034, y: 513, largura: 192, altura: 192, espelhar: true, classe: 'arqueiro' },
  ],
  // a Preparação: os 5 pedestais, da esquerda para a direita (o 3º é o do meio, o do Líder); a classe é a da camada
  partida: [
    { x: 217, y: 411, largura: 192, altura: 192, espelhar: false, classe: 'mago' },
    { x: 447, y: 328, largura: 192, altura: 192, espelhar: false, classe: 'guerreiro' },
    { x: 703, y: 292, largura: 192, altura: 192, espelhar: false, classe: 'tanque' },
    { x: 961, y: 328, largura: 192, altura: 192, espelhar: true, classe: 'sacerdote' },
    { x: 1189, y: 411, largura: 192, altura: 192, espelhar: true, classe: 'arqueiro' },
  ],
  // o Salão: o 1º, o 2º e o 3º em cima do pódio
  salao: [
    { x: 716, y: 429, largura: 160, altura: 160, espelhar: false, lugar: 1 },
    { x: 526, y: 539, largura: 120, altura: 120, espelhar: false, lugar: 2 },
    { x: 952, y: 553, largura: 120, altura: 120, espelhar: true, lugar: 3 },
  ],
  // o texto da história na Tela inicial (o retângulo do céu)
  narrativa: { x: 405, y: 42, largura: 790, altura: 116 },
}
