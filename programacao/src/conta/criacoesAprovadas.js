import { mundo } from '../dados/balanceamento.js'
import { criacoesNoJogo } from '../dados/criacoesNoJogo.js'
import { itens } from '../dados/itens.js'
import { ofertasFixas } from '../dados/mercado.js'
import { floresta } from '../dados/mundo/floresta.js'
import { criacaoParaItem, criacaoParaMob, criacaoParaNpc } from '../regras/criacoes.js'
import { supabase } from './cliente.js'

// As criações da equipe aprovadas na Administração (Parte 15): os itens e equipamentos entram no catálogo do jogo, e
// os consumíveis passam a ser vendidos no Mercado. Parte 21: os mobs entram nas fichas e na população da região
// escolhida (nascem a cada partida, com o desenho e o comportamento escolhidos) e os NPCs ficam perto da entrada da
// Floresta (dados/criacoesNoJogo.js). Sem banco, nada muda. Nunca lança erro.
// No npm run dev, os roteiros podem pôr criações de teste no navegador (localStorage "criacoesDeTeste").

const enderecoDaImagem = (caminho) => {
  if (!caminho) return null
  if (/^(https?:|data:|\/)/.test(caminho)) return caminho
  return supabase?.storage.from('administracao').getPublicUrl(caminho).data.publicUrl ?? null
}

export function registrarCriacoes(lista) {
  let novos = 0
  for (const criacao of lista) {
    const item = criacaoParaItem(criacao)
    if (item && !itens[item.id]) {
      itens[item.id] = item
      if (item.tipo === 'consumivel' && !ofertasFixas.includes(item.id)) ofertasFixas.push(item.id)
      novos++
      continue
    }
    const mob = criacaoParaMob(criacao, mundo.mobs)
    if (mob && !mundo.mobs[mob.id]) {
      mundo.mobs[mob.id] = mob.ficha
      floresta.populacao[mob.regiao] = { ...(floresta.populacao[mob.regiao] ?? {}), [mob.id]: mob.quantidade }
      criacoesNoJogo.mobs.push({ id: mob.id, nome: mob.nome, imagem: enderecoDaImagem(mob.imagem), corpo: mob.corpo })
      novos++
      continue
    }
    const npc = criacaoParaNpc(criacao)
    if (npc && !criacoesNoJogo.npcs.some((um) => um.id === npc.id)) {
      criacoesNoJogo.npcs.push({ ...npc, imagem: enderecoDaImagem(npc.imagem) })
      novos++
    }
  }
  return novos
}

export async function carregarCriacoesAprovadas() {
  let novos = 0
  if (import.meta.env.DEV) {
    try {
      novos += registrarCriacoes(JSON.parse(globalThis.localStorage?.getItem('criacoesDeTeste') ?? '[]'))
    } catch {
      // criações de teste estragadas: ficam de fora
    }
  }
  if (!supabase) return { ok: false, itens: novos }
  try {
    const { data, error } = await supabase.rpc('criacoes_aprovadas')
    if (error || !Array.isArray(data)) return { ok: false, itens: novos }
    novos += registrarCriacoes(data)
    return { ok: true, itens: novos }
  } catch {
    return { ok: false, itens: novos }
  }
}
