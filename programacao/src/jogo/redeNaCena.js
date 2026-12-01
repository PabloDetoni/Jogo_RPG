import { rede as config } from '../dados/rede.js'
import { mobsPerto, partesDoFim } from '../regras/partidaOnline.js'
import { guardarNaTrilha, lugarNaTrilha, passoPlausivel, precisaMandar } from '../regras/rede.js'
import { sessaoDeRede, ultimaNoticia } from '../rede/sessao.js'

// A REDE DENTRO DA PARTIDA (Parte 45: a partida online com combate; antes, Parte 40, só o passeio). A cena chama
// antesDeMover a cada quadro, antes de mover todo mundo, e aoTerminar no fim.
// ANFITRIÃO (manda em tudo): simula os mobs, o dano, a vida, o XP, o ouro e os drops, como numa partida sozinho. Confere
// o passo de cada convidado (passoPlausivel) e executa as ações dele (o ataque e as habilidades passam pelas mesmas
// regras da cena: recarga, mana, alcance; o impossível não acontece). Manda o estado ~12 vezes por segundo: os heróis
// (com a vida e o caído) e só os mobs perto de algum jogador (mobsPerto), mais os que morreram.
// CONVIDADO (espelho): anda com o próprio herói (responde na hora) e manda onde está e o que fez; os mobs, a vida e o
// fim vêm do anfitrião. Na tela dele, os golpes nos mobs não tiram vida (a vida vem do anfitrião) e os mobs não pensam.
// Saiu um convidado: o herói dele sai da partida (é do save dele). Saiu o anfitrião: todos voltam com o retorno forçado,
// sem perder nada. No fim, cada um recebe a sua parte (partesDoFim) e grava no próprio save.
export function ligarRedeNaCena(cena) {
  const { papel, grupo } = sessaoDeRede.situacao
  const anfitriao = papel === 'anfitriao'
  const trilhas = new Map() // 'h<i>' (herói) ou 'm<id>' (mob) → as amostras que chegaram
  const ultimoPasso = new Map()
  const donos = new Map((grupo ?? []).map((m, i) => [i, m.dono]))
  const membroDe = (i) => cena.grupo.find((m) => m.idNaRede === i)
  const contagem = { recebidas: 0, enviadas: 0, cortados: 0, acoes: 0, bytes: 0, desde: performance.now() }
  const mortos = []
  let ultimoEnvio = null
  let acabou = false

  const guardar = (chave, amostra) => {
    if (!trilhas.has(chave)) trilhas.set(chave, [])
    guardarNaTrilha(trilhas.get(chave), amostra)
  }

  // ---------- O que chega ----------
  const pararDeOuvir = sessaoDeRede.ouvirJogo((m) => {
    const agora = performance.now()
    contagem.recebidas++
    if (anfitriao && m.tipo === 'eu') {
      const membro = membroDe(m.i)
      if (!membro || donos.get(m.i) !== m.de || membro.caido) return
      const passo = passoPlausivel(ultimoPasso.get(m.i), { x: m.x, y: m.y, t: agora }, membro.velocidade ?? 150)
      if (!passo.ok) contagem.cortados++
      ultimoPasso.set(m.i, { x: passo.x, y: passo.y, t: agora })
      guardar(`h${m.i}`, { t: agora, x: passo.x, y: passo.y, mira: m.mira, andando: m.andando })
    } else if (anfitriao && m.tipo === 'acao') {
      // só o dono mexe no herói dele; a cena confere a recarga, a mana e o alcance (o impossível não acontece)
      const membro = membroDe(m.i)
      if (!membro || donos.get(m.i) !== m.de) return
      contagem.acoes++
      membro.anguloDaMira = m.angulo
      if (m.qual === 'ataque') cena.usarAtaque(membro, m.angulo)
      else cena.usarHabilidade(membro, m.indice, { angulo: m.angulo, ponto: m.ponto ?? { x: membro.x + Math.cos(m.angulo) * 120, y: membro.y + Math.sin(m.angulo) * 120 } })
    } else if (!anfitriao && m.tipo === 'grupo') {
      aplicarEstado(m, agora)
    } else if (!anfitriao && m.tipo === 'fim') {
      receberFim(m)
    } else if (m.tipo === 'tchau') {
      if (anfitriao) tirarDaPartida(m.de)
      else voltarSemPerder()
    }
  })

  // ---------- Convidado: o estado do anfitrião ----------
  function aplicarEstado(m, agora) {
    for (const h of m.m) {
      const membro = membroDe(h.i)
      if (!membro) continue
      // a vida e o caído vêm sempre do anfitrião (do próprio herói também)
      membro.vida = Math.round(h.vida * membro.vidaMaxima)
      if (h.caido && !membro.caido) cena.desmaiar(membro)
      else if (!h.caido && membro.caido) cena.levantar(membro, { vida: membro.vida })
      if (membro === cena.lider) {
        // o anfitrião viu o meu herói muito longe (cortou um passo): volto para onde ele diz
        if (Math.hypot(h.x - membro.x, h.y - membro.y) > config.teletransporteAcima) membro.colocarEm(h.x, h.y)
      } else guardar(`h${h.i}`, { t: agora, x: h.x, y: h.y, mira: h.mira, andando: h.andando })
    }
    for (const o of m.o) {
      let mob = cena.inimigos.find((i) => i.idNaRede === o.id)
      if (!mob) mob = criarMobDoEspelho(o)
      if (!mob) continue
      mob.vida = Math.round(o.vida * (mob.vidaMaxima ?? mob.config?.vida ?? mob.vida))
      mob.vistoEm = agora
      guardar(`m${o.id}`, { t: agora, x: o.x, y: o.y, mira: 0, andando: true })
    }
    for (const id of m.mortos) {
      const mob = cena.inimigos.find((i) => i.idNaRede === id)
      if (mob) cena.matarInimigo(mob)
      trilhas.delete(`m${id}`)
    }
  }

  function criarMobDoEspelho(o) {
    try {
      const mob = o.tipo === 'ogro' ? cena.criarOgro({ x: o.x, y: o.y }) : cena.criarMobDoMundo(o.tipo, o.regiao || 'facil', { x: o.x, y: o.y })
      mob.idNaRede = o.id
      mob.pelaRede = true
      mob.colocarEm(o.x, o.y)
      return mob
    } catch {
      return null
    }
  }

  // o fim que o anfitrião mandou: a minha parte (o ouro e o XP do meu herói) entra pelo fim de sempre da cena
  function receberFim(m) {
    if (acabou) return
    const parte = m.partes[sessaoDeRede.situacao.eu?.id] ?? { ouro: 0, xpPorClasse: {}, monstros: 0 }
    acabou = true
    cena.ganhos.ouro = parte.ouro
    cena.ganhos.xpPorClasse = parte.xpPorClasse
    cena.ganhos.monstros = parte.monstros
    cena.ganhos.bonusDeBoss = 0
    cena.terminar({ como: m.como, resultado: m.resultado ?? undefined, motivo: m.motivo ?? undefined })
  }

  // o anfitrião saiu (ou sumiu): o retorno forçado, sem perder nada (nada ganho, nada perdido)
  function voltarSemPerder() {
    if (acabou) return
    acabou = true
    cena.ganhos.ouro = 0
    cena.ganhos.xpPorClasse = {}
    cena.ganhos.monstros = 0
    cena.terminar({ como: 'retornoNormal', resultado: 'retornoForcado', motivo: 'Quem abriu a partida saiu: retorno forçado, sem perder nada.' })
  }

  // ---------- Anfitrião: o convidado saiu ----------
  function tirarDaPartida(id) {
    for (const [i, dono] of donos) {
      if (dono !== id) continue
      donos.set(i, null)
      const membro = membroDe(i)
      if (membro) cena.removerDoGrupo(membro)
      trilhas.delete(`h${i}`)
    }
  }

  // ---------- A cada quadro ----------
  function mostrarOsDaRede(agoraDaRede, segundos) {
    const mexer = (entidade, chave) => {
      const lugar = lugarNaTrilha(trilhas.get(chave) ?? [], agoraDaRede)
      if (!lugar) return
      const corpo = entidade.corpo.body
      if (!corpo) return
      const dx = lugar.x - entidade.x
      const dy = lugar.y - entidade.y
      corpo.reset(lugar.x, lugar.y)
      if (Math.hypot(dx, dy) < config.teletransporteAcima) corpo.velocity.set(dx / segundos, dy / segundos)
      entidade.querida = { x: 0, y: 0 }
      if (entidade.atualizarMira) {
        entidade.anguloDaMira = lugar.mira
        entidade.atualizarMira(lugar.mira)
      }
    }
    for (const membro of cena.grupo) if (membro.pelaRede) mexer(membro, `h${membro.idNaRede}`)
    if (!anfitriao) {
      for (const mob of [...cena.inimigos]) {
        if (!mob.pelaRede) continue
        // longe de todos os jogadores, o anfitrião para de mandar: o mob some da tela do convidado
        if (agoraDaRede - (mob.vistoEm ?? 0) > config.msSemVerOMob) {
          cena.removerMobDaRede(mob)
          trilhas.delete(`m${mob.idNaRede}`)
        } else mexer(mob, `m${mob.idNaRede}`)
      }
    }
  }

  function mandar(agoraDaRede) {
    const lider = cena.lider
    if (!anfitriao) {
      const atual = { x: lider.x, y: lider.y, mira: cena.anguloDaMira ?? 0, andando: Math.hypot(lider.querida.x, lider.querida.y) > 1 }
      if (!precisaMandar(ultimoEnvio, agoraDaRede, atual, config.msEntreComandos)) return
      ultimoEnvio = { em: agoraDaRede, ...atual }
      contagem.bytes += sessaoDeRede.enviar({ tipo: 'eu', i: lider.idNaRede, ...atual })
      contagem.enviadas++
      return
    }
    const herois = cena.grupo.filter((m) => Number.isInteger(m.idNaRede))
    const jogadores = herois.filter((m) => m.lider || m.pelaRede)
    const mobs = mobsPerto(
      cena.inimigos.filter((i) => !i.morto && Number.isInteger(i.idNaRede)),
      jogadores.filter((m) => m.pelaRede),
      config.raioDosMobs,
      config.mobsNoEstado,
    )
    const atual = {
      x: herois.reduce((soma, m) => soma + m.x, 0) + mobs.reduce((soma, m) => soma + m.x, 0),
      y: herois.reduce((soma, m) => soma + m.y + m.vida, 0) + mobs.reduce((soma, m) => soma + m.y + m.vida, 0),
      mira: cena.anguloDaMira ?? 0,
      andando: mortos.length > 0 || herois.some((m) => Math.hypot(m.corpo.body?.velocity.x ?? 0, m.corpo.body?.velocity.y ?? 0) > 1),
    }
    if (!precisaMandar(ultimoEnvio, agoraDaRede, atual, config.msEntreEstados)) return
    ultimoEnvio = { em: agoraDaRede, ...atual }
    const um = (v) => Math.round(v * 10) / 10
    const fracao = (atual, maximo) => Math.round((Math.max(0, atual) / Math.max(1, maximo)) * 100) / 100
    contagem.bytes += sessaoDeRede.enviar({
      tipo: 'grupo',
      m: herois.map((m) => [m.idNaRede, um(m.x), um(m.y), um(m.anguloDaMira ?? 0), fracao(m.vida, m.vidaMaxima), m.caido ? 1 : 0, Math.hypot(m.corpo.body?.velocity.x ?? 0, m.corpo.body?.velocity.y ?? 0) > 1 ? 1 : 0]),
      o: mobs.map((i) => [i.idNaRede, i.tipo ?? (i.ehBoss ? 'ogro' : 'lobo'), i.regiao ?? '', um(i.x), um(i.y), fracao(i.vida, i.vidaMaxima ?? i.config?.vida ?? i.vida)]),
      mortos: mortos.splice(0),
    })
    contagem.enviadas++
  }

  // Sem notícia: o convidado sai da partida; o anfitrião sumido acaba a partida (o prazo começa depois de carregar)
  const comecou = performance.now()
  function conferirNoticias(agoraDaRede) {
    const desde = (id) => Math.max(ultimaNoticia.get(id) ?? 0, comecou + config.msParaCarregar)
    if (!anfitriao) {
      if (sessaoDeRede.situacao.fase === 'acabou' || agoraDaRede - desde(sessaoDeRede.idDoAnfitriao) > config.msSemNoticiaDoAnfitriao) voltarSemPerder()
      return
    }
    for (const [, dono] of donos) if (dono && dono !== 'anfitriao' && agoraDaRede - desde(dono) > config.msSemNoticiaDoConvidado) tirarDaPartida(dono)
  }

  // ---------- Convidado: o que eu faço vai para o anfitrião ----------
  if (!anfitriao) {
    const usarAtaque = cena.usarAtaque.bind(cena)
    cena.usarAtaque = (membro, angulo) => {
      const fez = usarAtaque(membro, angulo)
      if (fez && membro === cena.lider) contagem.bytes += sessaoDeRede.enviar({ tipo: 'acao', i: membro.idNaRede, qual: 'ataque', angulo })
      return fez
    }
    const soltarFlecha = cena.soltarFlecha.bind(cena)
    cena.soltarFlecha = (membro, angulo) => {
      const ia = Boolean(membro.puxando)
      soltarFlecha(membro, angulo)
      if (ia && membro === cena.lider) contagem.bytes += sessaoDeRede.enviar({ tipo: 'acao', i: membro.idNaRede, qual: 'ataque', angulo })
    }
    const usarHabilidade = cena.usarHabilidade.bind(cena)
    cena.usarHabilidade = (membro, indice, mira) => {
      const fez = usarHabilidade(membro, indice, mira)
      if (fez && membro === cena.lider) contagem.bytes += sessaoDeRede.enviar({ tipo: 'acao', i: membro.idNaRede, qual: 'habilidade', indice, angulo: mira?.angulo ?? 0, ponto: mira?.ponto ?? null })
      return fez
    }
  }

  const desligar = () => pararDeOuvir()
  cena.events.once('shutdown', desligar)
  cena.events.once('destroy', desligar)

  return {
    papel,
    contagem,
    antesDeMover(segundos) {
      const agoraDaRede = performance.now()
      mostrarOsDaRede(agoraDaRede, Math.max(segundos, 0.001))
      mandar(agoraDaRede)
      conferirNoticias(agoraDaRede)
    },
    // anfitrião: o mob que morreu vai no próximo estado (os convidados o tiram da tela)
    mobMorreu(mob) {
      if (anfitriao && Number.isInteger(mob.idNaRede)) mortos.push(mob.idNaRede)
    },
    // anfitrião: no fim, cada um recebe a sua parte; o anfitrião fica com a dele no próprio fim
    aoTerminar(fim) {
      if (!anfitriao) return fim
      // (quem saiu no meio ficou sem dono: não entra na divisão do ouro)
      const grupoDaPartida = (grupo ?? []).map((g, i) => ({ ...g, dono: donos.has(i) ? donos.get(i) : g.dono }))
      const partes = partesDoFim({ ouro: fim.ouroGanho, xpPorClasse: fim.xpPorClasse, monstros: fim.monstros }, grupoDaPartida)
      const paraOsOutros = Object.fromEntries(Object.entries(partes).filter(([id]) => id !== 'anfitriao'))
      // (o resultado sai do "como", igual para todos; o anfitrião manda 3 vezes porque o Broadcast não garante a entrega)
      for (let vez = 0; vez < 3; vez++) setTimeout(() => sessaoDeRede.enviar({ tipo: 'fim', partes: paraOsOutros, resultado: fim.resultado ?? null, como: fim.como, motivo: fim.motivo ?? null }), vez * 400)
      const minha = partes.anfitriao ?? { ouro: fim.ouroGanho, xpPorClasse: fim.xpPorClasse }
      return { ...fim, ouroGanho: minha.ouro, xpPorClasse: minha.xpPorClasse }
    },
    // para o roteiro testar:rede
    situacao: () => ({ papel, contagem: { ...contagem }, segundos: (performance.now() - contagem.desde) / 1000, mobsNaTela: cena.inimigos.filter((i) => i.pelaRede).length, donos: Object.fromEntries(donos) }),
  }
}
