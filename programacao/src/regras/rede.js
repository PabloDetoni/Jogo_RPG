// As regras puras do multiplayer em rede (Parte 40, protótipo). Nada aqui fala com a rede nem com o Phaser: o código
// da sala, a conferência de cada mensagem que chega (ninguém confia no que vem de fora), o grupo da sala (quem controla
// qual herói), a trilha da interpolação (os outros andando suave com 12 estados por segundo), a conferência do passo do
// convidado (ninguém anda mais rápido que pode) e quando vale a pena mandar. Os números ficam em dados/rede.js; o
// desenho completo, em documentacao/Multiplayer.md.
import { classes } from '../dados/classes.js'
import { rede as padrao } from '../dados/rede.js'

// ---------- O código da sala ----------
export function gerarCodigo(sorteio = Math.random, config = padrao) {
  const { letras, tamanho } = config.codigo
  let codigo = ''
  for (let i = 0; i < tamanho; i++) codigo += letras[Math.floor(sorteio() * letras.length) % letras.length]
  return codigo
}

// O que a pessoa digitou: maiúsculas, sem espaço nem traço
export const normalizarCodigo = (texto) =>
  String(texto ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')

export function codigoValido(codigo, config = padrao) {
  const { letras, tamanho } = config.codigo
  return typeof codigo === 'string' && codigo.length === tamanho && [...codigo].every((letra) => letras.includes(letra))
}

// ---------- As mensagens: tudo o que chega é conferido (o tipo, quem manda, os números) ----------
export const TIPOS_DE_MENSAGEM = ['ola', 'sala', 'eu', 'grupo', 'tchau', 'pedido', 'resposta', 'acao', 'fim', 'sairComParte', 'parte', 'saiu', 'pegar', 'pegou']
// Parte 47: os golpes dos mobs que o convidado repete na tela dele (só a animação: o dano vem do anfitrião)
export const GOLPES_DOS_MOBS = ['avisar', 'darBote', 'mirar', 'atirar', 'comecarAtaque', 'atacar']
const COMO_SAI = ['retornoNormal', 'fuga', 'liderNaoLevantado']
const numero = (v) => typeof v === 'number' && Number.isFinite(v)
const texto = (v, maximo) => typeof v === 'string' && v.length > 0 && v.length <= maximo
const classesValidas = new Set(classes.map((c) => c.id))

// O herói que um convidado traz: só a classe conhecida e os números dentro do que o jogo permite (o anfitrião nunca
// usa um herói com 99999 de vida). É uma cópia limpa (só dados, sem nada que não seja número, texto, lista ou objeto).
export function limitarMembro(membro, config = padrao) {
  if (!membro || typeof membro !== 'object' || !classesValidas.has(membro.classe)) return null
  let copia
  try {
    copia = JSON.parse(JSON.stringify(membro))
  } catch {
    return null
  }
  for (const [campo, [minimo, maximo]] of Object.entries(config.limitesDoMembro)) {
    if (campo in copia) copia[campo] = numero(copia[campo]) ? Math.min(maximo, Math.max(minimo, copia[campo])) : minimo
  }
  copia.lider = false
  return copia
}

// A mensagem limpa, ou null se ela não for do jeito certo (aí ela é ignorada)
// Parte 45: as mensagens da partida online. pedido (o convidado pede para entrar com uma classe e o herói dele),
// resposta (o anfitrião aceita ou recusa), acao (o convidado atacou ou usou uma habilidade), grupo (o estado da partida:
// os heróis, os mobs perto dos jogadores e os que morreram) e fim (a parte de cada jogador).
export function lerMensagem(m, config = padrao) {
  if (!m || typeof m !== 'object' || !TIPOS_DE_MENSAGEM.includes(m.tipo) || !texto(m.de, 64)) return null
  const base = { tipo: m.tipo, de: m.de }
  if (m.tipo === 'tchau') return base
  if (m.tipo === 'ola' || m.tipo === 'pedido') {
    const membro = limitarMembro(m.membro, config)
    if (!membro || !texto(m.nome, 24)) return null
    if (m.tipo === 'ola') return { ...base, nome: m.nome, membro }
    return classesValidas.has(m.classe) ? { ...base, nome: m.nome, classe: m.classe, membro } : null
  }
  if (m.tipo === 'resposta') {
    if (!texto(m.para, 64)) return null
    return { ...base, para: m.para, aceito: m.aceito === true, motivo: texto(m.motivo, 120) ? m.motivo : null }
  }
  if (m.tipo === 'sala') {
    if (!['esperando', 'jogando'].includes(m.estado) || !Array.isArray(m.membros) || m.membros.length > config.maximoDeJogadores) return null
    const membros = m.membros
      .filter((j) => j && texto(j.id, 64) && texto(j.nome, 24))
      .map((j) => ({ id: j.id, nome: j.nome, classe: classesValidas.has(j.classe) ? j.classe : null, indice: Number.isInteger(j.indice) ? j.indice : null, papel: j.papel === 'anfitriao' ? 'anfitriao' : 'convidado' }))
    let grupo = null
    if (m.estado === 'jogando') {
      if (!Array.isArray(m.grupo) || m.grupo.length === 0 || m.grupo.length > config.maximoDeJogadores) return null
      grupo = m.grupo.map((g) => {
        const limpo = limitarMembro(g, config)
        return limpo && { ...limpo, dono: texto(g.dono, 64) ? g.dono : 'anfitriao', lider: Boolean(g.lider), controlado: g.controlado !== false }
      })
      if (grupo.some((g) => !g)) return null
    }
    const classesDaSala = Array.isArray(m.classes) ? m.classes.filter((c) => classesValidas.has(c)) : []
    return { ...base, estado: m.estado, membros, grupo, classes: classesDaSala, bioma: texto(m.bioma, 24) ? m.bioma : 'floresta', versao: numero(m.versao) ? m.versao : 0 }
  }
  if (m.tipo === 'eu') {
    if (!Number.isInteger(m.i) || m.i < 0 || m.i >= config.maximoDeJogadores || !numero(m.x) || !numero(m.y) || !numero(m.mira)) return null
    return { ...base, i: m.i, x: m.x, y: m.y, mira: m.mira, andando: Boolean(m.andando) }
  }
  if (m.tipo === 'acao') {
    if (!Number.isInteger(m.i) || m.i < 0 || m.i >= config.maximoDeJogadores || !['ataque', 'habilidade'].includes(m.qual) || !numero(m.angulo)) return null
    const ponto = m.ponto && numero(m.ponto.x) && numero(m.ponto.y) ? { x: m.ponto.x, y: m.ponto.y } : null
    if (m.qual === 'habilidade' && !(Number.isInteger(m.indice) && m.indice >= 0 && m.indice < 3)) return null
    return { ...base, i: m.i, qual: m.qual, angulo: m.angulo, ponto, indice: m.qual === 'habilidade' ? m.indice : null }
  }
  const indice = (v) => Number.isInteger(v) && v >= 0 && v < config.maximoDeJogadores
  const xpLimpo = (bruto) => {
    const xpPorClasse = {}
    for (const [classe, xp] of Object.entries(bruto && typeof bruto === 'object' ? bruto : {})) if (classesValidas.has(classe) && numero(xp)) xpPorClasse[classe] = Math.max(0, Math.floor(xp))
    return xpPorClasse
  }
  const inteiro = (v) => (numero(v) ? Math.max(0, Math.floor(v)) : 0)
  // Parte 47: sair com a minha parte (o convidado pede; o anfitrião responde com a parte), o aviso de quem saiu e pegar
  // um item do chão (o convidado pede com o quanto cabe na mochila; o anfitrião confere e responde)
  if (m.tipo === 'sairComParte') return indice(m.i) && COMO_SAI.includes(m.como) ? { ...base, i: m.i, como: m.como } : null
  if (m.tipo === 'parte') {
    if (!texto(m.para, 64)) return null
    return { ...base, para: m.para, ouro: inteiro(m.ouro), monstros: inteiro(m.monstros), xpPorClasse: xpLimpo(m.xpPorClasse) }
  }
  if (m.tipo === 'saiu') return texto(m.nome, 24) && indice(m.i) ? { ...base, nome: m.nome, i: m.i } : null
  if (m.tipo === 'pegar') return indice(m.i) && Number.isInteger(m.item) && numero(m.cabe) ? { ...base, i: m.i, item: m.item, cabe: inteiro(m.cabe) } : null
  if (m.tipo === 'pegou') {
    if (!texto(m.para, 64) || !Number.isInteger(m.item)) return null
    const ok = m.ok === true && texto(m.id, 40) && numero(m.quantidade) && m.quantidade > 0
    return { ...base, para: m.para, item: m.item, ok, id: ok ? m.id : null, quantidade: ok ? Math.floor(m.quantidade) : 0, conta: m.conta === true, motivo: texto(m.motivo, 80) ? m.motivo : null }
  }
  if (m.tipo === 'fim') {
    if (!m.partes || typeof m.partes !== 'object' || !texto(m.como, 24)) return null
    const partes = {}
    for (const [id, p] of Object.entries(m.partes).slice(0, config.maximoDeJogadores)) {
      if (!texto(id, 64) || !p || typeof p !== 'object') continue
      const xpPorClasse = {}
      for (const [classe, xp] of Object.entries(p.xpPorClasse ?? {})) if (classesValidas.has(classe) && numero(xp)) xpPorClasse[classe] = Math.max(0, Math.floor(xp))
      partes[id] = { ouro: numero(p.ouro) ? Math.max(0, Math.floor(p.ouro)) : 0, monstros: numero(p.monstros) ? Math.max(0, Math.floor(p.monstros)) : 0, xpPorClasse }
    }
    return { ...base, partes, resultado: texto(m.resultado, 24) ? m.resultado : null, como: m.como, motivo: texto(m.motivo, 160) ? m.motivo : null }
  }
  // grupo: [indice, x, y, mira, fração da vida, caído (0 ou 1), andando (0 ou 1)] de cada herói; o: [id, tipo, região,
  // x, y, fração da vida, atacando (0 ou 1; Parte 47)] de cada mob perto dos jogadores; mortos: os ids dos mobs que
  // morreram. Parte 47: fora (os heróis que saíram da partida: levados pela Pedra ou que saíram com a parte), g (os
  // golpes dos mobs desde o último estado: [id do mob, golpe, índice do herói alvo ou -1, tipo do ataque]), p (o resumo
  // da partida: [ouro do grupo, jogadores, { classe: XP }], de tempos em tempos) e c (os itens do chão perto dos
  // convidados: [id, item, x, y, quantidade], só quando mudam; sem c, os itens ficam como estavam)
  if (!Array.isArray(m.m) || m.m.length > config.maximoDeJogadores) return null
  const herois = m.m.filter((h) => Array.isArray(h) && h.length === 7 && h.every(numero) && indice(h[0]))
  const mobs = (Array.isArray(m.o) ? m.o.slice(0, config.mobsNoEstado) : []).filter((o) => Array.isArray(o) && (o.length === 6 || o.length === 7) && Number.isInteger(o[0]) && texto(o[1], 24) && typeof o[2] === 'string' && o[2].length <= 24 && [o[3], o[4], o[5]].every(numero))
  const mortos = (Array.isArray(m.mortos) ? m.mortos.slice(0, 100) : []).filter(Number.isInteger)
  const fora = (Array.isArray(m.fora) ? m.fora.slice(0, config.maximoDeJogadores) : []).filter(indice)
  const golpes = (Array.isArray(m.g) ? m.g.slice(0, 40) : [])
    .filter((g) => Array.isArray(g) && Number.isInteger(g[0]) && GOLPES_DOS_MOBS.includes(g[1]) && Number.isInteger(g[2]))
    .map(([id, golpe, alvo, tipo]) => ({ id, golpe, alvo: indice(alvo) ? alvo : null, tipo: texto(tipo, 24) ? tipo : null }))
  const resumo = Array.isArray(m.p) && numero(m.p[0]) && numero(m.p[1]) ? { ouro: inteiro(m.p[0]), jogadores: Math.max(1, inteiro(m.p[1])), xpPorClasse: xpLimpo(m.p[2]) } : null
  const itens = Array.isArray(m.c)
    ? m.c
        .slice(0, config.itensNoEstado)
        .filter((c) => Array.isArray(c) && c.length === 5 && Number.isInteger(c[0]) && texto(c[1], 40) && numero(c[2]) && numero(c[3]) && numero(c[4]) && c[4] > 0)
        .map(([id, item, x, y, quantidade]) => ({ id, item, x, y, quantidade: Math.floor(quantidade) }))
    : null
  return {
    ...base,
    m: herois.map(([i, x, y, mira, vida, caido, andando]) => ({ i, x, y, mira, vida: Math.min(1, Math.max(0, vida)), caido: caido === 1, andando: andando === 1 })),
    o: mobs.map(([id, tipo, regiao, x, y, vida, atacando]) => ({ id, tipo, regiao, x, y, vida: Math.min(1, Math.max(0, vida)), atacando: atacando === 1 })),
    mortos,
    fora,
    golpes,
    resumo,
    itens,
  }
}

// ---------- A sala: quem controla qual herói ----------
// O grupo do anfitrião (o do save dele, com o Líder dele) e os convidados que chegaram, na ordem: cada convidado fica
// com o herói da classe dele, se o grupo tem e ninguém pegou (nunca o Líder do anfitrião); senão, com o primeiro
// aliado livre; senão, o herói dele entra no grupo (até 5). Decisão do protótipo: na rede, a classe pode repetir (dois
// convidados novos, os dois com o Guerreiro, jogam juntos; "um por classe" continua valendo dentro de cada save).
// Com o grupo cheio, assiste.
// Volta { grupo (cada herói com o "dono": 'anfitriao' ou o id do convidado), donos: { id: índice ou null } }
export function montarGrupoDaSala(grupoDoAnfitriao, convidados, config = padrao) {
  const lider = grupoDoAnfitriao.find((m) => m.lider) ?? grupoDoAnfitriao[0]
  const grupo = [lider, ...grupoDoAnfitriao.filter((m) => m !== lider)].map((m, i) => ({ ...m, lider: i === 0, dono: 'anfitriao' }))
  const donos = {}
  for (const { id, membro } of convidados) {
    const livre = (m, i) => i > 0 && m.dono === 'anfitriao'
    let indice = grupo.findIndex((m, i) => livre(m, i) && m.classe === membro?.classe)
    if (indice < 0) indice = grupo.findIndex(livre)
    if (indice < 0 && membro && grupo.length < config.maximoDeJogadores) {
      grupo.push({ ...limitarMembro(membro, config), temporario: true })
      indice = grupo.length - 1
    }
    if (indice >= 0) grupo[indice] = { ...grupo[indice], dono: id }
    donos[id] = indice >= 0 ? indice : null
  }
  return { grupo, donos }
}

// O grupo como cada um monta na cena: o "Líder" da cena é o herói de quem joga (a câmera e o teclado vão nele); os
// heróis de outros jogadores vêm pela rede. No anfitrião, os aliados sem dono continuam com a IA.
export function grupoParaACena(grupo, meuIndice, papel) {
  return grupo.map((m, i) => {
    const pelaRede = papel === 'anfitriao' ? m.dono !== 'anfitriao' : i !== meuIndice
    return { ...m, lider: i === meuIndice, idNaRede: i, pelaRede }
  })
}

// ---------- A trilha da interpolação ----------
// Cada amostra: { t (quando chegou, no relógio de quem recebe), x, y, mira, andando }. Os outros aparecem "atrasoDaInterpolacao"
// no passado, entre as duas amostras em volta daquele instante: andam suave mesmo com poucos estados por segundo.
export function guardarNaTrilha(trilha, amostra, config = padrao) {
  const ultima = trilha[trilha.length - 1]
  if (ultima && amostra.t < ultima.t) return trilha // chegou fora de ordem: fica a mais nova
  trilha.push(amostra)
  if (trilha.length > config.maximoDeAmostras) trilha.splice(0, trilha.length - config.maximoDeAmostras)
  return trilha
}

function anguloEntre(a, b, t) {
  let d = b - a
  while (d > Math.PI) d -= Math.PI * 2
  while (d < -Math.PI) d += Math.PI * 2
  return a + d * t
}

export function lugarNaTrilha(trilha, agora, config = padrao) {
  if (trilha.length === 0) return null
  const t = agora - config.atrasoDaInterpolacao
  const primeira = trilha[0]
  if (t <= primeira.t) return { x: primeira.x, y: primeira.y, mira: primeira.mira }
  for (let k = trilha.length - 1; k > 0; k--) {
    const a = trilha[k - 1]
    const b = trilha[k]
    if (t >= a.t && t <= b.t) {
      const f = b.t === a.t ? 1 : (t - a.t) / (b.t - a.t)
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, mira: anguloEntre(a.mira, b.mira, f) }
    }
  }
  // depois da última: se ainda andava, continua no mesmo rumo um pouquinho e para (parado, fica: não passa do ponto)
  const ultima = trilha[trilha.length - 1]
  const antes = trilha[trilha.length - 2]
  if (!antes || ultima.t === antes.t || ultima.andando === false) return { x: ultima.x, y: ultima.y, mira: ultima.mira }
  const alem = Math.min(t - ultima.t, config.extrapolarAte)
  const vx = (ultima.x - antes.x) / (ultima.t - antes.t)
  const vy = (ultima.y - antes.y) / (ultima.t - antes.t)
  return { x: ultima.x + vx * alem, y: ultima.y + vy * alem, mira: ultima.mira }
}

