import { criarRecorte, pontosNoMundo } from '../../regras/recorteDoBioma.js'
import { ovoFrito } from '../../regras/terreno.js'

// FLORESTA recortada do mapa do mundo (Parte 23, 29/11/2026; pedido do Pablo). PROVISÓRIO – substituir pelo do grupo
// (TASK-013). Tudo aqui está nas coordenadas da imagem do mapa de seleção (documentacao/Telas/MapaRPG.jpeg, 1466 × 825):
// a Floresta é o quadrante de baixo à esquerda, com o mesmo formato do mapa, ampliado (regras/recorteDoBioma.js). Fora
// do contorno é mar, com penhascos na borda; do lado de cima à direita, a cadeia de montanhas que separa a Floresta do
// Planalto do Reino (uma parede, sem passagem).
// O grupo começa colado às montanhas (a 1ª zona segura fica ao pé delas, em cima à direita) e a progressão segue em
// diagonal, para baixo e para a esquerda, até a ponta do mapa e o mar (documentacao/referencias-visuais/floresta-2).
// As regiões (floresta-3): as fáceis perto das montanhas e do lado direito, as médias pelo meio e em cima à esquerda, as
// difíceis e o chefe perto da borda de baixo e da esquerda, junto ao mar. Manchas "ovo frito" irregulares; o resto é
// Campos da Floresta (seguro), sem ordem obrigatória. Três rios descem das montanhas e cortam a Floresta até as três
// cachoeiras da borda (os mesmos pontos do mapa); atravessa-se pelas pontes. Ilhotas no mar, fora do alcance.
// Para os outros biomas (Tundra, Vulcânico, Deserto): o mesmo formato de dados com outro recorte (e o espelho).

// O recorte: do mapa (origem e tamanho em px da imagem) para o mundo. As posições crescem 56 vezes (da entrada ao chefe,
// perto de 2 a 3 minutos com os desvios); as manchas e as matas, 40 vezes (o mundo fica aberto entre as regiões).
export const recorteDaFloresta = { origem: [20, 330], largura: 780, altura: 440, escala: 56, escalaDasManchas: 40 }
const R = criarRecorte(recorteDaFloresta)
const em = (x, y) => R.em({ x, y })
const ovo = (cx, cy, rx, ry, semente) => {
  const centro = em(cx, cy)
  return ovoFrito(centro.x, centro.y, R.medida(rx), R.medida(ry), semente)
}
const mancha = (nome, cx, cy, rx, ry, semente, especies) => ({ nome, poligono: ovo(cx, cy, rx, ry, semente), centro: em(cx, cy), raio: R.medida(Math.min(rx, ry)), ...(especies ? { especies } : {}) })

// O contorno da Floresta tirado do mapa (a máscara do verde e dos penhascos do quadrante, simplificada)
const contornoNoMapa = [[304, 360], [388, 364], [412, 374], [476, 368], [506, 398], [514, 398], [524, 414], [532, 414], [568, 444], [574, 458], [592, 462], [600, 476], [646, 506], [652, 518], [668, 524], [756, 596], [760, 612], [770, 614], [766, 650], [740, 654], [730, 690], [696, 682], [694, 668], [686, 666], [680, 652], [658, 654], [656, 672], [670, 680], [662, 720], [646, 724], [642, 716], [622, 716], [614, 754], [576, 758], [572, 746], [562, 744], [566, 714], [552, 704], [540, 704], [536, 714], [522, 716], [522, 748], [510, 748], [508, 738], [480, 740], [458, 712], [446, 712], [444, 720], [420, 716], [412, 688], [390, 688], [384, 706], [376, 706], [374, 684], [348, 688], [338, 702], [308, 694], [308, 684], [292, 670], [290, 654], [260, 660], [254, 648], [244, 646], [236, 618], [218, 618], [212, 606], [184, 608], [180, 596], [170, 596], [176, 582], [172, 558], [140, 540], [138, 510], [126, 504], [124, 486], [110, 478], [154, 454], [166, 442], [180, 442], [188, 424], [210, 410], [250, 410], [254, 372], [282, 370], [284, 376], [298, 376]]

const regiao = (id, nome, dificuldade, inicio, cores, extra) => ({ id, nome, dificuldade, inicio, chao: cores[0], mancha: cores[1], ...extra })

