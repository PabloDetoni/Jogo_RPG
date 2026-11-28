import { numerosEditaveis, raizesDoBalanceamento } from '../dados/numerosEditaveis.js'
import { aplicarNumeros, retratoDosNumeros } from '../regras/balanceamentoPublicado.js'
import { supabase } from './cliente.js'

// Os números do código, guardados antes de qualquer número publicado entrar (a Administração compara com eles)
export const numerosDoCodigo = retratoDosNumeros(raizesDoBalanceamento, numerosEditaveis)

// O balanceamento publicado pela equipe (Parte 15): ao abrir o jogo, os números do banco entram por cima dos do código.
// Sem banco, sem nada publicado ou com número inválido, vale o do código. Nunca lança erro.
export let versaoPublicada = null

export async function carregarBalanceamentoPublicado() {
  if (!supabase) return { ok: false }
  try {
    const { data, error } = await supabase.rpc('balanceamento_atual')
    if (error || !data?.numeros) return { ok: false }
    const resultado = aplicarNumeros(raizesDoBalanceamento, data.numeros, numerosEditaveis)
    versaoPublicada = data.versao ?? null
    return { ok: true, versao: versaoPublicada, ...resultado }
  } catch {
    return { ok: false }
  }
}
