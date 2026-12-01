import { supabase } from '../conta/cliente.js'
import { rede as config } from '../dados/rede.js'
import { codigoValido, gerarCodigo, lerMensagem } from '../regras/rede.js'
import { classesOcupadas, montarGrupoOnline, podePedir } from '../regras/partidaOnline.js'

// A PARTIDA ONLINE (Parte 45; o protótipo da Parte 40 virou isto). A conversa passa pelo Supabase Realtime:
// - "sala-<código>": o canal da partida (Broadcast "m" para as mensagens, Presence para quem está nela);
// - "salas-<rede>": o canal das partidas abertas na mesma rede (a mesma internet de casa). <rede> é o resumo do endereço
//   que a Edge Function "rede-local" devolve (nunca o IP). O anfitrião se anuncia nele pelo Presence; quem procura lê.
// O anfitrião manda em tudo: aceita ou recusa os pedidos, tira alguém antes de começar, monta o grupo e, na partida,
// simula os mobs, o dano, o XP e o ouro (jogo/redeNaCena.js). Tudo o que chega passa por lerMensagem (regras/rede.js).
// Nada aqui grava no banco: a sala só existe enquanto alguém está nela.

const inicial = () => ({ fase: 'fora', papel: null, codigo: null, eu: null, bioma: 'floresta', membros: [], pedidos: [], grupo: null, meuIndice: null, aviso: null, erro: null, salas: [], procurando: false, rede: null, esperandoResposta: null })
let situacao = inicial()
let canal = null
let canalDasSalas = null
let idDoAnfitriao = null
const aceitos = new Map() // no anfitrião: id → { nome, classe, membro, chegou }
const pedidos = new Map() // no anfitrião: id → { nome, classe, membro }
const ouvintesDaTela = new Set()
const ouvintesDoJogo = new Set()
export const ultimaNoticia = new Map() // id → quando chegou a última mensagem dele (performance.now)
let grupoDoAnfitriao = null
let versao = 0
let repetir = null

function mudar(novo) {
  situacao = { ...situacao, ...novo }
  for (const ouvir of ouvintesDaTela) ouvir()
}

export const sessaoDeRede = {
  get situacao() {
    return situacao
  },
  ouvir(fn) {
    ouvintesDaTela.add(fn)
    return () => ouvintesDaTela.delete(fn)
  },
  ouvirJogo(fn) {
    ouvintesDoJogo.add(fn)
    return () => ouvintesDoJogo.delete(fn)
  },
  get disponivel() {
    return Boolean(supabase)
  },
  get idDoAnfitriao() {
    return idDoAnfitriao
  },
  enviar,
  abrirPartida,
  procurar,
  pararDeProcurar,
  pedirParaEntrar,
  aceitar,
  recusar,
  expulsar,
  comecar,
  sair,
  terminarPartida: () => sair(),
}

function enviar(mensagem) {
  if (!canal || !situacao.eu) return 0
  const payload = { ...mensagem, de: situacao.eu.id }
  canal.send({ type: 'broadcast', event: 'm', payload }).catch?.(() => {})
  return JSON.stringify(payload).length
}

