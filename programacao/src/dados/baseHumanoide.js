// A BASE HUMANOIDE do Pablo (adendo de 30/11/2026): a base de todos os humanoides do jogo (NPCs, cavaleiros da justa,
// criações humanoides). É a mesma imagem de documentacao/bases-do-atelie/base-humanoide.png (32 × 32, convertida pelo
// converter:arte com o brilho de volta), escrita aqui em letras para o código "vestir" sem carregar arquivo:
// a cabeça em bloco, o corpo pequeno, as duas mãos soltas dos lados e os dois pés soltos embaixo.
// Cada letra é um tom da base; quem veste troca o tom pela cor da parte (elmo, roupa, luva, bota), como o gerarNpcs.py.
export const baseHumanoide = {
  tamanho: 32,
  primeiraLinha: 10, // as linhas 0 a 9 são vazias
  linhas: [
    '...........aaaaaaaaaa...........',
    '..........aabbbbbbbcaa..........',
    '..........abbcccccccda..........',
    '..........abceeeeeeefa..........',
    '..........aceeeeeeeefa..........',
    '..........aceeeeeeeefa..........',
    '..........aceeeeeeeefa..........',
    '..........aceeeeeeeefa..........',
    '..........aceeeeeeeefa..........',
    '..........aaffffffffaa..........',
    '...........aaaaaaaaaa...........',
    '................................',
    '.......aaa...aaaaaa...aaa.......',
    '......abcda.abccccda.abcda......',
    '......acefa.aceeeefa.acefa......',
    '.......aaa..aeffffga..aaa.......',
    '.............aaaaaa.............',
    '................................',
    '..........aaaa....aaaa..........',
    '.........abccda..abccda.........',
    '.........aceefa..aceefa.........',
    '..........aaaa....aaaa..........',
  ],
  // os tons da base do Pablo (a = contorno ... g = o mais escuro)
  cores: { a: '#1b1a21', b: '#c2c4d1', c: '#a1a3b2', d: '#868999', e: '#7b7e8e', f: '#5c5e6d', g: '#3a3a44' },
  // onde fica cada parte (x, y, largura, altura na base 32 × 32)
  partes: {
    cabeca: { x: 10, y: 10, w: 12, h: 11 },
    corpo: { x: 12, y: 22, w: 8, h: 5 },
    maoDeTras: { x: 6, y: 22, w: 5, h: 4 },
    maoDaFrente: { x: 21, y: 22, w: 5, h: 4 },
    pes: { x: 9, y: 28, w: 14, h: 4 },
  },
}

// A parte da base em que fica o pixel (x, y), ou null
export function parteDaBase(x, y, base = baseHumanoide) {
  for (const [nome, r] of Object.entries(base.partes)) if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return nome
  return null
}
