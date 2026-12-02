// Cores do minimapa (Fase 3, RF40): a dificuldade de cada região descoberta, da segura (verde-claro) ao domínio do Boss
// (vermelho). Valem para qualquer bioma. Só desenho: trocar aqui não muda nenhuma regra.
export const coresDaDificuldade = {
  segura: '#8be078',
  facil: '#3fae4e',
  media: '#d8c13c',
  dificil: '#e07b39',
  boss: '#d64545',
}

export const coresDoMinimapa = {
  escuro: '#0b1410', // ainda não descoberto
  mata: '#24452b', // mata fechada já vista
  // Floresta em leque (Parte 19): o mar em volta (aparece desde o começo, com o contorno do leque) e os rios
  mar: '#1c5f92',
  rio: '#3fb6e0',
  // Parte 23 (o mapa como papel, como no Minecraft): o formato inteiro aparece desde o começo, em papel; o interior
  // (regiões, rios, matas) só onde o grupo passou. A cadeia de montanhas também aparece sempre.
  papel: '#e9dcb4',
  montanha: '#8d8f9c',
  lider: '#ffffff',
  aliado: '#9fd8ff',
  rastro: 'rgba(255, 244, 214, 0.85)', // Parte 49: o caminho que o grupo já fez (pontinhos claros)
  vista: 'rgba(255, 255, 255, 0.55)', // o pedaço que aparece na tela
}
