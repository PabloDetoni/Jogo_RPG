// CRIAÇÕES DA EQUIPE (Parte 15, aba Criação da Administração): item, equipamento, mob, personagem/NPC e som. Regras
// puras: a lista de efeitos prontos, a validação e o item do catálogo que uma criação aprovada vira.

export const tiposDeCriacao = [
  { id: 'item', nome: 'Item (consumível)' },
  { id: 'equipamento', nome: 'Equipamento' },
  { id: 'mob', nome: 'Mob' },
  { id: 'personagem', nome: 'Personagem ou NPC' },
  { id: 'som', nome: 'Som' },
]

// Os efeitos da lista pronta. "existe": o jogo já sabe fazer (a criação aprovada entra direto); os outros ficam
// marcados como "precisa de programação" (vão para o Claude). Os parâmetros viram campos na tela.
export const efeitosDaLista = [
  { id: 'nenhum', nome: 'Nenhum (material ou recurso)', existe: true, parametros: [] },
  { id: 'vida', nome: 'Curar vida (% da vida máxima)', existe: true, parametros: [{ id: 'porcento', nome: '%', min: 1, max: 100 }] },
  { id: 'mana', nome: 'Curar mana (% da mana máxima)', existe: true, parametros: [{ id: 'porcento', nome: '%', min: 1, max: 100 }] },
  { id: 'velocidade', nome: 'Andar mais rápido por X s', existe: true, parametros: [{ id: 'porcento', nome: '% mais rápido', min: 1, max: 100 }, { id: 'segundos', nome: 's', min: 1, max: 600 }] },
  { id: 'recarga', nome: 'Recargas mais rápidas por X s', existe: true, parametros: [{ id: 'porcento', nome: '% mais rápidas', min: 1, max: 90 }, { id: 'segundos', nome: 's', min: 1, max: 600 }] },
  { id: 'imunidade', nome: 'Imunidade a dano por X s', existe: false, parametros: [{ id: 'segundos', nome: 's', min: 1, max: 60 }] },
  { id: 'atributo', nome: 'Aumentar um atributo por X s', existe: false, parametros: [{ id: 'pontos', nome: 'pontos', min: 1, max: 100 }, { id: 'segundos', nome: 's', min: 1, max: 600 }] },
  { id: 'outro', nome: 'Outro (descrevo e precisa de programação)', existe: false, parametros: [] },
]

export const raridadesDaCriacao = ['comum', 'incomum', 'raro', 'especial']

// Parte 21: o mob e o NPC criados entram sozinhos no jogo, com um CORPO (que dá a animação padrão) e um COMPORTAMENTO
// de uma lista pronta (cada um copia a ficha de um mob que já existe e troca os números pelos do formulário)
export const corposDaCriacao = [
  // Parte 36: desenhado em 32 × 32 na base humanoide do Pablo, mexe como os heróis (as mãos e os pés soltos)
  { id: 'humanoide', nome: 'Humanoide (o corpo dos heróis: mãos e pés soltos)', tamanho: 34 },
  { id: 'quadrupede', nome: 'Quadrúpede (quatro patas: quica ao andar)', tamanho: 36 },
  { id: 'amorfo', nome: 'Amorfo, tipo slime (pula e treme como geleia)', tamanho: 30 },
]
export const comportamentosDeMob = [
  { id: 'lobo', nome: 'Como o lobo (persegue e morde)', base: 'lobo' },
  { id: 'atirador', nome: 'Atirador (fica longe e atira)', base: 'aranha' },
  { id: 'bando', nome: 'Bando (anda em grupo de 3)', base: 'lobo', bando: 2 },
  { id: 'pacifico', nome: 'Pacífico (foge, como o cervo)', base: 'cervo' },
  { id: 'tanqueLento', nome: 'Tanque lento (forte e devagar, como o javali)', base: 'javali' },
]
export const comportamentosDeNpc = [{ id: 'paradoComFala', nome: 'Parado com fala (fala quando o grupo chega perto)' }]

// O corpo e o comportamento da criação são da lista pronta?
export function corpoEComportamentoValidos(criacao) {
  const campos = criacao?.campos ?? {}
  const corpo = corposDaCriacao.some((c) => c.id === campos.corpo)
  if (criacao?.tipo === 'mob') return corpo && comportamentosDeMob.some((c) => c.id === campos.comportamento)
  if (criacao?.tipo === 'personagem') return corpo && comportamentosDeNpc.some((c) => c.id === campos.comportamento)
  return false
}

