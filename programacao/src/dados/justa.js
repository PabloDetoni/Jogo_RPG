// A JUSTA para 2 jogadores no mesmo aparelho (Parte 31, 29/11/2026; troca o duelo da Parte 27 como o extra "Multiplayer
// local" da especificação). Dois cavaleiros com lança e escudo, um em cada ponta da arena do Planalto, 8-bit, de lado.
// A cada rodada as notas caem no ritmo nas 4 pistas de cada jogador; cada acerto soma força. No fim da rodada os
// cavaleiros correm um contra o outro, se chocam e voltam. Só diversão: não dá XP nem ouro, não entra no ranking e não
// gasta rodada do dia. PROVISÓRIO – os números podem mudar com o grupo. As regras ficam em regras/justa.js; a tela, em
// telas/partida/Justa.jsx. Tempos em ms; medidas em pixels do canvas (320 × 180).

export const justa = {
  // a vida de cada cavaleiro: aguenta perto de 3 choques de ataque contra ataque numa rodada média (um jogador muito bom
  // derruba em 2); conferido no teste (regras/justa.test.js)
  vidaMaxima: 26,
  msDaContagem: 3000, // 3, 2, 1
  msDoRitmo: 8000, // as notas caem por perto de 8 s
  // as notas da 1ª rodada: o tempo de queda (do alto da pista até a linha) e o intervalo entre duas notas; a cada rodada,
  // os dois multiplicam pelo fator (mais rápidas e mais seguidas), até o mínimo
  notas: { msDeQueda: 1600, intervalo: 650, fatorDaQueda: 0.88, fatorDoIntervalo: 0.87, quedaMinima: 750, intervaloMinimo: 300 },
  // apertar a pista da nota a até "janela" ms da linha é um acerto (+1 de força); a até "perfeito" ms, um acerto
  // perfeito (+1,5). Errar ou apertar fora do tempo não tira força: só quebra a sequência
  acerto: { janela: 140, perfeito: 45, forca: 1, forcaPerfeita: 1.5 },
  // ataque contra defesa: com mais força, o ataque quebra a defesa e tira a diferença mais este bônus
  bonusDaQuebra: 2,
  // a investida (os cavaleiros correm e se chocam no meio), a revelação do choque e a volta para as pontas
  msDaInvestida: 1100,
  msDoChoque: 1700,
  msDaVolta: 900,
}

// As pistas de cada jogador, da esquerda para a direita (o que aparece embaixo de cada uma) e as teclas no computador:
// KeyboardEvent.code → [jogador, o que faz]. O code é o LUGAR da tecla (o mesmo em qualquer teclado).
// Parte 33 (bug do Pablo: o Jogador 2 não atacava): muitos notebooks com o teclado ABNT2 (o do Pablo, um Vivobook 15)
// não têm o Ctrl direito (no lugar dele vem o AltGr, que o Windows manda como Ctrl ESQUERDO + Alt direito) nem o
// teclado numérico. O Jogador 2 passou para as teclas que todo teclado tem, ao lado das setas: o ponto ataca e a tecla
// depois dele defende (Slash: o ";" no ABNT2, o "/" no americano; IntlRo: o "/" do ABNT2, ao lado do Shift). O Ctrl e
// o Shift da direita e o 1 e o 2 do teclado numérico continuam valendo.
export const pistasDaJusta = [
  [{ tecla: 'KeyA', rotulo: 'A' }, { tecla: 'KeyW', rotulo: 'W' }, { tecla: 'KeyS', rotulo: 'S' }, { tecla: 'KeyD', rotulo: 'D' }],
  [{ tecla: 'ArrowLeft', rotulo: '←' }, { tecla: 'ArrowUp', rotulo: '↑' }, { tecla: 'ArrowDown', rotulo: '↓' }, { tecla: 'ArrowRight', rotulo: '→' }],
]
export const escolhasDaJusta = {
  KeyE: [0, 'atacar'],
  KeyR: [0, 'defender'],
  KeyN: [1, 'atacar'],
  KeyM: [1, 'defender'],
  Period: [1, 'atacar'],
  Slash: [1, 'defender'],
  IntlRo: [1, 'defender'],
  ControlRight: [1, 'atacar'],
  ShiftRight: [1, 'defender'],
  Numpad1: [1, 'atacar'],
  Numpad2: [1, 'defender'],
}
export const teclasDaJusta = [
  { pistas: 'W A S D', atacar: 'E', defender: 'R' },
  { pistas: '← ↑ ↓ →', atacar: 'N', defender: 'M', outras: 'também valem o ponto (atacar) e o ; ou / (defender), o Ctrl e o Shift da direita e o 1 e o 2 do teclado numérico' },
]

