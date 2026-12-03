// Partes 54 e 63: as contas da Preparação (a escolha de campeão no portão): quem fica em qual pedestal, se dá para
// começar (e o que falta) e as recomendações do jogo. Sem o navegador; a tela é telas/partida/Preparacao.jsx.
import { preparacao } from '../dados/balanceamento.js'
import { nomeDaClasse } from '../dados/classes.js'
import { itemDoCatalogo } from '../dados/itens.js'

// A ordem dos pedestais da arte (da esquerda para a direita, 0 a 4): o Líder no do meio (2), com a luz; os outros
// em volta, do mais perto para o mais longe do meio
const ordemDosOutros = [1, 3, 0, 4]

// Os heróis que aparecem: os permanentes (escolhem se vão e quem é o Líder) e os contratados temporários (vão sempre
// e nunca são Líder, RF29). "ficam": as classes que o jogador deixou no Reino (o Líder sempre vai).
export function lugaresNoPedestais({ permanentes = [], temporarios = [], lider, ficam = [] }) {
  const lista = [
    ...permanentes.map((p) => ({ classe: p.classe, nivel: p.nivel ?? 1, temporario: false })),
    ...temporarios.filter((t) => !permanentes.some((p) => p.classe === t.classe)).map((t) => ({ classe: t.classe, nivel: t.nivel ?? 1, temporario: true, protetor: t.protetor === true })),
  ].map((h) => ({ ...h, nome: nomeDaClasse(h.classe), lider: h.classe === lider && !h.temporario, vai: h.temporario || h.classe === lider || !ficam.includes(h.classe) }))
  let proximo = 0
  return lista.map((h) => ({ ...h, pedestal: h.lider ? 2 : ordemDosOutros[proximo++ % ordemDosOutros.length] }))
}
export { lugaresNoPedestais as lugaresNosPedestais }

// Dá para começar? Precisa de um Líder (um permanente que vai) e de ouro para a Caravana. O motivo diz o que falta.
export function prontoParaComecar({ herois, lider, viagem = { ok: true } }) {
  if (!lider || !herois.some((h) => h.lider)) return { ok: false, motivo: 'Escolha o Líder: clique num herói' }
  if (!viagem.ok) return { ok: false, motivo: `Caravana: ${viagem.motivo}` }
  return { ok: true, motivo: null }
}

// As recomendações (uma faixa pequena): levar um Sacerdote para curar, levar poções e o nível que as regiões pedem
export function recomendacoesDaPreparacao({ herois, levar = {}, mochila = [] }) {
  const indo = herois.filter((h) => h.vai)
  const lista = []
  const temSacerdote = herois.some((h) => h.classe === 'sacerdote')
  if (indo.length > 1 && !indo.some((h) => h.classe === 'sacerdote')) lista.push(temSacerdote ? 'leve o Sacerdote para curar o grupo' : 'contrate um Sacerdote na Guilda para curar o grupo')
  const ehPocao = (id) => itemDoCatalogo(id)?.efeito?.tipo === 'vida'
  const levandoPocao = Object.entries(levar).some(([id, q]) => q > 0 && ehPocao(id))
  if (!levandoPocao) lista.push(mochila.some((item) => ehPocao(item.id)) ? 'leve poções de vida (clique na carroça)' : 'compre poções de vida no Mercado')
  const maior = Math.max(1, ...indo.map((h) => h.nivel))
  const { media, dificil } = preparacao.niveisRecomendados
  if (maior < media) lista.push(`a região Média pede nível ${media} ou mais`)
  else if (maior < dificil) lista.push(`a região Difícil pede nível ${dificil} ou mais`)
  return lista
}