// Confere uma criação antes de enviar. Devolve { ok, erros: [texto], precisaProgramacao }.
export function validarCriacao(c) {
  const erros = []
  if (!tiposDeCriacao.some((t) => t.id === c?.tipo)) erros.push('Escolha o tipo.')
  const nome = (c?.nome ?? '').trim()
  if (nome.length < 2 || nome.length > 40) erros.push('O nome tem de 2 a 40 letras.')
  const descricao = (c?.descricao ?? '').trim()
  if (descricao.length < 3 || descricao.length > 600) erros.push('Descreva o que faz (de 3 a 600 letras).')
  if (c?.tipo === 'som' && !c?.temSom) erros.push('Envie o arquivo do som.')
  if (c?.tipo !== 'som' && !c?.temImagem) erros.push('Envie a imagem (PNG do Ateliê) ou desenhe no Ateliê e exporte.')
  const campos = c?.campos ?? {}
  const numero = (valor) => valor !== '' && valor !== undefined && Number.isFinite(Number(valor))
  if (c?.tipo === 'item' || c?.tipo === 'equipamento') {
    if (!numero(campos.peso) || Number(campos.peso) < 0) erros.push('O peso é um número (0 ou mais).')
    if (!numero(campos.preco) || Number(campos.preco) < 0) erros.push('O preço é um número (0 ou mais).')
  }
  if (c?.tipo === 'mob') {
    for (const [id, nomeDoCampo] of [
      ['vida', 'a vida'],
      ['dano', 'o dano'],
      ['velocidade', 'a velocidade'],
      ['xp', 'o XP'],
      ['ouro', 'o ouro'],
    ]) {
      if (!numero(campos[id]) || Number(campos[id]) < 0) erros.push(`Escreva ${nomeDoCampo} do mob.`)
    }
  }
  const efeito = efeitosDaLista.find((e) => e.id === (c?.efeito?.id ?? 'nenhum'))
  if (!efeito) erros.push('Escolha o efeito.')
  for (const p of efeito?.parametros ?? []) {
    const valor = Number(c?.efeito?.[p.id])
    if (!Number.isFinite(valor) || valor < p.min || valor > p.max) erros.push(`${efeito.nome}: ${p.nome} entre ${p.min} e ${p.max}.`)
  }
  // som e efeitos que o jogo ainda não sabe fazer precisam de programação; o mob e o NPC também, sem o corpo e o
  // comportamento da lista pronta (Parte 21)
  const precisaProgramacao = !efeito?.existe || c?.tipo === 'som' || (['mob', 'personagem'].includes(c?.tipo) && !corpoEComportamentoValidos(c))
  return { ok: erros.length === 0, erros, precisaProgramacao }
}

// O efeito da criação no formato dos itens do jogo (dados/itens.js), ou null
export function efeitoDoJogo(efeito) {
  if (!efeito || efeito.id === 'nenhum') return null
  if (efeito.id === 'vida' || efeito.id === 'mana') return { tipo: efeito.id, fracao: Number(efeito.porcento) / 100 }
  if (efeito.id === 'velocidade') return { tipo: 'velocidade', multiplicador: 1 + Number(efeito.porcento) / 100, ms: Number(efeito.segundos) * 1000 }
  if (efeito.id === 'recarga') return { tipo: 'recarga', multiplicador: 1 - Number(efeito.porcento) / 100, ms: Number(efeito.segundos) * 1000 }
  return null
}

// Uma criação aprovada (item ou equipamento) vira um item do catálogo. id: "criacao-<número>".
export function criacaoParaItem(criacao) {
  if (!criacao || !['item', 'equipamento'].includes(criacao.tipo)) return null
  const campos = criacao.campos ?? {}
  const efeito = efeitoDoJogo(criacao.efeito)
  const tipo = criacao.tipo === 'equipamento' ? 'equipamento' : efeito ? 'consumivel' : 'material'
  const item = {
    id: `criacao-${criacao.id}`,
    nome: String(criacao.nome).slice(0, 40),
    tipo,
    raridade: raridadesDaCriacao.includes(campos.raridade) ? campos.raridade : 'comum',
    peso: Math.max(0, Math.round(Number(campos.peso) || 0)),
    preco: Math.max(0, Math.round(Number(campos.preco) || 0)),
    cor: 0xb08cff,
    descricao: String(criacao.descricao).slice(0, 200),
    criadoPelaEquipe: true,
  }
  if (efeito) item.efeito = efeito
  if (criacao.imagem) item.imagem = criacao.imagem
  return item
}

