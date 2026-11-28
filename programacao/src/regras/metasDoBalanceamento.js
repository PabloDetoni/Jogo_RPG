import { mundo } from '../dados/balanceamento.js'
import { floresta } from '../dados/mundo/floresta.js'
import { membroComAtributos } from './grupoDaPartida.js'
import { fichaDoMob } from './mobs.js'
import { atributosNoNivel, bandoDaRegiao, mobsDaRegiao, mobsDoAcampamento, simularLuta } from './simulador.js'
import { xpParaSubir } from './xp.js'

// As metas do balanceamento (Parte 8) como dados, para a aba Balanceamento da Administração (Parte 15) mostrar cada uma
// em verde ou vermelho na hora em que um número muda. As mesmas metas são testes em metasDoBalanceamento.test.js.
// Cada meta: { id, regiao, texto, conferir() → boolean }. Lê os números de agora (os do código ou os editados).
const personagem = (classe, nivel) => membroComAtributos(classe, atributosNoNivel(classe, nivel), nivel)
const grupo = (classes, nivel) => classes.map((classe) => personagem(classe, nivel))
const mobs = (tipo, regiao, n) => Array.from({ length: n }, () => mobsDaRegiao(regiao).find((mob) => mob.tipo === tipo))
const quatro = ['guerreiro', 'mago', 'sacerdote', 'tanque']
const cinco = [...quatro, 'arqueiro']
const todas = ['guerreiro', 'mago', 'tanque', 'sacerdote', 'arqueiro']

export const metasDoBalanceamento = [
  {
    id: 'loboSozinho',
    regiao: 'Fácil',
    texto: 'Sozinho no nível 1, vence UM lobo com dificuldade (perde pelo menos 40% da vida)',
    conferir: () =>
      ['guerreiro', 'tanque'].every((classe) => {
        const eu = personagem(classe, 1)
        const luta = simularLuta([eu], mobs('lobo', 'facil', 1))
        return luta.venceu && luta.membros[0].vidaNoFim / eu.vidaMaxima <= 0.6
      }),
  },
  { id: 'doisLobos', regiao: 'Fácil', texto: 'Sozinho no nível 1, dois lobos ao mesmo tempo o derrubam', conferir: () => ['guerreiro', 'tanque'].every((c) => !simularLuta([personagem(c, 1)], mobs('lobo', 'facil', 2)).venceu) },
  {
    id: 'alfa',
    regiao: 'Fácil',
    texto: 'O Lobo Alfa ganha do nível 1; no nível 6, o Guerreiro vence o Alfa',
    conferir: () => !simularLuta([personagem('guerreiro', 1)], mobs('loboAlfa', 'facil', 1)).venceu && simularLuta([personagem('guerreiro', 6)], mobs('loboAlfa', 'facil', 1)).venceu,
  },
  {
    id: 'fugirDaFacil',
    regiao: 'Fácil',
    texto: 'Dá para fugir: os mobs da Fácil são mais lentos que o Líder do começo',
    conferir: () => {
      const maisLento = Math.min(...todas.map((c) => personagem(c, 1).velocidade))
      return Object.keys(floresta.populacao.facil).every((tipo) => fichaDoMob(tipo, 'facil').velocidade < maisLento)
    },
  },
  {
    id: 'mediaSozinho',
    regiao: 'Média',
    texto: 'Sozinho no nível 1, perde a luta padrão da Média (3 mobs) em menos de 20 s',
    conferir: () =>
      ['guerreiro', 'tanque'].every((c) => {
        const luta = simularLuta([personagem(c, 1)], bandoDaRegiao('media', 3))
        return !luta.venceu && luta.segundos < 20
      }),
  },
  {
    id: 'acampamento7',
    regiao: 'Média',
    texto: 'O acampamento (grupo de 4, nível 7) cai derrubando o xamã primeiro; sem isso, perde ou demora muito',
    conferir: () => {
      const g = grupo(quatro, 7)
      const com = simularLuta(g, mobsDoAcampamento('acampamentoDoRiacho'), { prioridade: true })
      const sem = simularLuta(g, mobsDoAcampamento('acampamentoDoRiacho'), { prioridade: false })
      return com.venceu && (!sem.venceu || (sem.segundos > com.segundos * 1.5 && sem.membros.some((m) => m.caiuEm !== null)))
    },
  },
  {
    id: 'acampamento3',
    regiao: 'Média',
    texto: 'O acampamento é demais para um grupo no nível 3',
    conferir: () => !simularLuta(grupo(quatro, 3), mobsDoAcampamento('acampamentoDoRiacho'), { prioridade: true }).venceu,
  },
  {
    id: 'dificil',
    regiao: 'Difícil',
    texto: 'A luta padrão da Difícil: o grupo de 5 no nível 16 vence; no 11, não',
    conferir: () => simularLuta(grupo(cinco, 16), bandoDaRegiao('dificil', 3)).venceu && !simularLuta(grupo(cinco, 11), bandoDaRegiao('dificil', 3)).venceu,
  },
  {
    id: 'forte',
    regiao: 'Difícil',
    texto: 'O forte é para o fim da faixa: cada parte cai para o grupo de 5 no nível 28; no 16, nenhuma',
    conferir: () =>
      ['portao', 'patio', 'torre'].every((parte) => {
        const leva = mobsDoAcampamento('forteGoblin', parte)
        return simularLuta(grupo(cinco, 28), leva, { prioridade: true }).venceu && !simularLuta(grupo(cinco, 16), leva, { prioridade: true }).venceu
      }),
  },
  {
    id: 'ogro',
    regiao: 'Ogro',
    texto: 'O Ogro: o grupo de 5 no nível 30 vence; no 26, não; o nível 1 perde em menos de 15 s',
    conferir: () => {
      const n1 = simularLuta([personagem('guerreiro', 1)], mobsDaRegiao('boss'))
      return simularLuta(grupo(cinco, 30), mobsDaRegiao('boss')).venceu && !simularLuta(grupo(cinco, 26), mobsDaRegiao('boss')).venceu && !n1.venceu && n1.segundos < 15
    },
  },
  {
    id: 'xpDoComeco',
    regiao: 'XP',
    texto: 'Do nível 1 para o 2 com 4 a 10 lobos',
    conferir: () => {
      const razao = xpParaSubir(1) / fichaDoMob('lobo', 'facil').xp
      return razao >= 4 && razao <= 10
    },
  },
  {
    id: 'xpCresce',
    regiao: 'XP',
    texto: 'O XP de um mob cresce com a região; os animais pacíficos dão XP quase zero',
    conferir: () =>
      fichaDoMob('lobo', 'media').xp > fichaDoMob('lobo', 'facil').xp * 2 &&
      fichaDoMob('lobo', 'dificil').xp > fichaDoMob('lobo', 'media').xp &&
      Object.entries(mundo.mobs).every(([tipo, ficha]) => ficha.hostil !== false || fichaDoMob(tipo, 'neutra').xp <= 1),
  },
]

// Todas de uma vez: [{ id, regiao, texto, ok }] (uma meta que quebra com um número absurdo conta como vermelha)
export function conferirMetas() {
  const tentar = (conferir) => {
    try {
      return Boolean(conferir())
    } catch {
      return false
    }
  }
  return metasDoBalanceamento.map(({ id, regiao, texto, conferir }) => ({ id, regiao, texto, ok: tentar(conferir) }))
}
