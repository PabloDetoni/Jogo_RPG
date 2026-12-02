// O PAINEL DA ADMINISTRAÇÃO MAIS FUNCIONAL (Parte 51). As regras puras: a frase de cada gráfico (o que ele diz, em
// português de gente) e os alertas do topo (o que a equipe precisa olhar agora). A ideia vem de como os painéis de
// jogos de verdade fazem: os números de todo dia no topo, cada gráfico leva a uma decisão (o funil mostra onde o jogador
// desiste; o mapa das mortes, onde o jogo está difícil demais) e o que pede ação aparece primeiro.
// itens: [{ nome, valor }] do maior para o menor (como o painel monta).
const pct = (parte, total) => Math.round((100 * parte) / Math.max(1, total))
const soma = (itens) => itens.reduce((s, i) => s + (Number(i.valor) || 0), 0)

// Os limites dos alertas (de propósito, poucos: alerta demais vira barulho)
export const limitesDosAlertas = {
  mobQueDerrubaDemais: 40, // % das quedas num mob só
  regiaoQueDerrubaDemais: 50, // % das quedas numa região só
  derrotasDemais: 35, // % das partidas em Derrota
  novosQueNaoJogam: 50, // % dos novos que jogam a 1ª partida (abaixo disto, alerta)
  minimoDePartidas: 8, // com menos partidas no período, os alertas de balanceamento não dizem nada
}

export function fraseDosLideres(itens) {
  const total = soma(itens)
  if (!total) return null
  const [primeiro] = itens
  return `${primeiro.nome} é o Líder mais escolhido: ${pct(primeiro.valor, total)}% das partidas.`
}

export function fraseDosResultados(partes) {
  const total = soma(partes)
  if (!total) return null
  const valor = (nome) => partes.filter((p) => nome.includes(p.id)).reduce((s, p) => s + p.valor, 0)
  return `${pct(valor(['grandeVitoria', 'vitoria']), total)}% das partidas acabam em vitória e ${pct(valor(['derrota']), total)}% em Derrota.`
}

export function fraseDeQuemDerruba(itens) {
  const total = soma(itens)
  if (!total) return null
  const [primeiro] = itens
  const parte = pct(primeiro.valor, total)
  return parte >= 50 ? `A maioria das quedas é culpa do ${primeiro.nome}: ${parte}%.` : `Quem mais derruba o grupo é o ${primeiro.nome}: ${parte}% das quedas.`
}

export function fraseDeOndeCaem(itens) {
  const total = soma(itens)
  if (!total) return null
  const [primeiro] = itens
  const parte = pct(primeiro.valor, total)
  return parte >= 50 ? `A maioria cai em ${primeiro.nome}: ${parte}% das quedas.` : `Onde mais se cai: ${primeiro.nome}, com ${parte}% das quedas.`
}

// partidasPorDia: [{ dia (rótulo), partidas }]
export function fraseDasPartidasPorDia(dias) {
  if (!dias.length) return null
  const total = dias.reduce((s, d) => s + (Number(d.partidas) || 0), 0)
  const melhor = dias.reduce((a, b) => ((Number(b.partidas) || 0) > (Number(a.partidas) || 0) ? b : a))
  const media = Math.round((10 * total) / dias.length) / 10
  return `Em média, ${String(media).replace('.', ',')} partidas por dia; o melhor dia foi ${melhor.rotulo} (${melhor.partidas}).`
}

// valores por semana (o mais novo por último)
export function fraseDaTendencia(valores, { nome, unidade = '' }) {
  const lista = valores.map((v) => Number(v) || 0)
  if (!lista.length) return null
  const ultimo = lista.at(-1)
  if (lista.length < 2) return `${nome}: ${ultimo}${unidade} nesta semana.`
  const antes = lista.at(-2)
  const mudou = antes ? Math.round((100 * (ultimo - antes)) / antes) : 0
  const rumo = Math.abs(mudou) < 5 ? 'quase igual à semana anterior' : mudou > 0 ? `${mudou}% a mais que na semana anterior` : `${-mudou}% a menos que na semana anterior`
  return `${nome}: ${String(ultimo).replace('.', ',')}${unidade} nesta semana, ${rumo}.`
}