const novoId = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`).slice(0, 36)

// Entra num canal; volta quando ele está pronto (ou o erro). Um canal velho com o mesmo nome (de uma busca ou sala
// anterior ainda fechando) sai antes: dois canais com o mesmo nome no mesmo navegador não recebem nada
async function entrarNoCanal(nome, eu, opcoes) {
  for (const velho of supabase.getChannels()) if (velho.topic === `realtime:${nome}`) await supabase.removeChannel(velho)
  return entrarNoCanalNovo(nome, eu, opcoes)
}
function entrarNoCanalNovo(nome, eu, { aoReceber, aoMudarPresenca, presenca }) {
  return new Promise((pronto) => {
    const novo = supabase.channel(nome, { config: { broadcast: { self: false, ack: false }, presence: { key: eu.id } } })
    if (aoReceber) novo.on('broadcast', { event: 'm' }, ({ payload }) => aoReceber(payload))
    novo.on('presence', { event: 'sync' }, () => aoMudarPresenca?.(novo.presenceState()))
    let respondeu = false
    novo.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        if (presenca) await novo.track(presenca)
        if (!respondeu) {
          respondeu = true
          pronto({ ok: true, canal: novo })
        }
      } else if (['CHANNEL_ERROR', 'TIMED_OUT', 'CLOSED'].includes(status)) {
        if (!respondeu) {
          respondeu = true
          supabase.removeChannel(novo)
          pronto({ ok: false, mensagem: 'Não deu para falar com o servidor das partidas. Confira a internet e tente de novo.' })
        } else if (situacao.fase !== 'fora') mudar({ aviso: 'A conexão com a partida caiu; tentando de novo...' })
      }
    })
  })
}

// O resumo da rede (a Edge Function rede-local); sem ela, só o código funciona
async function resumoDaRede() {
  try {
    const { data, error } = await supabase.functions.invoke('rede-local', { body: {} })
    return error ? null : (data?.rede ?? null)
  } catch {
    return null
  }
}

// ---------- O anfitrião ----------
async function abrirPartida({ nome, grupo, bioma = 'floresta' }) {
  if (!supabase) return mudar({ erro: 'A partida online precisa do Supabase.' })
  await sair()
  grupoDoAnfitriao = grupo
  const lider = grupo.find((m) => m.lider) ?? grupo[0]
  const eu = { id: novoId(), nome, papel: 'anfitriao', classe: lider.classe }
  mudar({ ...inicial(), fase: 'conectando', papel: 'anfitriao', eu, bioma })
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    const codigo = gerarCodigo()
    const r = await entrarNoCanal(`sala-${codigo}`, eu, { aoReceber: receber, aoMudarPresenca: mudouAPresenca, presenca: { id: eu.id, nome, papel: 'anfitriao' } })
    if (!r.ok) return mudar({ fase: 'fora', erro: r.mensagem })
    const outro = Object.values(r.canal.presenceState()).flat().some((p) => p.papel === 'anfitriao' && p.id !== eu.id)
    if (outro) {
      supabase.removeChannel(r.canal)
      continue
    }
    canal = r.canal
    idDoAnfitriao = eu.id
    mudar({ fase: 'esperando', codigo, membros: membrosDaSala() })
    // anuncia a partida na rede (quem procura na mesma internet vê); sem a Edge Function, só pelo código
    const rede = await resumoDaRede()
    if (rede && situacao.codigo === codigo) {
      ultimoAnuncio = JSON.stringify(anuncio())
      const r2 = await entrarNoCanal(`salas-${rede}`, eu, { presenca: { ...anuncio(), em: Date.now() } })
      if (r2.ok) canalDasSalas = r2.canal
      mudar({ rede })
    }
    repetir = setInterval(() => situacao.fase === 'esperando' && anunciarSala('esperando'), 1500)
    return undefined
  }
  return mudar({ fase: 'fora', erro: 'Não deu para abrir a partida. Tente de novo.' })
}

function membrosDaSala() {
  const eu = situacao.eu
  return [{ id: eu.id, nome: eu.nome, classe: eu.classe, papel: 'anfitriao' }, ...[...aceitos].map(([id, a]) => ({ id, nome: a.nome, classe: a.classe, papel: 'convidado' }))]
}
function salaParaRegra() {
  return { estado: situacao.fase === 'esperando' ? 'esperando' : 'jogando', anfitriao: { classe: situacao.eu.classe }, aceitos: [...aceitos.values()] }
}
function anuncio() {
  const sala = salaParaRegra()
  return { id: situacao.eu.id, codigo: situacao.codigo, anfitriao: situacao.eu.nome, bioma: situacao.bioma, jogadores: 1 + aceitos.size, classes: [...classesOcupadas(sala)] }
}
function anunciarSala(estado, grupo = null) {
  versao++
  const membros = membrosDaSala().map((m) => ({ ...m, indice: grupo ? grupo.findIndex((g) => g.dono === (m.papel === 'anfitriao' ? 'anfitriao' : m.id)) : null }))
  enviar({ tipo: 'sala', estado, versao, bioma: situacao.bioma, membros, classes: [...classesOcupadas(salaParaRegra())], grupo })
  // o anúncio na lista da rede (Presence) só muda quando entra ou sai alguém: o Realtime fecha o canal de quem
  // atualiza o Presence demais (ClientPresenceRateLimitReached)
  const novo = anuncio()
  const chave = JSON.stringify(novo)
  if (canalDasSalas && chave !== ultimoAnuncio) {
    ultimoAnuncio = chave
    canalDasSalas.track({ ...novo, em: Date.now() }).catch?.(() => {})
  }
}
let ultimoAnuncio = null
function atualizarSala() {
  mudar({ membros: membrosDaSala(), pedidos: [...pedidos].map(([id, p]) => ({ id, nome: p.nome, classe: p.classe })) })
  anunciarSala('esperando')
}

function aceitar(id) {
  const p = pedidos.get(id)
  if (!p || situacao.papel !== 'anfitriao') return
  const pode = podePedir(salaParaRegra(), p.classe, [p.classe])
  pedidos.delete(id)
  if (!pode.ok) {
    enviar({ tipo: 'resposta', para: id, aceito: false, motivo: pode.motivo })
  } else {
    aceitos.set(id, { ...p, chegou: performance.now() })
    enviar({ tipo: 'resposta', para: id, aceito: true })
  }
  atualizarSala()
}
function recusar(id) {
  if (!pedidos.has(id)) return
  pedidos.delete(id)
  enviar({ tipo: 'resposta', para: id, aceito: false, motivo: 'Quem abriu a partida recusou o pedido.' })
  atualizarSala()
}
function expulsar(id) {
  if (!aceitos.has(id) || situacao.fase !== 'esperando') return
  aceitos.delete(id)
  enviar({ tipo: 'resposta', para: id, aceito: false, motivo: 'Quem abriu a partida tirou você da sala.' })
  atualizarSala()
}

function comecar() {
  if (situacao.papel !== 'anfitriao' || situacao.fase !== 'esperando' || aceitos.size === 0) return
  const lista = [...aceitos].sort((a, b) => a[1].chegou - b[1].chegou).map(([id, a]) => ({ id, membro: a.membro }))
  const grupo = montarGrupoOnline(grupoDoAnfitriao, lista)
  for (const [id] of pedidos) enviar({ tipo: 'resposta', para: id, aceito: false, motivo: 'A partida já começou.' })
  pedidos.clear()
  clearInterval(repetir)
  anunciarSala('jogando', grupo)
  // repete o "começou" algumas vezes (o Broadcast não garante a entrega de uma mensagem só)
  let vezes = 0
  repetir = setInterval(() => {
    if (++vezes > 4) clearInterval(repetir)
    else anunciarSala('jogando', grupo)
  }, 700)
  // a partida sai da lista das abertas
  const velho = canalDasSalas
  canalDasSalas = null
  if (velho) velho.untrack().finally(() => supabase.removeChannel(velho))
  mudar({ fase: 'jogando', grupo, meuIndice: 0, membros: membrosDaSala(), pedidos: [] })
}

// ---------- Quem procura ----------
async function procurar() {
  if (!supabase) return mudar({ erro: 'A partida online precisa do Supabase.' })
  await pararDeProcurar()
  mudar({ procurando: true, salas: [], erro: null })
  const rede = await resumoDaRede()
  if (!rede) return mudar({ procurando: false, rede: null, aviso: 'Não deu para ver as partidas da sua rede agora. Entre pelo código de 5 letras.' })
  const eu = { id: novoId(), nome: 'procurando', papel: 'procurando' }
  const r = await entrarNoCanal(`salas-${rede}`, eu, {
    aoMudarPresenca: (estado) => {
      // (de cada anfitrião, só o anúncio mais recente: a partida muda de jogadores e de classes)
      if (import.meta.env.DEV) window.__presencaDasSalas = estado
      const salas = Object.values(estado)
        .map((anuncios) => [...anuncios].sort((a, b) => (b.em ?? 0) - (a.em ?? 0))[0])
        .filter((p) => p && codigoValido(p.codigo) && typeof p.anfitriao === 'string')
        .map((p) => ({ codigo: p.codigo, anfitriao: p.anfitriao.slice(0, 24), bioma: p.bioma, jogadores: Number(p.jogadores) || 1, classes: Array.isArray(p.classes) ? p.classes.slice(0, config.maximoDeJogadores) : [] }))
      mudar({ salas })
    },
  })
  if (r.ok) canalDasSalas = r.canal
  mudar({ rede, procurando: r.ok })
}
async function pararDeProcurar() {
  if (situacao.papel === 'anfitriao') return
  const velho = canalDasSalas
  canalDasSalas = null
  if (velho) await supabase.removeChannel(velho)
  if (situacao.procurando) mudar({ procurando: false })
}

// ---------- O convidado ----------
async function pedirParaEntrar({ codigo, nome, classe, membro }) {
  if (!supabase) return mudar({ erro: 'A partida online precisa do Supabase.' })
  if (!codigoValido(codigo)) return mudar({ erro: 'O código tem 5 letras e números (sem I, O, 0 e 1).' })
  await sair()
  const eu = { id: novoId(), nome, papel: 'convidado', classe }
  mudar({ ...inicial(), fase: 'conectando', papel: 'convidado', codigo, eu })
  const r = await entrarNoCanal(`sala-${codigo}`, eu, { aoReceber: receber, aoMudarPresenca: mudouAPresenca, presenca: { id: eu.id, nome, papel: 'convidado' } })
  if (!r.ok) return mudar({ fase: 'fora', erro: r.mensagem })
  canal = r.canal
  mudar({ fase: 'pedindo', esperandoResposta: { classe } })
  const pedir = () => enviar({ tipo: 'pedido', nome, classe, membro })
  pedir()
  repetir = setInterval(() => situacao.fase === 'pedindo' && pedir(), 1500)
  setTimeout(() => {
    if (situacao.fase === 'pedindo' && situacao.codigo === codigo && !idDoAnfitriao) {
      sair()
      mudar({ erro: `Não achamos a partida ${codigo}. Confira o código (a partida fecha quando quem abriu sai).` })
    }
  }, 8000)
  return undefined
}

// ---------- O que chega ----------
function receber(bruto) {
  const m = lerMensagem(bruto)
  if (!m || !situacao.eu || m.de === situacao.eu.id) return
  ultimaNoticia.set(m.de, performance.now())
  if (situacao.papel === 'anfitriao') {
    if (m.tipo === 'pedido' && situacao.fase === 'esperando' && !aceitos.has(m.de) && !pedidos.has(m.de)) {
      // pedido impossível (classe ocupada, sala cheia) volta recusado na hora; o resto espera o anfitrião
      const pode = podePedir(salaParaRegra(), m.classe, [m.membro.classe])
      if (!pode.ok || m.classe !== m.membro.classe) enviar({ tipo: 'resposta', para: m.de, aceito: false, motivo: pode.ok ? 'Pedido inválido.' : pode.motivo })
      else {
        pedidos.set(m.de, { nome: m.nome, classe: m.classe, membro: m.membro })
        atualizarSala()
      }
    } else if (m.tipo === 'tchau') saiu(m.de)
    else if (['eu', 'acao', 'sairComParte', 'pegar'].includes(m.tipo)) for (const ouvir of ouvintesDoJogo) ouvir(m)
    return
  }
  // o convidado: só vale o que vem do anfitrião (o primeiro que responde como anfitrião fica sendo ele)
  if (idDoAnfitriao && m.de !== idDoAnfitriao) return
  if (m.tipo === 'resposta') {
    if (m.para !== situacao.eu.id) return
    idDoAnfitriao = m.de
    if (m.aceito) mudar({ fase: 'esperando', esperandoResposta: null, erro: null })
    else {
      sair()
      mudar({ erro: m.motivo ?? 'O pedido foi recusado.' })
    }
  } else if (m.tipo === 'sala') {
    if (!idDoAnfitriao) idDoAnfitriao = m.de
    const eu = m.membros.find((j) => j.id === situacao.eu.id)
    if (m.estado === 'esperando' && situacao.fase === 'esperando') mudar({ membros: m.membros, bioma: m.bioma })
    if (m.estado === 'esperando' && situacao.fase === 'esperando' && !eu) {
      sair()
      mudar({ erro: 'Você não está mais nesta partida.' })
    }
    if (m.estado === 'jogando' && situacao.fase === 'esperando' && eu && eu.indice !== null && eu.indice >= 0) mudar({ fase: 'jogando', membros: m.membros, grupo: m.grupo, meuIndice: eu.indice, bioma: m.bioma })
  } else if (m.tipo === 'tchau') anfitriaoSaiu()
  else if (['grupo', 'fim', 'parte', 'saiu', 'pegou'].includes(m.tipo)) for (const ouvir of ouvintesDoJogo) ouvir(m)
}

function mudouAPresenca(estado) {
  const presentes = new Set(
    Object.values(estado)
      .flat()
      .map((p) => p.id),
  )
  if (situacao.papel === 'anfitriao') {
    for (const id of [...aceitos.keys()]) if (!presentes.has(id)) saiu(id)
    for (const id of [...pedidos.keys()]) if (!presentes.has(id)) pedidos.delete(id)
  } else if (idDoAnfitriao && !presentes.has(idDoAnfitriao) && ['esperando', 'jogando'].includes(situacao.fase)) anfitriaoSaiu()
}

function saiu(id) {
  if (!aceitos.has(id)) return
  aceitos.delete(id)
  if (situacao.fase === 'esperando') return atualizarSala()
  mudar({ membros: situacao.membros.filter((j) => j.id !== id), aviso: 'Um jogador saiu da partida.' })
  for (const ouvir of ouvintesDoJogo) ouvir({ tipo: 'tchau', de: id })
  return undefined
}

function anfitriaoSaiu() {
  mudar({ fase: 'acabou', aviso: 'Quem abriu a partida saiu: todos voltam com o retorno forçado, sem perder nada.' })
  for (const ouvir of ouvintesDoJogo) ouvir({ tipo: 'tchau', de: idDoAnfitriao })
}

// (a fase muda na hora, antes de esperar o servidor: a tela não pode ver um "jogando" velho)
async function sair() {
  clearInterval(repetir)
  repetir = null
  const velho = canal
  const velhoDasSalas = canalDasSalas
  if (velho) enviar({ tipo: 'tchau' })
  canal = null
  canalDasSalas = null
  aceitos.clear()
  pedidos.clear()
  ultimaNoticia.clear()
  idDoAnfitriao = null
  const aviso = situacao.fase === 'acabou' ? situacao.aviso : null
  mudar({ ...inicial(), aviso })
  for (const c of [velho, velhoDasSalas]) {
    if (!c) continue
    try {
      await c.untrack()
    } catch {
      // saindo de qualquer jeito
    }
    await supabase.removeChannel(c)
  }
}

// Só no npm run dev: o roteiro testar:rede olha a sala por aqui
if (import.meta.env.DEV && typeof window !== 'undefined') {
  window.__salaEmRede = sessaoDeRede
  window.__supabaseCanais = () => supabase?.getChannels().map((c) => `${c.topic}:${c.state}`)
}
