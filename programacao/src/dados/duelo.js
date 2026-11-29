// O DUELO para 2 jogadores no mesmo aparelho (Parte 27, 29/11/2026; o extra "Multiplayer local" da especificação).
// Minijogo do Planalto, 8-bit, visto de lado. Só diversão: não dá XP nem ouro, não entra no ranking e não gasta rodada
// do dia. PROVISÓRIO – os números podem mudar com o grupo. As regras ficam em regras/duelo.js; a tela, em
// telas/partida/Duelo.jsx. Medidas em pixels do canvas (320 × 180) e tempos em ms.

export const duelo = {
  tela: { largura: 320, altura: 180, chao: 150, margem: 14 },
  lutador: { largura: 12, alturaEmPe: 26, alturaAgachado: 15, velocidade: 92, velocidadeDefendendo: 52 },
  pulo: { velocidade: 300, gravidade: 900 },
  // dois toques rápidos para o mesmo lado: o dash (para a frente dá um golpe se encostar no outro)
  dash: { velocidade: 330, ms: 170, janela: 260, recarga: 520 },
  golpeDoDash: { dano: 7, empurrao: 140 },
  // o poder: tocar solta o normal; segurar "msParaCarregar" solta o carregado, que quebra a defesa e atordoa
  poder: { velocidade: 210, dano: 10, raio: 4, altura: 20, recarga: 480 }, // passa por cima de quem está agachado
  poderCarregado: { msParaCarregar: 650, velocidade: 175, dano: 22, raio: 7, altura: 14, atordoa: 650 },
  defesa: { empurrao: 40 }, // segurando para trás: o poder normal e o dash não machucam
  vidaMaxima: 100,
  rodadasParaVencer: 2, // melhor de 3
  msDaContagem: 1300,
  msEntreRodadas: 1800,
  msDoPiscar: 180, // o lutador pisca quando apanha
}

// As teclas no computador (o mesmo teclado): KeyboardEvent.code → [jogador, botão]
export const teclasDoDuelo = {
  KeyA: [0, 'esquerda'],
  KeyD: [0, 'direita'],
  KeyW: [0, 'cima'],
  KeyS: [0, 'baixo'],
  KeyF: [0, 'poder'],
  ArrowLeft: [1, 'esquerda'],
  ArrowRight: [1, 'direita'],
  ArrowUp: [1, 'cima'],
  ArrowDown: [1, 'baixo'],
  KeyL: [1, 'poder'],
}

// As cores dos dois lutadores (8-bit) e do cenário de dia e de noite (o tema: claro = dia, escuro = noite)
export const coresDoDuelo = {
  lutadores: [
    { nome: 'Jogador 1', corpo: '#3b7dd8', claro: '#7fb5ff', escuro: '#1d4583', poder: '#7fd7ff' },
    { nome: 'Jogador 2', corpo: '#d8473b', claro: '#ff8f7f', escuro: '#83241d', poder: '#ffb35a' },
  ],
  contorno: '#20202a',
  pele: '#f2c79a',
  dia: { ceu: ['#7cc8ff', '#c8ecff'], montanha: '#7d8aa3', montanhaClara: '#a7b2c7', grama: '#5cc85a', gramaEscura: '#3f9a46', terra: '#a8743f', terraEscura: '#7a5230', nuvem: '#ffffff' },
  noite: { ceu: ['#0b1440', '#2a3570'], montanha: '#3a425c', montanhaClara: '#525c7a', grama: '#2f7a3d', gramaEscura: '#215a2c', terra: '#6b4a2b', terraEscura: '#4a321d', nuvem: '#9aa4c8', estrela: '#fff6c8', lua: '#f4f0d8' },
}
