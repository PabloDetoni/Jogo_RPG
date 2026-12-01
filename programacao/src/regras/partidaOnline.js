// As regras puras da PARTIDA ONLINE (Parte 45; o desenho em documentacao/Multiplayer.md). O anfitrião manda em tudo; aqui
// ficam as contas que não dependem da rede nem do Phaser: quem ocupa qual classe, o pedido de entrada, o grupo da
// partida, os mobs que vão no estado (só os perto de cada jogador), a divisão das recompensas e o fim de cada um.
import { rede as padrao } from '../dados/rede.js'
import { limitarMembro } from './rede.js'

// As classes ocupadas na sala: o Líder do anfitrião e a de cada convidado aceito (ninguém repete classe)
export function classesOcupadas(sala) {
  return new Set([sala.anfitriao?.classe, ...(sala.aceitos ?? []).map((a) => a.classe)].filter(Boolean))
}

// Dá para pedir para entrar com esta classe? (tem o personagem, a classe está livre, a sala tem lugar e está esperando)
export function podePedir(sala, classe, minhasClasses, config = padrao) {
  if (!sala || sala.estado !== 'esperando') return { ok: false, motivo: 'A partida desta sala já começou.' }
  if (1 + (sala.aceitos?.length ?? 0) >= config.maximoDeJogadores) return { ok: false, motivo: 'A sala está cheia.' }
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
