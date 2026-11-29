import { ovoFrito } from '../../regras/terreno.js'

// FLORESTA em leque (Parte 19, 28/11/2026; pedido do Pablo). PROVISÓRIO – substituir pelo do grupo (TASK-013).
// O contorno é o desenho do Pablo (documentacao/referencias-visuais/formato-da-floresta-desenho-do-pablo.png): um leque
// largo e arredondado, estreito na ponta do leste (a entrada, que encosta no Planalto e no Reino) e abrindo para o
// oeste até os penhascos sobre o mar. Fora do contorno é mar: ninguém sai.
// Mundo aberto, como no Everything is a Crab: dá para andar para qualquer lado. O que separa as regiões são dois rios
// que descem do Planalto até o mar (atravessa pelas pontes), as matas fechadas e as pedras gigantes. As regiões são
// manchas irregulares ("ovo frito", regras/terreno.js ovoFrito) espalhadas: as fáceis mais perto da entrada (a
// maioria), as médias pelo meio, as difíceis e o domínio do chefe mais longe, a oeste; uma fácil perdida lá longe. Sem
// ordem obrigatória: os Campos da Floresta (o resto do leque) são seguros, e um desavisado anda por eles até perto do
// chefe sem lutar. Cada mancha tem as suas espécies; os animais pacíficos ficam nos campos e nas zonas neutras.
// Cada região é uma lista de manchas ({ nome, poligono, especies }): onde duas zonas se sobrepõem, vale a primeira da
// lista (os Campos vêm por último). As zonas neutras pequenas são as paradas da Caravana (Parte 7).
// Na velocidade do começo (~220 px/s), atravessar o leque da entrada aos penhascos do oeste leva perto de 2 a 3 minutos
// com os desvios (rios, matas, pedras).

// O desenho foi feito numa escala menor (16.000 × 10.500) e é aumentado aqui: as posições 1,9 vez (para atravessar o
// leque levar perto de 3 minutos), as manchas 1,35 vez e as matas 1,5 vez (o mundo fica mais aberto entre as regiões)
const ESCALA = 1.9
const P = (n) => Math.round(n * ESCALA)
const ponto = ([x, y]) => [P(x), P(y)]
const ovo = (cx, cy, rx, ry, semente) => ovoFrito(P(cx), P(cy), Math.round(rx * 1.35), Math.round(ry * 1.35), semente)
const mataDe = (cx, cy, rx, ry, semente) => ovoFrito(P(cx), P(cy), Math.round(rx * 1.5), Math.round(ry * 1.5), semente)
const em = ({ x, y }) => ({ x: P(x), y: P(y) })

