// As regras puras da PARTIDA ONLINE (Parte 45; o desenho em documentacao/Multiplayer.md). O anfitrião manda em tudo; aqui
// ficam as contas que não dependem da rede nem do Phaser: quem ocupa qual classe, o pedido de entrada, o grupo da
// partida, os mobs que vão no estado (só os perto de cada jogador), a divisão das recompensas e o fim de cada um.
import { rede as padrao } from '../dados/rede.js'
import { limitarMembro } from './rede.js'
import { aplicarTaxa, taxaNaDistancia } from './taxa.js'

// As classes ocupadas na sala: o Líder do anfitrião e a de cada convidado aceito (ninguém repete classe)
export function classesOcupadas(sala) {
  return new Set([sala.anfitriao?.classe, ...(sala.aceitos ?? []).map((a) => a.classe)].filter(Boolean))
}

// Dá para pedir para entrar com esta classe? (tem o personagem, a classe está livre, a sala tem lugar e está esperando)
export function podePedir(sala, classe, minhasClasses, config = padrao) {
  if (!sala || sala.estado !== 'esperando') return { ok: false, motivo: 'A partida desta sala já começou.' }
  if (1 + (sala.aceitos?.length ?? 0) >= config.jogadoresNaSala) return { ok: false, motivo: 'A sala está cheia.' }
  if (!minhasClasses.includes(classe)) return { ok: false, motivo: 'Você não tem um personagem desta classe.' }
  if (classesOcupadas(sala).has(classe)) return { ok: false, motivo: 'Outro jogador já escolheu esta classe.' }
  return { ok: true }
}

// O grupo da partida online: o Líder do anfitrião, depois o herói de cada convidado aceito (do save dele, conferido), e
// por último os outros personagens do anfitrião com a IA, das classes que ninguém pegou, até 5
export function montarGrupoOnline(grupoDoAnfitriao, aceitos, config = padrao) {
  const lider = grupoDoAnfitriao.find((m) => m.lider) ?? grupoDoAnfitriao[0]
  const grupo = [{ ...lider, lider: true, dono: 'anfitriao', controlado: true }]
  for (const a of aceitos) {
    const membro = limitarMembro(a.membro, config)
    if (!membro || grupo.length >= config.maximoDeJogadores || grupo.some((g) => g.classe === membro.classe)) continue
    grupo.push({ ...membro, lider: false, dono: a.id, controlado: true })
  }
  for (const m of grupoDoAnfitriao) {
    if (m === lider || grupo.length >= config.maximoDeJogadores || grupo.some((g) => g.classe === m.classe)) continue
    grupo.push({ ...m, lider: false, dono: 'anfitriao', controlado: false })
  }
  return grupo
}

// Os mobs que vão no estado: só os vivos perto de algum herói de jogador (o raio da visão com folga), os mais perto
// primeiro, no máximo "maximo" (o plano grátis do Realtime conta os bytes e as mensagens)
export function mobsPerto(mobs, herois, raio, maximo) {
  const comDistancia = []
  for (const m of mobs) {
    let perto = Infinity
    for (const h of herois) perto = Math.min(perto, Math.hypot(m.x - h.x, m.y - h.y))
    if (perto <= raio) comDistancia.push({ m, perto })
  }
  return comDistancia
    .sort((a, b) => a.perto - b.perto)
    .slice(0, maximo)
    .map((c) => c.m)
}

// A parte de cada jogador no fim: o ouro do grupo dividido igual entre os jogadores (cada um paga a sua taxa no
// próprio fim, como sempre); o XP de cada classe vai para o dono do herói daquela classe (o anfitrião fica com o XP dos
// heróis da IA, que são dele). Ninguém recebe nada pelo que o outro manda: tudo sai daqui, no anfitrião.
export function partesDoFim(ganhos, grupo) {
  // (quem saiu no meio não tem mais dono na partida: não entra na divisão)
  const jogadores = [...new Set(grupo.filter((g) => g.controlado && g.dono).map((g) => g.dono))]
  const ouroDeCada = Math.floor((ganhos.ouro ?? 0) / Math.max(1, jogadores.length))
  const partes = {}
  for (const dono of jogadores) partes[dono] = { ouro: ouroDeCada, xpPorClasse: {}, monstros: ganhos.monstros ?? 0 }
  for (const g of grupo) {
    const xp = ganhos.xpPorClasse?.[g.classe] ?? 0
    const dono = g.controlado ? g.dono : 'anfitriao'
    if (partes[dono]) partes[dono].xpPorClasse[g.classe] = (partes[dono].xpPorClasse[g.classe] ?? 0) + xp
  }
  return partes
}