// economia: [{ ganho, gasto }]
export function fraseDaEconomia(economia) {
  if (!economia.length) return null
  const ganho = economia.reduce((s, d) => s + (Number(d.ganho) || 0), 0)
  const gasto = economia.reduce((s, d) => s + (Number(d.gasto) || 0), 0)
  if (!ganho && !gasto) return null
  const sobra = ganho - gasto
  return sobra >= 0
    ? `Entrou ${ganho} de ouro nas partidas e saiu ${gasto} no Reino: os jogadores estão juntando ouro (+${sobra}).`
    : `Saiu mais ouro no Reino (${gasto}) do que entrou nas partidas (${ganho}): os jogadores estão gastando o que tinham.`
}

export function fraseDosItens(itens) {
  const total = soma(itens)
  if (!total) return null
  return `O mais comprado é ${itens[0].nome}: ${pct(itens[0].valor, total)}% das compras.`
}

// passos: [{ nome, valor }] na ordem do funil (o 1º é o total)
export function fraseDoFunil(passos) {
  const total = passos[0]?.valor ?? 0
  if (!total) return null
  const [, um, , voltaram] = passos
  return `${pct(um?.valor ?? 0, total)}% dos novos jogam a 1ª partida e ${pct(voltaram?.valor ?? 0, total)}% voltam noutro dia.`
}

// Os alertas do topo: o que a equipe precisa olhar agora, do mais urgente para o menos. Cada um diz o que é e para
// onde ir (a aba da Administração). resumo e series: os do banco (adm_painel_resumo e adm_painel_series).
// listas: { derrubados, quedas, resultados, funil } já montadas pelo painel.
export function alertasDoPainel(resumo = {}, listas = {}, limites = limitesDosAlertas) {
  const alertas = []
  const pendentes = Number(resumo.criacoesPendentes) || 0
  if (pendentes > 0) alertas.push({ id: 'criacoes', nivel: 'alto', texto: `${pendentes} ${pendentes === 1 ? 'criação espera' : 'criações esperam'} a aprovação da equipe.`, aba: 'criacoes', botao: 'Ver as criações' })
  const vencendo = Number(resumo.punicoesVencendo) || 0
  if (vencendo > 0) alertas.push({ id: 'punicoes', nivel: 'medio', texto: `${vencendo} ${vencendo === 1 ? 'punição vence' : 'punições vencem'} nos próximos 3 dias.`, aba: 'jogadores', botao: 'Ver os jogadores' })
  const partidas = soma(listas.resultados ?? [])
  if (partidas >= limites.minimoDePartidas) {
    const quedas = soma(listas.derrubados ?? [])
    const mob = listas.derrubados?.[0]
    if (mob && quedas >= 5 && pct(mob.valor, quedas) >= limites.mobQueDerrubaDemais) {
      alertas.push({ id: 'mob', nivel: 'medio', texto: `O ${mob.nome} derrubou o grupo em ${pct(mob.valor, quedas)}% das quedas: vale olhar a ficha dele no Balanceamento.`, aba: 'balanceamento', botao: 'Abrir o Balanceamento' })
    }
    const quedasPorRegiao = soma(listas.quedas ?? [])
    const regiao = listas.quedas?.[0]
    if (regiao && quedasPorRegiao >= 5 && pct(regiao.valor, quedasPorRegiao) >= limites.regiaoQueDerrubaDemais) {
      alertas.push({ id: 'regiao', nivel: 'medio', texto: `${pct(regiao.valor, quedasPorRegiao)}% das quedas acontecem em ${regiao.nome}: a região pode estar difícil demais.`, aba: 'balanceamento', botao: 'Abrir o Balanceamento' })
    }
    const derrotas = (listas.resultados ?? []).find((p) => p.id === 'derrota')?.valor ?? 0
    if (pct(derrotas, partidas) >= limites.derrotasDemais) {
      alertas.push({ id: 'derrotas', nivel: 'medio', texto: `${pct(derrotas, partidas)}% das partidas acabam em Derrota: o jogo pode estar difícil demais.`, aba: 'balanceamento', botao: 'Abrir o Balanceamento' })
    }
  }
  const funil = listas.funil ?? []
  const novos = funil[0]?.valor ?? 0
  if (novos >= 4 && pct(funil[1]?.valor ?? 0, novos) < limites.novosQueNaoJogam) {
    alertas.push({ id: 'novos', nivel: 'medio', texto: `Só ${pct(funil[1]?.valor ?? 0, novos)}% dos jogadores novos jogam a 1ª partida: algo no começo pode estar confuso.`, aba: 'jogadores', botao: 'Ver os jogadores' })
  }
  return alertas
}