export const floresta = {
  id: 'floresta',
  nome: 'Floresta',
  versaoDoMapa: 'recorte-1',
  recorte: recorteDaFloresta,
  tamanho: R.tamanho,
  semente: 2026,
  celulaDoTerreno: 80,
  borda: pontosNoMundo(R, contornoNoMapa),
  // A cadeia de montanhas: as arestas do contorno do vértice "de" ao "ate" encostam nela (fora delas é montanha, não mar)
  montanhas: { de: 3, ate: 17, faixa: 14000 },
  regioes: [
    regiao('zonaSegura', 'Zona segura', 'segura', em(568, 480), [0x86d873, 0x77c965], { pontoDePartida: 'inicio', manchas: [mancha('Trilha do Reino', 568, 478, 16, 13, 1)] }),
    regiao('neutraDaEntrada', 'Clareira da Entrada', 'neutra', em(590, 535), [0x9bd47a, 0x8cc56b], { manchas: [mancha('Clareira da Entrada', 590, 535, 14, 12, 2)] }),
    regiao('neutraDaCurva1', 'Vau do Riacho', 'neutra', em(400, 470), [0x8fcb72, 0x80bc63], { manchas: [mancha('Vau do Riacho', 400, 470, 13, 11, 3)] }),
    regiao('neutraDaCurva2', 'Campo dos Cervos', 'neutra', em(385, 630), [0x84c068, 0x75b159], { manchas: [mancha('Campo dos Cervos', 385, 630, 14, 12, 4)] }),
    regiao('neutraDoFim', 'Pouso do Caçador', 'neutra', em(235, 515), [0x78b260, 0x69a351], { manchas: [mancha('Pouso do Caçador', 235, 515, 14, 12, 5)] }),
    regiao('facil', 'Fácil', 'facil', em(520, 482), [0x5cc85a, 0x4fb84e], {
      pontoDePartida: 'facil',
      manchas: [
        mancha('Bosque dos Lobos', 520, 482, 30, 26, 7, ['loboAlfa', 'lobo']),
        mancha('Clareira das Flores', 440, 448, 26, 20, 6, ['lobo', 'aranha']),
        mancha('Toca das Aranhas', 690, 590, 30, 30, 8, ['aranha', 'lobo']),
        mancha('Campina do Riacho', 372, 512, 28, 22, 15, ['lobo', 'aranha']),
        mancha('Mata Rasa', 530, 680, 24, 20, 16, ['lobo']),
      ],
    }),
    regiao('media', 'Média', 'media', em(468, 586), [0x43a54c, 0x3a9643], {
      pontoDePartida: 'media',
      manchas: [
        mancha('Riacho Seco', 482, 598, 34, 26, 10, ['javali', 'lobo']),
        mancha('Vale das Aranhas', 205, 468, 34, 26, 9, ['aranha', 'aranhaMae']),
        mancha('Matagal', 305, 450, 30, 22, 11, ['lobo', 'javali', 'aranha']),
        mancha('Bosque Fundo', 565, 590, 26, 24, 17, ['aranha', 'javali']),
        mancha('Toca do Javali', 350, 590, 28, 22, 18, ['javali', 'lobo']),
      ],
    }),
    regiao('dificil', 'Difícil', 'dificil', em(436, 656), [0x2f8a40, 0x287a37], {
      pontoDePartida: 'dificil',
      manchas: [
        mancha('Pedras Altas', 455, 668, 40, 26, 12, ['javali', 'orc', 'aranha']),
        mancha('Coração da Mata', 300, 655, 34, 26, 13, ['aranhaMae', 'lobo', 'javali', 'aranha']),
        mancha('Beira do Mar', 178, 545, 26, 22, 19, ['javali', 'aranha', 'lobo']),
      ],
    }),
    regiao('dominioDoBoss', 'Domínio do Boss', 'boss', em(276, 582), [0x2c6448, 0x24563d], { pontoDePartida: 'muitoDificil', dominioDeBoss: true, manchas: [mancha('Clareira do Chefe', 262, 590, 32, 28, 14)] }),
    // Os Campos da Floresta: todo o resto do recorte, seguro (só os animais pacíficos). Por último: as outras zonas valem antes
    regiao('campos', 'Campos da Floresta', 'neutra', em(480, 520), [0x7cc463, 0x6db654], { campos: true, manchas: [] }),
  ],
  // Matas fechadas (paredes de árvores) nos campos, entre as regiões
  matas: [ovo(610, 470, 9, 7, 21), ovo(330, 530, 8, 7, 22), ovo(600, 690, 10, 7, 23), ovo(255, 445, 10, 7, 24), ovo(420, 560, 6, 6, 25), ovo(520, 540, 8, 6, 26), ovo(220, 600, 6, 5, 27), ovo(700, 640, 8, 6, 28)],
  // Os três rios descem das montanhas até as três cachoeiras da borda (os mesmos pontos do mapa); "pontes": onde se
  // atravessa (t de 0 a 1 ao longo do rio)
  rios: [
    { nome: 'Rio da Tundra', largura: 240, pontos: pontosNoMundo(R, [[478, 366], [440, 405], [392, 436], [345, 478], [300, 520], [252, 556], [226, 588], [212, 616]]), pontes: [0.14, 0.42, 0.7, 0.9] },
    { nome: 'Rio do Meio', largura: 240, pontos: pontosNoMundo(R, [[508, 396], [476, 444], [448, 492], [432, 545], [424, 600], [408, 650], [386, 700]]), pontes: [0.12, 0.36, 0.6, 0.86] },
    { nome: 'Rio do Leste', largura: 240, pontos: pontosNoMundo(R, [[650, 504], [628, 545], [616, 585], [626, 625], [644, 662], [650, 726]]), pontes: [0.18, 0.5, 0.8] },
  ],
  // Pedras gigantes (bloqueiam; separam as regiões)
  pedrasGigantes: pontosNoMundo(R, [[548, 520], [470, 520], [400, 590], [330, 480], [270, 500], [560, 640], [660, 560], [250, 630], [380, 660], [495, 650], [420, 420], [195, 500], [610, 600]]),
  // Ilhotas no mar: mata fechada cercada de mar (o penhasco e a espuma da beira vêm sozinhos); ninguém chega. tamanho: 1
  // (pequena) a 3 (grande)
  ilhas: [
    { ...em(72, 432), tamanho: 3 },
    { ...em(64, 538), tamanho: 1 },
    { ...em(100, 605), tamanho: 2 },
    { ...em(150, 676), tamanho: 1 },
    { ...em(232, 712), tamanho: 2 },
    { ...em(368, 748), tamanho: 1 },
    { ...em(40, 480), tamanho: 1 },
    { ...em(250, 750), tamanho: 3 },
  ].map((ilha, i) => ({ ...ilha, poligono: ovoFrito(ilha.x, ilha.y, R.medida([0, 7, 11, 16][ilha.tamanho]), R.medida([0, 5, 8, 11][ilha.tamanho]), 40 + i) })),
  // Áreas com nome (círculos): a primeira vez que o grupo entra em cada uma dá XP (RF40). Uma em cada mancha.
  get areas() {
    const ids = { 'Trilha do Reino': 'trilhaDoReino', 'Clareira das Flores': 'clareiraDasFlores', 'Bosque dos Lobos': 'bosqueDosLobos', 'Toca das Aranhas': 'tocaDasAranhas', 'Campina do Riacho': 'campinaDoRiacho', 'Mata Rasa': 'mataRasa', 'Riacho Seco': 'riachoSeco', 'Vale das Aranhas': 'valeDasAranhas', Matagal: 'matagal', 'Bosque Fundo': 'bosqueFundo', 'Toca do Javali': 'tocaDoJavali', 'Pedras Altas': 'pedrasAltas', 'Coração da Mata': 'coracaoDaMata', 'Beira do Mar': 'beiraDoMar', 'Clareira do Chefe': 'clareiraDoGuardiao' }
    return this.regioes.flatMap((r) => (r.manchas ?? []).filter((m) => ids[m.nome]).map((m) => ({ id: ids[m.nome], nome: m.nome, regiao: r.id, x: m.centro.x, y: m.centro.y, raio: Math.round(m.raio * 0.85) })))
  },
  lugarDoChefe: em(258, 592),
  // Quantos mobs de cada tipo em cada região, a cada partida (as fichas em balanceamento.js, mundo.mobs). Cada mob
  // nasce numa mancha da região que aceita a espécie dele ("especies"; sem a lista, qualquer uma).
  // (Parte 23: as regiões ficaram com mais manchas; 1,3 vez os mobs da Parte 19)
  populacao: {
    facil: { lobo: 20, loboAlfa: 5, aranha: 10 },
    media: { lobo: 12, aranha: 16, aranhaMae: 4, javali: 12 },
    dificil: { lobo: 12, aranha: 16, aranhaMae: 4, javali: 20, orc: 4 },
    dominioDoBoss: { lobo: 4 },
    neutraDaEntrada: { cervo: 3, coelho: 4 },
    neutraDaCurva1: { cervo: 3, coelho: 4 },
    neutraDaCurva2: { cervo: 3, coelho: 3 },
    neutraDoFim: { cervo: 3, coelho: 3 },
    campos: { cervo: 18, coelho: 22 },
  },
  ordemDoCaminho: ['zonaSegura', 'neutraDaEntrada', 'facil', 'neutraDaCurva1', 'media', 'neutraDaCurva2', 'dificil', 'neutraDoFim', 'dominioDoBoss'],
  caravana: [
    { id: 'inicio', regiao: 'zonaSegura', nome: 'Início do bioma', perto: 'A zona segura ao pé das montanhas' },
    { id: 'neutraDaEntrada', regiao: 'neutraDaEntrada', regiaoPerto: 'facil', nome: 'Clareira da Entrada', perto: 'Perto das regiões fáceis' },
    { id: 'neutraDaCurva1', regiao: 'neutraDaCurva1', regiaoPerto: 'media', nome: 'Vau do Riacho', perto: 'Perto das regiões médias' },
    { id: 'neutraDaCurva2', regiao: 'neutraDaCurva2', regiaoPerto: 'dificil', nome: 'Campo dos Cervos', perto: 'Perto das regiões difíceis' },
    { id: 'neutraDoFim', regiao: 'neutraDoFim', regiaoPerto: 'dominioDoBoss', nome: 'Pouso do Caçador', perto: 'Perto do domínio do chefe' },
  ],
  // Acampamentos goblin (redondos) e o forte (o único retângulo): dentro das manchas
  acampamentos: [
    { id: 'acampamentoDoRiacho', nome: 'Acampamento do Riacho', regiao: 'media', centro: em(486, 604), raio: 360, entradas: [0, Math.PI], populacao: { goblinLanceiro: 3, goblinArqueiro: 2, goblinXama: 1 } },
    {
      id: 'forteGoblin', nome: 'Forte Goblin', regiao: 'dificil', forma: 'retangulo', centro: em(458, 670), largura: 900, altura: 760, raio: 380, portoes: ['oeste', 'leste'], arqueirosNasTorres: true,
      populacao: { goblinLanceiro: 5, goblinArqueiro: 2, goblinXama: 1, orc: 1 },
      levas: [
        { id: 'portao', nome: 'Portão', de: -0.5, ate: -0.17, populacao: { goblinLanceiro: 3 } },
        { id: 'patio', nome: 'Pátio', de: -0.17, ate: 0.17, populacao: { goblinLanceiro: 2, goblinArqueiro: 2, goblinXama: 1 } },
        { id: 'torre', nome: 'Torre', de: 0.17, ate: 0.5, populacao: { orc: 1 } },
      ],
    },
    { id: 'acampamentoDaPedra', nome: 'Acampamento da Pedra', regiao: 'media', centro: em(205, 470), raio: 380, entradas: [0], populacao: { goblinLanceiro: 4, goblinArqueiro: 3, goblinXama: 1 } },
  ],
  recursos: {
    zonaSegura: { ervaMedicinal: 2 },
    facil: { cogumelo: 16, ervaMedicinal: 12, madeira: 10 },
    media: { cogumelo: 14, ervaMedicinal: 12, madeira: 14 },
    dificil: { cogumelo: 12, ervaMedicinal: 14, madeira: 16 },
    neutraDaCurva1: { ervaMedicinal: 3 },
    neutraDaCurva2: { ervaMedicinal: 3 },
    campos: { cogumelo: 10, ervaMedicinal: 10, madeira: 10 },
  },
  cores: {
    mata: 0x1d4425,
    mar: 0x1c78b8, // o mar em volta (e o rio) no minimapa e sem a arte
    rio: 0x2aa6d8,
    montanha: 0x8a90a0,
    copa: 0x2a6532,
    copaClara: 0x357a3b,
    arvore: 0x2e6e36,
    tronco: 0x6b4a2b,
    pedra: 0x9aa3ad,
    palicada: 0x7a5230,
    palicadaClara: 0xa57a4a,
    fogueiraPedra: 0x8b8f96,
    fogo: 0xff8a2a,
    muro: 0x7d7770,
    muroClaro: 0xb3ada4,
    fogoClaro: 0xffd54a,
  },
}