export const floresta = {
  id: 'floresta',
  nome: 'Floresta',
  versaoDoMapa: 'leque-1',
  tamanho: { largura: P(16000), altura: P(10500) },
  semente: 2026,
  celulaDoTerreno: 80,
  // O contorno do leque (o desenho do Pablo): fora dele é mar, e a borda é de penhascos
  borda: [[15600, 4571], [14536, 5997], [13761, 8393], [13244, 9654], [13046, 9848], [11602, 10100], [10174, 10100], [9018, 9974], [7270, 9906], [6237, 9722], [5082, 9217], [4170, 8713], [3014, 8082], [1859, 7258], [1008, 5997], [689, 4503], [400, 2932], [2498, 2039], [3820, 1535], [4975, 1157], [6054, 904], [7787, 400], [8471, 594], [8988, 846], [9824, 1283], [11344, 2292], [12347, 2738], [13502, 3494], [14734, 4445]].map(ponto),
  regioes: [
    { id: 'zonaSegura', nome: 'Zona segura', dificuldade: 'segura', pontoDePartida: 'inicio', inicio: em({ x: 14000, y: 4900 }), chao: 0x86d873, mancha: 0x77c965, manchas: [{ nome: 'Trilha do Reino', poligono: ovo(13800, 4900, 650, 600, 1) }] },
    { id: 'neutraDaEntrada', nome: 'Clareira da Entrada', dificuldade: 'neutra', inicio: em({ x: 12500, y: 5600 }), chao: 0x9bd47a, mancha: 0x8cc56b, manchas: [{ nome: 'Clareira da Entrada', poligono: ovo(12500, 5600, 520, 480, 2) }] },
    { id: 'neutraDaCurva1', nome: 'Vau do Riacho', dificuldade: 'neutra', inicio: em({ x: 9400, y: 5600 }), chao: 0x8fcb72, mancha: 0x80bc63, manchas: [{ nome: 'Vau do Riacho', poligono: ovo(9400, 5600, 520, 480, 3) }] },
    { id: 'neutraDaCurva2', nome: 'Campo dos Cervos', dificuldade: 'neutra', inicio: em({ x: 4500, y: 4400 }), chao: 0x84c068, mancha: 0x75b159, manchas: [{ nome: 'Campo dos Cervos', poligono: ovo(4500, 4400, 560, 500, 4) }] },
    { id: 'neutraDoFim', nome: 'Pouso do Caçador', dificuldade: 'neutra', inicio: em({ x: 3100, y: 3200 }), chao: 0x78b260, mancha: 0x69a351, manchas: [{ nome: 'Pouso do Caçador', poligono: ovo(3100, 3200, 480, 440, 5) }] },
    {
      id: 'facil', nome: 'Fácil', dificuldade: 'facil', pontoDePartida: 'facil', inicio: em({ x: 12000, y: 3900 }), chao: 0x5cc85a, mancha: 0x4fb84e,
      manchas: [
        { nome: 'Clareira das Flores', poligono: ovo(12000, 3900, 900, 600, 6), especies: ['lobo', 'aranha'] },
        { nome: 'Bosque dos Lobos', poligono: ovo(12000, 7600, 1100, 900, 7), especies: ['loboAlfa', 'lobo'] },
        { nome: 'Bosque Esquecido', poligono: ovo(4400, 2100, 800, 500, 8), especies: ['lobo', 'aranha'] },
      ],
    },
    {
      id: 'media', nome: 'Média', dificuldade: 'media', pontoDePartida: 'media', inicio: em({ x: 7600, y: 5200 }), chao: 0x43a54c, mancha: 0x3a9643,
      manchas: [
        { nome: 'Vale das Aranhas', poligono: ovo(8300, 2900, 1100, 750, 9), especies: ['aranha', 'aranhaMae'] },
        { nome: 'Riacho Seco', poligono: ovo(7900, 7600, 1200, 900, 10), especies: ['javali', 'lobo'] },
        { nome: 'Matagal', poligono: ovo(7600, 5200, 800, 750, 11), especies: ['lobo', 'javali', 'aranha'] },
      ],
    },
    {
      id: 'dificil', nome: 'Difícil', dificuldade: 'dificil', pontoDePartida: 'dificil', inicio: em({ x: 2200, y: 5700 }), chao: 0x2f8a40, mancha: 0x287a37,
      manchas: [
        { nome: 'Pedras Altas', poligono: ovo(2900, 5700, 1250, 1000, 12), especies: ['javali', 'orc', 'aranha'] },
        { nome: 'Coração da Mata', poligono: ovo(3400, 7400, 800, 550, 13), especies: ['aranhaMae', 'lobo', 'javali', 'aranha'] },
      ],
    },
    { id: 'dominioDoBoss', nome: 'Domínio do Boss', dificuldade: 'boss', pontoDePartida: 'muitoDificil', dominioDeBoss: true, inicio: em({ x: 2100, y: 3900 }), chao: 0x2c6448, mancha: 0x24563d, manchas: [{ nome: 'Clareira do Chefe', poligono: ovo(1700, 3900, 850, 800, 14) }] },
    // Os Campos da Floresta: todo o resto do leque, seguro (só os animais pacíficos). Por último: as outras zonas valem antes
    { id: 'campos', nome: 'Campos da Floresta', dificuldade: 'neutra', inicio: em({ x: 9000, y: 5000 }), chao: 0x7cc463, mancha: 0x6db654, campos: true, manchas: [] },
  ],
  // Matas fechadas (paredes de árvores) espalhadas nos campos
  matas: [mataDe(13300, 6700, 500, 400, 21), mataDe(11000, 9300, 700, 400, 22), mataDe(9300, 1900, 500, 350, 23), mataDe(6700, 6500, 500, 450, 24), mataDe(2050, 6900, 350, 300, 25), mataDe(5900, 1500, 450, 300, 26), mataDe(1200, 5200, 300, 280, 27)],
  // Os rios descem do Planalto (a borda de cima) até o mar (a de baixo), cortando o leque; "pontes": onde atravessam
  // (t de 0 a 1 ao longo do rio). Cai como cachoeira no penhasco.
  rios: [
    { nome: 'Rio do Planalto', largura: 240, pontos: [[10600, 1700], [10500, 3300], [10200, 4800], [10600, 6300], [10100, 7900], [10300, 10300]].map(ponto), pontes: [0.16, 0.38, 0.6, 0.84] },
    { nome: 'Rio das Pedras', largura: 240, pontos: [[6600, 700], [6200, 2300], [5300, 3800], [5600, 5500], [4700, 7300], [4950, 9500]].map(ponto), pontes: [0.18, 0.4, 0.62, 0.84] },
  ],
  // Pedras gigantes (bloqueiam; separam as regiões)
  pedrasGigantes: [[13000, 4700], [9000, 4300], [6900, 3800], [6300, 8800], [3600, 4300], [2300, 2700], [8800, 9300], [12900, 8800], [11200, 5300], [14200, 6200], [11800, 2900], [7500, 1500], [8200, 6300], [5200, 7800], [1600, 6600], [3300, 2300], [12300, 9500]].map(ponto),
  // Áreas com nome (círculos): a primeira vez que o grupo entra em cada uma dá XP (RF40). Uma em cada mancha.
  areas: [
    { id: 'trilhaDoReino', nome: 'Trilha do Reino', regiao: 'zonaSegura', ...em({ x: 13800, y: 4900 }), raio: Math.round(550 * 1.35) },
    { id: 'clareiraDasFlores', nome: 'Clareira das Flores', regiao: 'facil', ...em({ x: 12000, y: 3900 }), raio: Math.round(750 * 1.35) },
    { id: 'bosqueDosLobos', nome: 'Bosque dos Lobos', regiao: 'facil', ...em({ x: 12000, y: 7600 }), raio: Math.round(900 * 1.35) },
    { id: 'bosqueEsquecido', nome: 'Bosque Esquecido', regiao: 'facil', ...em({ x: 4400, y: 2100 }), raio: Math.round(600 * 1.35) },
    { id: 'valeDasAranhas', nome: 'Vale das Aranhas', regiao: 'media', ...em({ x: 8300, y: 2900 }), raio: Math.round(800 * 1.35) },
    { id: 'riachoSeco', nome: 'Riacho Seco', regiao: 'media', ...em({ x: 7900, y: 7600 }), raio: Math.round(900 * 1.35) },
    { id: 'matagal', nome: 'Matagal', regiao: 'media', ...em({ x: 7600, y: 5200 }), raio: Math.round(700 * 1.35) },
    { id: 'pedrasAltas', nome: 'Pedras Altas', regiao: 'dificil', ...em({ x: 2900, y: 5700 }), raio: Math.round(900 * 1.35) },
    { id: 'coracaoDaMata', nome: 'Coração da Mata', regiao: 'dificil', ...em({ x: 3400, y: 7400 }), raio: Math.round(650 * 1.35) },
    { id: 'clareiraDoGuardiao', nome: 'Clareira do Chefe', regiao: 'dominioDoBoss', ...em({ x: 1700, y: 3900 }), raio: Math.round(700 * 1.35) },
  ],
  lugarDoChefe: em({ x: 1500, y: 3900 }),
  // Quantos mobs de cada tipo em cada região, a cada partida (as fichas em balanceamento.js, mundo.mobs). Cada mob
  // nasce numa mancha da região que aceita a espécie dele ("especies"; sem a lista, qualquer uma).
  // (Parte 19: o leque é maior que a Floresta antiga; as regiões têm 1,5 vez os mobs de antes)
  populacao: {
    facil: { lobo: 15, loboAlfa: 4, aranha: 8 },
    media: { lobo: 9, aranha: 12, aranhaMae: 3, javali: 9 },
    dificil: { lobo: 9, aranha: 12, aranhaMae: 3, javali: 15, orc: 3 },
    dominioDoBoss: { lobo: 4 },
    neutraDaEntrada: { cervo: 3, coelho: 4 },
    neutraDaCurva1: { cervo: 3, coelho: 4 },
    neutraDaCurva2: { cervo: 3, coelho: 3 },
    neutraDoFim: { cervo: 3, coelho: 3 },
    campos: { cervo: 14, coelho: 18 },
  },
  ordemDoCaminho: ['zonaSegura', 'neutraDaEntrada', 'facil', 'neutraDaCurva1', 'media', 'neutraDaCurva2', 'dificil', 'neutraDoFim', 'dominioDoBoss'],
  caravana: [
    { id: 'inicio', regiao: 'zonaSegura', nome: 'Início do bioma', perto: 'A zona segura, na entrada do leque' },
    { id: 'neutraDaEntrada', regiao: 'neutraDaEntrada', regiaoPerto: 'facil', nome: 'Clareira da Entrada', perto: 'Perto das regiões fáceis' },
    { id: 'neutraDaCurva1', regiao: 'neutraDaCurva1', regiaoPerto: 'media', nome: 'Vau do Riacho', perto: 'Perto das regiões médias' },
    { id: 'neutraDaCurva2', regiao: 'neutraDaCurva2', regiaoPerto: 'dificil', nome: 'Campo dos Cervos', perto: 'Perto das regiões difíceis' },
    { id: 'neutraDoFim', regiao: 'neutraDoFim', regiaoPerto: 'dominioDoBoss', nome: 'Pouso do Caçador', perto: 'Perto do domínio do chefe' },
  ],
  // Acampamentos goblin (redondos) e o forte (o único retângulo): dentro das manchas
  acampamentos: [
    { id: 'acampamentoDoRiacho', nome: 'Acampamento do Riacho', regiao: 'media', centro: em({ x: 7700, y: 7700 }), raio: 360, entradas: [0, Math.PI], populacao: { goblinLanceiro: 3, goblinArqueiro: 2, goblinXama: 1 } },
    {
      id: 'forteGoblin', nome: 'Forte Goblin', regiao: 'dificil', forma: 'retangulo', centro: em({ x: 3000, y: 5700 }), largura: 900, altura: 760, raio: 380, portoes: ['oeste', 'leste'], arqueirosNasTorres: true,
      populacao: { goblinLanceiro: 5, goblinArqueiro: 2, goblinXama: 1, orc: 1 },
      levas: [
        { id: 'portao', nome: 'Portão', de: -0.5, ate: -0.17, populacao: { goblinLanceiro: 3 } },
        { id: 'patio', nome: 'Pátio', de: -0.17, ate: 0.17, populacao: { goblinLanceiro: 2, goblinArqueiro: 2, goblinXama: 1 } },
        { id: 'torre', nome: 'Torre', de: 0.17, ate: 0.5, populacao: { orc: 1 } },
      ],
    },
    { id: 'acampamentoDaPedra', nome: 'Acampamento da Pedra', regiao: 'media', centro: em({ x: 8400, y: 3000 }), raio: 380, entradas: [0], populacao: { goblinLanceiro: 4, goblinArqueiro: 3, goblinXama: 1 } },
  ],
  recursos: {
    zonaSegura: { ervaMedicinal: 2 },
    facil: { cogumelo: 14, ervaMedicinal: 10, madeira: 8 },
    media: { cogumelo: 12, ervaMedicinal: 10, madeira: 12 },
    dificil: { cogumelo: 10, ervaMedicinal: 12, madeira: 14 },
    neutraDaCurva1: { ervaMedicinal: 3 },
    neutraDaCurva2: { ervaMedicinal: 3 },
    campos: { cogumelo: 8, ervaMedicinal: 8, madeira: 8 },
  },
  cores: {
    mata: 0x1d4425,
    mar: 0x1c78b8, // o mar em volta do leque (e o rio) no minimapa e sem a arte
    rio: 0x2aa6d8,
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