// ---------- O passo do convidado: o anfitrião confere ----------
// anterior e novo: { x, y, t (quando chegou) }. Passou do que o herói consegue andar naquele tempo (com folga): o
// passo é cortado no máximo (velocidade de trapaça ou teletransporte não passam).
export function passoPlausivel(anterior, novo, velocidade, config = padrao) {
  if (!anterior) return { ok: true, x: novo.x, y: novo.y, credito: null }
  const ms = Math.max(novo.t - anterior.t, config.msEntreComandos)
  let maximo = (Math.min(config.velocidadeMaxima, velocidade * config.folgaDoPasso) * ms) / 1000 + config.pixelsDeSobra
  const dx = novo.x - anterior.x
  const dy = novo.y - anterior.y
  const distancia = Math.hypot(dx, dy)
  let credito = anterior.credito ?? null
  // Parte 69: a esquiva (um crédito de distância, gasto em até msDaEsquiva, uma vez a cada msEntreEsquivas)
  const esquiva = config.esquivaDoConvidado
  if (esquiva && distancia > maximo) {
    if (!credito || novo.t - credito.desde >= esquiva.msEntreEsquivas) credito = { desde: novo.t, resta: esquiva.distanciaExtra }
    if (novo.t - credito.desde <= esquiva.msDaEsquiva && credito.resta > 0) {
      const extra = Math.min(credito.resta, distancia - maximo)
      credito = { ...credito, resta: credito.resta - extra }
      maximo += extra
    }
  }
  if (distancia <= maximo) return { ok: true, x: novo.x, y: novo.y, credito }
  return { ok: false, x: anterior.x + (dx / distancia) * maximo, y: anterior.y + (dy / distancia) * maximo, credito }
}

