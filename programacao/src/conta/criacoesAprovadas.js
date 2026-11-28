import { itens } from '../dados/itens.js'
import { ofertasFixas } from '../dados/mercado.js'
import { criacaoParaItem } from '../regras/criacoes.js'
import { supabase } from './cliente.js'

// As criações da equipe aprovadas na Administração (Parte 15): os itens e equipamentos entram no catálogo do jogo, e
// os consumíveis passam a ser vendidos no Mercado. Sem banco, nada muda. Nunca lança erro.
export async function carregarCriacoesAprovadas() {
  if (!supabase) return { ok: false, itens: 0 }
  try {
    const { data, error } = await supabase.rpc('criacoes_aprovadas')
    if (error || !Array.isArray(data)) return { ok: false, itens: 0 }
    let novos = 0
    for (const criacao of data) {
      const item = criacaoParaItem(criacao)
      if (!item || itens[item.id]) continue
      itens[item.id] = item
      if (item.tipo === 'consumivel' && !ofertasFixas.includes(item.id)) ofertasFixas.push(item.id)
      novos++
    }
    return { ok: true, itens: novos }
  } catch {
    return { ok: false, itens: 0 }
  }
}
