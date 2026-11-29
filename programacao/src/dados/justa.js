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
  { pistas: '← ↑ ↓ →', atacar: '. (ponto)', defender: '; ou / (a tecla depois do ponto)', outras: 'também valem o Ctrl e o Shift da direita e o 1 e o 2 do teclado numérico' },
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
}

// Onde fica cada coisa no canvas de 320 × 180: a arena em cima (o chão dos cavaleiros, as pontas de onde saem e o
// meio onde se chocam) e as pistas embaixo (a metade de cada jogador; as notas caem de "alto" até a "linha")
export const telaDaJusta = {
  largura: 320,
  altura: 180,
  chao: 78,
  pontas: [44, 276],
  meio: 160,
  pistas: { alto: 92, linha: 164, largura: 30, margem: 12, entreAsMetades: 16 },
}