// ---------- Parte 47: desmaiar, assistir e sair com a minha parte ----------

// A parte de quem sai no meio (no anfitrião): o ouro da partida até agora dividido pelos jogadores que ainda estão nela
// (ele incluído), o XP do herói dele e os monstros. O que ele leva sai do ouro do grupo (os outros dividem o resto).
export function parteDeQuemSai(ganhos, classe, jogadores) {
  const ouro = Math.floor(Math.max(0, ganhos.ouro ?? 0) / Math.max(1, jogadores))
  const xp = Math.max(0, Math.floor(ganhos.xpPorClasse?.[classe] ?? 0))
  return { ouro, xpPorClasse: xp > 0 ? { [classe]: xp } : {}, monstros: ganhos.monstros ?? 0 }
}

// A prévia do "Sair com a minha parte", antes de confirmar: o ouro (a parte dele), a taxa de personagem perdido pela
// distância de onde o herói caiu até o ponto inicial (RF48, a mesma do jogo normal; no domínio do Boss, mais alta) e o
// XP do herói dele. comTaxa: false quando ele volta de pé (o Q do convidado), sem taxa de perdido.
export function previaDaMinhaParte({ ouroDaPartida, jogadores, xp, lugar, inicio, distanciaAteABorda, comTaxa = true }) {
  const ouro = Math.floor(Math.max(0, ouroDaPartida ?? 0) / Math.max(1, jogadores))
  const distancia = Math.hypot(lugar.x - inicio.x, lugar.y - inicio.y)
  const taxa = comTaxa ? taxaNaDistancia('perdido', distancia, distanciaAteABorda, Boolean(lugar.noDominioDeBoss)) : 0
  const { taxaEmOuro, ouroRecebido } = aplicarTaxa(ouro, taxa)
  return { ouro, taxa, taxaEmOuro, ouroRecebido, xp: Math.max(0, Math.floor(xp ?? 0)) }
}

// O anfitrião confere o pedido de pegar um item do chão: o item ainda existe (quem pediu primeiro leva), o herói está
// de pé e perto (o alcance de pegar do jogo, com a folga da rede) e cabe alguma coisa na mochila dele (o convidado diz
// quanto cabe; o resto fica no chão, como no jogo sozinho).
export function quantoPega({ item, heroi, cabe, alcance, folga = 0 }) {
  if (!item) return { ok: false, quantidade: 0, motivo: 'Outro jogador pegou primeiro.' }
  if (!heroi || heroi.caido) return { ok: false, quantidade: 0, motivo: 'Desmaiado não pega itens.' }
  if (Math.hypot(item.x - heroi.x, item.y - heroi.y) > alcance + folga) return { ok: false, quantidade: 0, motivo: 'Longe demais do item.' }
  const quantidade = Math.min(item.quantidade, Math.max(0, Math.floor(cabe ?? 0)))
  if (quantidade <= 0) return { ok: false, quantidade: 0, motivo: 'A mochila está cheia.' }
  return { ok: true, quantidade }
}

// Quem a câmera segue quando o jogador assiste: os heróis dos outros jogadores (de pé primeiro), trocando com Tab ou as
// setas (passo +1 ou -1, dando a volta). candidatos: [{ id, caido }]; atual: o id seguido agora (ou null).
export function proximoParaAssistir(candidatos, atual, passo = 1) {
  if (candidatos.length === 0) return null
  const ordem = [...candidatos.filter((c) => !c.caido), ...candidatos.filter((c) => c.caido)]
  const onde = ordem.findIndex((c) => c.id === atual)
  if (onde < 0) return ordem[0].id
  return ordem[(onde + passo + ordem.length) % ordem.length].id
}

// O fim da partida online pelo desmaio (no anfitrião): sem nenhum jogador na partida (a Pedra levou todos, ou saíram),
// é o retorno forçado, como o Líder não levantado do jogo sozinho; todos caídos ao mesmo tempo, a Derrota. Um jogador
// caído ou levado não acaba a partida para os outros (Parte 47). grupo: os heróis no mapa ({ lider, pelaRede,
// controlado, caido }); jogador é o Líder desta tela ou o herói de outro jogador.
export function fimDaPartidaOnline(grupo) {
  const jogadores = grupo.filter((m) => m.lider || (m.pelaRede && m.controlado))
  if (jogadores.length === 0) return { como: 'liderNaoLevantado', resultado: 'retornoForcado', motivo: 'Todos os jogadores foram levados pela Pedra de Retorno' }
  if (!grupo.some((m) => !m.caido)) return { como: 'todosDesmaiaram', resultado: 'derrota', motivo: 'Todos os personagens desmaiaram' }
  return null
}
