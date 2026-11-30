import { supabase } from '../conta/cliente.js'
import { rede as config } from '../dados/rede.js'
import { codigoValido, gerarCodigo, lerMensagem, montarGrupoDaSala } from '../regras/rede.js'

// A SALA EM REDE (Parte 40, protótipo): a conversa entre os jogadores, pelo Supabase Realtime. Um canal por sala
// ("sala-<código>"): o Broadcast leva as mensagens (event "m") e o Presence diz quem está nela. Só existe uma sala por
// vez neste navegador, então a sessão é um objeto só, que a tela da sala (telas/partida/SalaEmRede.jsx) e a cena
// (jogo/redeNaCena.js) leem. Nada aqui grava no save nem no banco: a sala só existe enquanto alguém está nela.
// Tudo o que chega passa por lerMensagem (regras/rede.js): o que não é do jeito certo é ignorado.

const inicial = () => ({ fase: 'fora', papel: null, codigo: null, eu: null, membros: [], grupo: null, meuIndice: null, aviso: null, erro: null })
let situacao = inicial()
let canal = null
let idDoAnfitriao = null
const convidados = new Map() // no anfitrião: id → { nome, membro, chegou }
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
  abrirSala,
  entrarNaSala,
  comecar,
  sair,
  terminarPartida,
}

function enviar(mensagem) {
  if (!canal || !situacao.eu) return
  canal.send({ type: 'broadcast', event: 'm', payload: { ...mensagem, de: situacao.eu.id } }).catch?.(() => {})
}