// Um mob criado e aprovado vira a ficha de um mob do jogo (Parte 21): a do comportamento escolhido (lobo, aranha,
// javali ou cervo), com os números do formulário, o tamanho do corpo e, no bando, a matilha (de mobs iguais a ele).
// mobs: as fichas do jogo (dados/balanceamento.js, mundo.mobs). Devolve { id, nome, regiao, quantidade, corpo,
// imagem, ficha } ou null (sem corpo ou comportamento da lista).
export function criacaoParaMob(criacao, mobs) {
  if (criacao?.tipo !== 'mob' || !corpoEComportamentoValidos(criacao)) return null
  const campos = criacao.campos ?? {}
  const comportamento = comportamentosDeMob.find((c) => c.id === campos.comportamento)
  const corpo = corposDaCriacao.find((c) => c.id === campos.corpo)
  const base = mobs?.[comportamento.base]
  if (!base) return null
  const id = `criado${criacao.id}`
  const numero = (valor, padrao, min, max) => {
    const n = Number(valor)
    return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : padrao
  }
  const ficha = {
    ...base,
    nome: String(criacao.nome).slice(0, 40),
    vida: numero(campos.vida, base.vida, 1, 100000),
    dano: numero(campos.dano, base.dano ?? 0, 0, 10000),
    velocidade: numero(campos.velocidade, base.velocidade, 10, 600),
    xp: numero(campos.xp, base.xp, 0, 100000),
    ouro: numero(campos.ouro, base.ouro, 0, 100000),
    tamanho: corpo.tamanho,
    drops: [],
    criado: true,
    corpo: corpo.id,
  }
  delete ficha.matilha
  if (comportamento.bando) ficha.matilha = { lobos: comportamento.bando, distancia: 90, tipo: id }
  const regiao = ['facil', 'media', 'dificil'].includes(campos.regiao) ? campos.regiao : 'facil'
  return { id, nome: ficha.nome, regiao, quantidade: numero(campos.quantidade, 3, 1, 12), corpo: corpo.id, imagem: criacao.imagem ?? null, ficha }
}

// Um NPC criado e aprovado (Parte 21): fica parado perto da entrada da Floresta e fala (a descrição) quando o grupo
// chega perto. Devolve { id, nome, fala, corpo, imagem } ou null.
export function criacaoParaNpc(criacao) {
  if (criacao?.tipo !== 'personagem' || !corpoEComportamentoValidos(criacao)) return null
  return { id: `criado${criacao.id}`, nome: String(criacao.nome).slice(0, 40), fala: String(criacao.descricao).slice(0, 200), corpo: criacao.campos.corpo, imagem: criacao.imagem ?? null }
}

// A animação padrão de cada corpo num instante (Parte 21), para o desenho da criação: { dy (px), escalaX, escalaY,
// rotacao (radianos) }. fase: radianos que andam com o tempo; andando: anda agora.
export function poseDaCriacao(corpo, { fase = 0, andando = false } = {}) {
  const s = Math.sin(fase)
  if (corpo === 'amorfo') {
    // geleia: estica e achata sempre; andando, pula
    return { dy: andando ? -Math.max(0, s) * 8 : 0, escalaX: 1 - 0.1 * s, escalaY: 1 + 0.12 * s, rotacao: 0 }
  }
  if (corpo === 'quadrupede') {
    return andando ? { dy: -Math.abs(s) * 4, escalaX: 1 + 0.05 * Math.sin(fase * 2), escalaY: 1 - 0.05 * Math.sin(fase * 2), rotacao: s * 0.04 } : { dy: 0, escalaX: 1, escalaY: 1 + 0.02 * s, rotacao: 0 }
  }
  // humanoide: balança e inclina andando; parado, respira
  return andando ? { dy: -Math.abs(s) * 3, escalaX: 1, escalaY: 1, rotacao: s * 0.08 } : { dy: s > 0.6 ? -1 : 0, escalaX: 1, escalaY: 1, rotacao: 0 }
}
