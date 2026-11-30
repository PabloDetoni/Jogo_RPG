// AS 3 PROPOSTAS DE TELA INICIAL (Parte 41, 30/11/2026). O Pablo achou a tela da fogueira "não tão agradável": ela
// continua sendo a tela inicial; as propostas só aparecem no npm run dev, em /?tela-inicial=1, 2 ou 3, para o Pablo
// escolher depois. Todas têm as mesmas opções da atual: o nome do jogo, Iniciar jogo, Como jogar (as instruções) e,
// nos cantos, o Salão da Glória (o ranking) e as Configurações. Posições em % da tela (x, y do centro).
export const propostasDaTelaInicial = {
  1: {
    id: 'herois',
    nome: 'Os heróis na colina',
    // o canvas de 320 × 180: os 5 heróis em fila no alto da colina, ampliados 2 vezes
    herois: { classes: ['tanque', 'guerreiro', 'mago', 'sacerdote', 'arqueiro'], xs: [78, 119, 160, 201, 242], escala: 2, msDoRespiro: 520 },
    estrelas: 70,
    vagalumes: 14,
    lugarDoNome: { x: 50, y: 19, toque: { y: 25 } }, // (no celular, mais para baixo: o "?" fica no alto)
    // os botões numa linha entre o nome e os heróis
    iniciarJogo: { x: 43, y: 45, grande: true, toque: { y: 49 } },
    comoJogar: { x: 64, y: 45, toque: { y: 49 } },
  },
  2: {
    id: 'mapa',
    nome: 'O mapa do mundo',
    // o voo da câmera pelo mapa (fundo-mapa): da Floresta (embaixo, à esquerda) até o Reino (no meio) e de volta
    segundosDoVoo: 38,
    placa: { x: 77, y: 52 },
  },
  3: {
    id: 'portao',
    nome: 'O portão do Reino',
    // os NPCs saindo do portão pelo caminho (o reino-fundo, sem as placas), um de cada vez
    npcs: ['comerciante', 'ferreiro', 'mestre', 'cocheiro'],
    segundosDaCaminhada: 14,
    // as duas placas penduradas do poste da esquerda (a de baixo pendurada na de cima)
    iniciarJogo: { x: 17, y: 53, grande: true },
    comoJogar: { x: 17, y: 68 },
  },
}

// Qual proposta o endereço pede (só no npm run dev): 1, 2 ou 3; 0 = a tela de sempre
export function propostaPedida(busca, dev) {
  if (!dev) return 0
  const n = Number(new URLSearchParams(busca ?? '').get('tela-inicial'))
  return propostasDaTelaInicial[n] ? n : 0
}