const novoId = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`).slice(0, 36)

// Entra no canal da sala; volta quando ele está pronto (ou o erro)
function entrarNoCanal(codigo, eu) {
  return new Promise((pronto) => {
    const novo = supabase.channel(`sala-${codigo}`, { config: { broadcast: { self: false, ack: false }, presence: { key: eu.id } } })
    novo.on('broadcast', { event: 'm' }, ({ payload }) => receber(payload))
    novo.on('presence', { event: 'sync' }, () => mudouAPresenca(novo.presenceState()))
    let respondeu = false
    novo.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await novo.track({ id: eu.id, nome: eu.nome, papel: eu.papel })
        if (!respondeu) {
          respondeu = true
          pronto({ ok: true, canal: novo })
        }
      } else if (['CHANNEL_ERROR', 'TIMED_OUT', 'CLOSED'].includes(status)) {
        if (!respondeu) {
          respondeu = true
          supabase.removeChannel(novo)
          pronto({ ok: false, mensagem: 'Não deu para falar com o servidor das salas. Confira a internet e tente de novo.' })
        } else if (situacao.fase !== 'fora') mudar({ aviso: 'A conexão com a sala caiu; tentando de novo...' })
      }
    })
  })
}

// ---------- O anfitrião ----------
async function abrirSala({ nome, grupo }) {
  if (!supabase) return mudar({ erro: 'O multiplayer em rede precisa do Supabase (as variáveis do .env.local).' })
  await sair()
  grupoDoAnfitriao = grupo
  const eu = { id: novoId(), nome, papel: 'anfitriao' }
  mudar({ ...inicial(), fase: 'conectando', papel: 'anfitriao', eu })
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    const codigo = gerarCodigo()
    const r = await entrarNoCanal(codigo, eu)
    if (!r.ok) return mudar({ fase: 'fora', erro: r.mensagem })
    // outro anfitrião já com este código (muito raro): sai e sorteia outro
    const outro = Object.values(r.canal.presenceState()).flat().some((p) => p.papel === 'anfitriao' && p.id !== eu.id)
    if (outro) {
      supabase.removeChannel(r.canal)
      continue
    }
    canal = r.canal
    idDoAnfitriao = eu.id
    mudar({ fase: 'esperando', codigo, membros: [{ id: eu.id, nome, classe: grupo.find((m) => m.lider)?.classe ?? null, papel: 'anfitriao' }] })
    // a sala avisa quem está nela de tempos em tempos (quem chegou agora fica sabendo)
    repetir = setInterval(() => situacao.fase === 'esperando' && anunciarSala('esperando'), 1500)
    return undefined
  }
  return mudar({ fase: 'fora', erro: 'Não deu para abrir a sala. Tente de novo.' })
}

function membrosDaSala(donos = {}) {
  const eu = situacao.eu
  const lista = [{ id: eu.id, nome: eu.nome, classe: grupoDoAnfitriao.find((m) => m.lider)?.classe ?? null, indice: 0 }]
  for (const [id, c] of convidados) lista.push({ id, nome: c.nome, classe: c.membro.classe, indice: id in donos ? donos[id] : null })
  return lista.slice(0, config.maximoDeJogadores)
}

function anunciarSala(estado, grupo = null, donos = {}) {
  versao++
  enviar({ tipo: 'sala', estado, versao, membros: membrosDaSala(donos), grupo })
}

function comecar() {
  if (situacao.papel !== 'anfitriao' || situacao.fase !== 'esperando') return
  const lista = [...convidados].sort((a, b) => a[1].chegou - b[1].chegou).map(([id, c]) => ({ id, membro: c.membro }))
  const { grupo, donos } = montarGrupoDaSala(grupoDoAnfitriao, lista)
  anunciarSala('jogando', grupo, donos)
  clearInterval(repetir)
  // repete o "começou" algumas vezes (o Broadcast não garante a entrega de uma mensagem só)
  let vezes = 0
  repetir = setInterval(() => {
    if (++vezes > 4) clearInterval(repetir)
    else anunciarSala('jogando', grupo, donos)
  }, 700)
  mudar({ fase: 'jogando', grupo, meuIndice: 0, membros: membrosDaSala(donos).map((m) => ({ ...m, papel: m.id === situacao.eu.id ? 'anfitriao' : 'convidado' })) })
}

// ---------- O convidado ----------
async function entrarNaSala({ codigo, nome, membro }) {
  if (!supabase) return mudar({ erro: 'O multiplayer em rede precisa do Supabase (as variáveis do .env.local).' })
  if (!codigoValido(codigo)) return mudar({ erro: 'O código tem 5 letras e números (sem I, O, 0 e 1). Confira com quem abriu a sala.' })
  await sair()
  const eu = { id: novoId(), nome, papel: 'convidado' }
  mudar({ ...inicial(), fase: 'conectando', papel: 'convidado', codigo, eu })
  const r = await entrarNoCanal(codigo, eu)
  if (!r.ok) return mudar({ fase: 'fora', erro: r.mensagem })
  canal = r.canal
  mudar({ fase: 'procurando' })
  // diz "olá" até a sala responder com o nome dele na lista
  const ola = () => enviar({ tipo: 'ola', nome, membro })
  ola()
  repetir = setInterval(() => {
    if (situacao.fase === 'procurando' || (situacao.fase === 'esperando' && !situacao.membros.some((m) => m.id === eu.id))) ola()
  }, 1000)
  // ninguém respondeu: não tem sala com esse código
  setTimeout(() => {
    if (situacao.fase === 'procurando' && situacao.codigo === codigo) {
      sair()
      mudar({ erro: `Não achamos a sala ${codigo}. Confira o código (a sala fecha quando quem abriu sai).` })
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
    if (m.tipo === 'ola' && situacao.fase === 'esperando' && !convidados.has(m.de) && convidados.size < config.maximoDeJogadores - 1) {
      convidados.set(m.de, { nome: m.nome, membro: m.membro, chegou: performance.now() })
      mudar({ membros: membrosDaSala().map((j) => ({ ...j, papel: j.id === situacao.eu.id ? 'anfitriao' : 'convidado' })) })
      anunciarSala('esperando')
    } else if (m.tipo === 'tchau') saiu(m.de)
    else if (m.tipo === 'eu') for (const ouvir of ouvintesDoJogo) ouvir(m)
    return
  }
  // o convidado: a sala e o grupo só valem se vierem do anfitrião
  if (m.tipo === 'sala') {
    if (idDoAnfitriao && m.de !== idDoAnfitriao) return
    idDoAnfitriao = m.de
    const eu = m.membros.find((j) => j.id === situacao.eu.id)
    const membros = m.membros.map((j) => ({ ...j, papel: j.id === m.de ? 'anfitriao' : 'convidado' }))
    if (m.estado === 'esperando' && ['procurando', 'esperando'].includes(situacao.fase)) mudar({ fase: 'esperando', membros, erro: null })
    if (m.estado === 'jogando' && situacao.fase !== 'jogando' && situacao.fase !== 'acabou') {
      if (!eu || eu.indice === null) {
        sair()
        mudar({ erro: 'A partida desta sala já começou (ou a sala está cheia).' })
      } else mudar({ fase: 'jogando', membros, grupo: m.grupo, meuIndice: eu.indice })
    }
  } else if (m.de === idDoAnfitriao) {
    if (m.tipo === 'tchau') anfitriaoSaiu()
    else if (m.tipo === 'grupo') for (const ouvir of ouvintesDoJogo) ouvir(m)
  }
  // (o herói dos outros convidados chega pelo anfitrião, no "grupo": o "eu" deles é só para o anfitrião conferir)
}

function mudouAPresenca(estado) {
  const presentes = new Set(
    Object.values(estado)
      .flat()
      .map((p) => p.id),
  )
  if (situacao.papel === 'anfitriao') {
    for (const id of [...convidados.keys()]) if (!presentes.has(id)) saiu(id)
  } else if (idDoAnfitriao && !presentes.has(idDoAnfitriao) && ['esperando', 'jogando'].includes(situacao.fase)) anfitriaoSaiu()
}

function saiu(id) {
  if (!convidados.has(id)) return
  convidados.delete(id)
  if (situacao.fase === 'esperando') {
    mudar({ membros: membrosDaSala().map((j) => ({ ...j, papel: j.id === situacao.eu.id ? 'anfitriao' : 'convidado' })) })
    anunciarSala('esperando')
  } else {
    mudar({ membros: situacao.membros.filter((j) => j.id !== id), aviso: 'Um jogador saiu: a IA voltou a controlar o herói dele.' })
    for (const ouvir of ouvintesDoJogo) ouvir({ tipo: 'tchau', de: id })
  }
}

function anfitriaoSaiu() {
  mudar({ fase: 'acabou', aviso: 'Quem abriu a sala saiu: a partida acabou (retorno forçado, sem perder nada).' })
  for (const ouvir of ouvintesDoJogo) ouvir({ tipo: 'tchau', de: idDoAnfitriao })
}

// O passeio acabou (o anfitrião saiu ou o jogador saiu da partida): volta para a sala vazia
function terminarPartida() {
  return sair()
}

// (a fase muda na hora, antes de esperar o servidor: a tela da sala não pode ver um "jogando" velho)
async function sair() {
  clearInterval(repetir)
  repetir = null
  const velho = canal
  if (velho) enviar({ tipo: 'tchau' })
  canal = null
  convidados.clear()
  ultimaNoticia.clear()
  idDoAnfitriao = null
  grupoDoAnfitriao = situacao.papel === 'anfitriao' ? grupoDoAnfitriao : null
  const aviso = situacao.fase === 'acabou' ? situacao.aviso : null
  mudar({ ...inicial(), aviso })
  if (!velho) return
  try {
    await velho.untrack()
  } catch {
    // saindo de qualquer jeito
  }
  supabase.removeChannel(velho)
}

// Só no npm run dev: o roteiro testar:rede olha a sala por aqui
if (import.meta.env.DEV && typeof window !== 'undefined') window.__salaEmRede = sessaoDeRede
