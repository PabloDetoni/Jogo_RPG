// ADMINISTRAÇÃO (Parte 15, 28/11/2026): as decisões puras. A segurança de verdade fica no banco
// (supabase/006_administracao.sql): aqui só o que a tela precisa saber para mostrar, desativar e explicar.

export const papeisDaEquipe = ['dono', 'adm']

// A conta tem papel na equipe? (vê "Jogar normalmente" ou "Entrar como dev" no login)
export function ehDaEquipe(papel) {
  return papeisDaEquipe.includes(papel)
}

// O que cada papel faz. O dono faz tudo; o ADM, tudo menos mexer na equipe (dar e tirar ADM, títulos) e punir ou
// corrigir alguém da equipe. Devolve { ok, motivo } (o motivo vai no botão desativado).
export function podeFazer(meuPapel, acao, papelDoAlvo = null) {
  if (!ehDaEquipe(meuPapel)) return { ok: false, motivo: 'Só para a equipe.' }
  if (papelDoAlvo === 'dono' && acao !== 'ver') return { ok: false, motivo: 'Ninguém mexe na conta do dono.' }
  const soDono = ['darAdm', 'tirarAdm', 'mudarTitulo']
  if (soDono.includes(acao) && meuPapel !== 'dono') return { ok: false, motivo: 'Só o dono mexe na equipe.' }
  if (['punir', 'corrigir'].includes(acao) && papelDoAlvo === 'adm' && meuPapel !== 'dono') return { ok: false, motivo: 'Só o dono pune ou corrige um ADM.' }
  return { ok: true, motivo: null }
}

// O título (só o dono define): 1 a 24 letras, com acentos, espaços e alguns sinais
export function validarTitulo(titulo) {
  const limpo = typeof titulo === 'string' ? titulo.trim().replace(/\s+/g, ' ') : ''
  if (!limpo) return { ok: false, titulo: '', motivo: 'Escreva o título.' }
  if (limpo.length > 24) return { ok: false, titulo: limpo, motivo: 'No máximo 24 letras.' }
  if (!/^[\p{L}\p{N} _.'!-]+$/u.test(limpo)) return { ok: false, titulo: limpo, motivo: 'Use letras, números, espaço e . _ \' ! -' }
  return { ok: true, titulo: limpo, motivo: null }
}

// O nome com o título e a marca de ADM ("Pitufo · ADM Pitufo"): o ranking, o perfil e a Administração mostram assim
export function nomeComTitulo({ apelido, titulo, adm }) {
  if (!adm) return { apelido, marca: null }
  return { apelido, marca: titulo ? `ADM · ${titulo}` : 'ADM' }
}

// Os prazos da suspensão (em dias); "outro" vem do campo
export const prazosDaSuspensao = [
  { id: '1', nome: '1 dia', dias: 1 },
  { id: '7', nome: '7 dias', dias: 7 },
  { id: '30', nome: '30 dias', dias: 30 },
  { id: 'outro', nome: 'Outro', dias: null },
]

export function diasDaSuspensao(opcao, outro) {
  const prazo = prazosDaSuspensao.find((p) => p.id === opcao)
  const dias = prazo?.dias ?? Number.parseInt(outro, 10)
  return Number.isInteger(dias) && dias >= 1 && dias <= 3650 ? dias : null
}

// A punição de agora, para quem tenta entrar: "Conta suspensa até 05/12/2026, 14:00. Motivo: ..."
export function mensagemDaPunicao(punicao, formatarData = (data) => data.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })) {
  if (!punicao?.tipo) return null
  const motivo = punicao.motivo ? ` Motivo: ${punicao.motivo}` : ''
  if (punicao.tipo === 'banimento') return `Esta conta foi banida.${motivo} Para pedir revisão, fale com a equipe do jogo.`
  const ate = punicao.ate ? new Date(punicao.ate) : null
  const quando = ate && !Number.isNaN(ate.getTime()) ? ` até ${formatarData(ate)}` : ''
  return `Esta conta está suspensa${quando}.${motivo}`
}

// ---------- Corrigir um save (Jogadores) ----------

// O que dá para corrigir: o ouro, o nível de cada personagem e a quantidade de cada item da Mochila
export function aplicarCorrecao(progresso, { ouro, niveis = {}, itens = {} }) {
  const novo = structuredClone(progresso)
  if (Number.isFinite(ouro)) novo.ouro = Math.max(0, Math.round(ouro))
  novo.personagens = (novo.personagens ?? []).map((personagem) =>
    Number.isFinite(niveis[personagem.classe]) ? { ...personagem, nivel: Math.min(100, Math.max(1, Math.round(niveis[personagem.classe]))), xp: 0 } : personagem,
  )
  // a Mochila do Reino é uma lista de { id, quantidade }
  const mochila = new Map((Array.isArray(novo.mochila) ? novo.mochila : []).map((item) => [item.id, item.quantidade]))
  for (const [id, quantidade] of Object.entries(itens)) {
    if (!Number.isFinite(quantidade)) continue
    const q = Math.max(0, Math.round(quantidade))
    if (q === 0) mochila.delete(id)
    else mochila.set(id, q)
  }
  novo.mochila = [...mochila].map(([id, quantidade]) => ({ id, quantidade }))
  return novo
}

const quantidadeNaMochila = (progresso, id) => (Array.isArray(progresso.mochila) ? progresso.mochila : []).find((item) => item.id === id)?.quantidade ?? 0

// O "antes → depois" do que mudou (vai para o registro e para a tela de confirmação)
export function resumoDaCorrecao(antes, depois) {
  const a = {}
  const d = {}
  if ((antes.ouro ?? 0) !== (depois.ouro ?? 0)) {
    a.ouro = antes.ouro ?? 0
    d.ouro = depois.ouro ?? 0
  }
  for (const personagem of depois.personagens ?? []) {
    const velho = (antes.personagens ?? []).find((p) => p.classe === personagem.classe)
    if (velho && velho.nivel !== personagem.nivel) {
      a[`nível ${personagem.classe}`] = velho.nivel
      d[`nível ${personagem.classe}`] = personagem.nivel
    }
  }
  const ids = new Set([...(antes.mochila ?? []), ...(depois.mochila ?? [])].map((item) => item.id))
  for (const id of ids) {
    const qa = quantidadeNaMochila(antes, id)
    const qd = quantidadeNaMochila(depois, id)
    if (qa !== qd) {
      a[id] = qa
      d[id] = qd
    }
  }
  return { antes: a, depois: d, mudou: Object.keys(d).length > 0 }
}

// ---------- Modo dev ----------

// As ferramentas de dev (painel DEV, barra de teste, super velocidade, teletransporte) valem no npm run dev e, no jogo
// publicado, só para a equipe que entrou como dev
export function ferramentasDeDevLigadas({ dev, modoDev }) {
  return Boolean(dev || modoDev)
}