// As cores (8-bit): os dois cavaleiros (o azul e o vermelho do duelo), as 4 pistas e o cenário de dia e de noite
export const coresDaJusta = {
  cavaleiros: [
    { nome: 'Jogador 1', manto: '#3b7dd8', claro: '#7fb5ff', escuro: '#1d4583', pluma: '#7fd7ff' },
    { nome: 'Jogador 2', manto: '#d8473b', claro: '#ff8f7f', escuro: '#83241d', pluma: '#ffb35a' },
  ],
  pistas: ['#5cc85a', '#7fb5ff', '#ffd43b', '#ff8f7f'],
  contorno: '#20202a',
  armadura: '#c8ccd8',
  armaduraEscura: '#8a90a3',
  cavalo: '#8a5a32',
  cavaloEscuro: '#5c3a1f',
  lanca: '#e8d2a0',
  dia: { ceu: ['#7cc8ff', '#c8ecff'], montanha: '#7d8aa3', grama: '#5cc85a', gramaEscura: '#3f9a46', terra: '#a8743f', cerca: '#7a5230', placa: '#20202a' },
  noite: { ceu: ['#0b1440', '#2a3570'], montanha: '#3a425c', grama: '#2f7a3d', gramaEscura: '#215a2c', terra: '#6b4a2b', cerca: '#4a321d', placa: '#0b0e1c' },
  // Parte 39 (a justa mais bonita): o cenário do Planalto (morros, nuvens, a arquibancada com o público e o camarote do
  // rei), a madeira da moldura das pistas (como os painéis do jogo), a armadura que veste a base humanoide do Pablo, a
  // poeira, as faíscas e o número de força em pixel
  cenario: {
    dia: { morroLonge: '#8fc9a0', morro: '#5fae6a', castelo: '#9aa3b8', casteloEscuro: '#6b7488', nuvem: '#ffffff', nuvemSombra: '#d6e8f5', madeira: '#8a5a32', madeiraEscura: '#5c3a1f', madeiraClara: '#b07a48', poeira: '#d8b07a', pedrinha: '#8a6236', marcaNaTerra: '#93653a' },
    noite: { morroLonge: '#2c4a52', morro: '#24503a', castelo: '#3a4258', casteloEscuro: '#262c3e', nuvem: '#4a5578', nuvemSombra: '#353e5e', madeira: '#5c3d22', madeiraEscura: '#3a2614', madeiraClara: '#7a5230', poeira: '#8a7050', pedrinha: '#5a4024', marcaNaTerra: '#5f4428' },
  },
  toldo: ['#f4f0e0', '#c8423a'], // as listras do toldo do camarote
  roupasDoPublico: ['#c8423a', '#3b7dd8', '#f0b429', '#5cc85a', '#9a5ac8', '#e8e0d0', '#d87a3b', '#4aa8a0'],
  peles: ['#f2c9a0', '#d9a070', '#a8704a', '#6b4630'],
  rei: '#9a5ac8',
  tocha: ['#ffd43b', '#ff9f3a', '#ff6a3a'],
  // a moldura de madeira das pistas: o contorno, a madeira, o friso dourado e os pregos
  moldura: { contorno: '#20140a', madeira: '#6b4423', tabua: '#4a2e17', claro: '#8a5a2e', ouro: '#c8902f', ouroClaro: '#f0c060', ouroEscuro: '#7a5418', prego: '#f0e0a0', fundo: '#16110d', divisa: '#2e2318', plaquinha: '#3a2614' },
  // o que veste a base humanoide: o elmo e as luvas de aço, as botas; a roupa é a cor de cada jogador
  aco: { a: '#1b1a21', b: '#f4f6fb', c: '#d0d4e0', d: '#aab0c2', e: '#9198ad', f: '#626879', g: '#3a3e4c' },
  bota: { a: '#1b1a21', b: '#aab0c2', c: '#8a90a3', d: '#6b7186', e: '#5d6377', f: '#3a3e4c', g: '#2a2d38' },
  crina: '#3a2614',
  cavaloClaro: '#b07a48',
  faiscas: ['#fff6c8', '#ffd43b', '#ff9f3a'],
  dano: '#ff5a4a',
}

// Parte 39: os efeitos (ms e pixels do canvas): o tremor da tela no choque (mais forte quando a defesa quebra), as
// faíscas, os pedaços do escudo e da lança, a poeira da corrida e o pulo do número de força a cada acerto
export const efeitosDaJusta = {
  tremor: { ms: 380, forca: { defesaQuebrada: 4, ataqueContraAtaque: 3, defesaSegurou: 2, defesaContraDefesa: 1 } },
  clarao: 70,
  faiscas: { ms: 650, quantas: { defesaQuebrada: 26, ataqueContraAtaque: 20, defesaSegurou: 14, defesaContraDefesa: 10 } },
  pedacos: { ms: 800, quantos: 6 },
  poeira: { aCada: 70, dura: 520, nuvens: 7 },
  pulinhoDaForca: 160,
  numero: { escala: 2, escalaNoPulo: 3, alto: 11 },
}

// Onde fica cada coisa no canvas de 320 × 180: a arena em cima (o chão dos cavaleiros, as pontas de onde saem e o
// meio onde se chocam) e as pistas embaixo (a metade de cada jogador; as notas caem de "alto" até a "linha")
export const telaDaJusta = {
  largura: 320,
  altura: 180,
  chao: 78,
  pontas: [44, 276],
  meio: 160,
  encontro: 22, // no choque, cada cavaleiro para a esta distância do meio (as lanças se cruzam)
  pistas: { alto: 92, linha: 164, largura: 30, margem: 12, entreAsMetades: 16 },
}