// ---------- Mandar só quando vale a pena (o plano grátis do Realtime conta as mensagens) ----------
// ultimo: { em, x, y, mira, andando } do último envio (ou null). Parado, manda de vez em quando (para os outros saberem
// que continua na sala); andando, no máximo a cada "intervalo".
export function precisaMandar(ultimo, agora, atual, intervalo, config = padrao) {
  if (!ultimo) return true
  const passou = agora - ultimo.em
  if (passou >= config.msParado) return true
  if (passou < intervalo) return false
  const andou = Math.hypot(atual.x - ultimo.x, atual.y - ultimo.y) > config.distanciaQueConta
  const virou = Math.abs(anguloEntre(ultimo.mira ?? 0, atual.mira ?? 0, 1) - (ultimo.mira ?? 0)) > 0.05
  return andou || virou || Boolean(atual.andando) !== Boolean(ultimo.andando)
}

// Parte 47: quantas mensagens por segundo o projeto conta no pico (todos andando em combate). No Broadcast do Supabase,
// cada envio conta 1 + 1 por quem recebe (os outros jogadores); o plano grátis aceita 100 por segundo. O anfitrião manda
// o estado e cada convidado manda o próprio herói, no máximo nos intervalos de dados/rede.js.
export function mensagensPorSegundoNoPico(jogadores, config = padrao) {
  const porEnvio = jogadores // 1 enviada + (jogadores - 1) recebidas
  const doAnfitriao = 1000 / config.msEntreEstados
  const dosConvidados = (jogadores - 1) * (1000 / config.msEntreComandos)
  return Math.round((doAnfitriao + dosConvidados) * porEnvio)
}
