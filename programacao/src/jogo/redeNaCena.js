import { tocarEfeito } from '../audio/gerenciador.js'
import { mundo } from '../dados/balanceamento.js'
import { itemDoCatalogo } from '../dados/itens.js'
import { rede as config } from '../dados/rede.js'
import { contaAoPegar, itemNatural } from '../regras/itensNoChao.js'
import { mobsPerto, parteDeQuemSai, partesDoFim, previaDaMinhaParte, quantoPega } from '../regras/partidaOnline.js'
import { guardarNaTrilha, lugarNaTrilha, passoPlausivel, precisaMandar } from '../regras/rede.js'
import { sessaoDeRede, ultimaNoticia } from '../rede/sessao.js'
import ItemNoChao from './entidades/ItemNoChao.js'
import { numeroFlutuante, particulas, tremerTela } from './efeitos.js'

// A REDE DENTRO DA PARTIDA (Parte 45: a partida online com combate; antes, Parte 40, só o passeio). A cena chama
// antesDeMover a cada quadro, antes de mover todo mundo, e aoTerminar no fim.
// ANFITRIÃO (manda em tudo): simula os mobs, o dano, a vida, o XP, o ouro e os drops, como numa partida sozinho. Confere
// o passo de cada convidado (passoPlausivel) e executa as ações dele (o ataque e as habilidades passam pelas mesmas
// regras da cena: recarga, mana, alcance; o impossível não acontece). Manda o estado ~10 vezes por segundo: os heróis
// (com a vida e o caído) e só os mobs perto de algum jogador (mobsPerto), mais os que morreram.
// CONVIDADO (espelho): anda com o próprio herói (responde na hora) e manda onde está e o que fez; os mobs, a vida e o
// fim vêm do anfitrião. Na tela dele, os golpes nos mobs não tiram vida (a vida vem do anfitrião) e os mobs não pensam.
// Saiu um convidado: o herói dele sai da partida (é do save dele). Saiu o anfitrião: todos voltam com o retorno forçado,
// sem perder nada. No fim, cada um recebe a sua parte (partesDoFim) e grava no próprio save.
// PARTE 47: quem desmaia tem os 30 s de sempre; a Pedra leva o herói, mas o jogador fica assistindo (a partida continua
// para os outros) ou sai com a parte dele (o convidado pede ao anfitrião: o ouro até agora dividido pelos jogadores,
// o XP do herói dele; os itens que ele pegou já estão na mochila dele). Os golpes dos mobs vão no estado (o convidado
// repete só a animação) e os itens do chão perto dos jogadores também (o convidado pede para pegar; o anfitrião confere
// quem pediu primeiro e se está perto).
export function ligarRedeNaCena(cena) {
  const { papel, grupo } = sessaoDeRede.situacao
  const anfitriao = papel === 'anfitriao'
  const trilhas = new Map() // 'h<i>' (herói) ou 'm<id>' (mob) → as amostras que chegaram
  const ultimoPasso = new Map()
  const donos = new Map((grupo ?? []).map((m, i) => [i, m.dono]))
  const membroDe = (i) => cena.grupo.find((m) => m.idNaRede === i)
  const contagem = { recebidas: 0, enviadas: 0, cortados: 0, acoes: 0, bytes: 0, golpes: 0, golpesVistos: 0, pegos: 0, recusados: 0, sairam: 0, avisosDeSaida: 0, tirosNaTela: 0, desde: performance.now() }
  const mortos = []
  const golpes = [] // anfitrião: os golpes dos mobs desde o último estado
  const fora = new Set() // os heróis que saíram da partida (levados pela Pedra ou que saíram com a parte)
  const avisados = new Set() // convidado: de quem já apareceu o aviso de saída (o anfitrião manda 2 vezes)
  const partesDadas = new Map() // anfitrião: id do convidado → a parte que ele levou (manda de novo se ele pedir)
  let ultimoEnvio = null
  let ultimoResumo = 0
  let itensEnviados = { em: 0, assinatura: '' }
  let proximoIdDeItem = 0
  let resumoDoAnfitriao = null // convidado: o último resumo da partida (para a prévia da parte)
  let esperandoParte = null // convidado: saindo com a parte, esperando a resposta
  let acabou = false

  const guardar = (chave, amostra) => {
    if (!trilhas.has(chave)) trilhas.set(chave, [])
    guardarNaTrilha(trilhas.get(chave), amostra)
  }
  const enviar = (mensagem) => {
    contagem.bytes += sessaoDeRede.enviar(mensagem)
    contagem.enviadas++
  }
  // o nome de quem joga com um herói (o anfitrião é 'anfitriao' no grupo)
  const nomeDoDono = (dono) => {
    const membros = sessaoDeRede.situacao.membros ?? []
    const achado = dono === 'anfitriao' ? membros.find((m) => m.papel === 'anfitriao') : membros.find((m) => m.id === dono)
    return achado?.nome ?? 'Outro jogador'
  }
  // os jogadores que ainda estão na partida (os heróis da IA do anfitrião também têm dono, mas não são jogadores)
  const jogadoresNaPartida = () => new Set([...donos].filter(([i, dono]) => dono && grupo?.[i]?.controlado !== false).map(([, dono]) => dono)).size

  // ---------- O que chega ----------
  const pararDeOuvir = sessaoDeRede.ouvirJogo((m) => {
    const agora = performance.now()
    contagem.recebidas++
    if (anfitriao) {
      if (m.tipo === 'eu') {
        const membro = membroDe(m.i)
        if (!membro || donos.get(m.i) !== m.de || membro.caido) return
        const passo = passoPlausivel(ultimoPasso.get(m.i), { x: m.x, y: m.y, t: agora }, membro.velocidade ?? 150)
        if (!passo.ok) contagem.cortados++
        ultimoPasso.set(m.i, { x: passo.x, y: passo.y, t: agora, credito: passo.credito })
        guardar(`h${m.i}`, { t: agora, x: passo.x, y: passo.y, mira: m.mira, andando: m.andando })
      } else if (m.tipo === 'acao') {
        // só o dono mexe no herói dele; a cena confere a recarga, a mana e o alcance (o impossível não acontece)
        const membro = membroDe(m.i)
        if (!membro || donos.get(m.i) !== m.de || membro.caido) return
        contagem.acoes++
        membro.anguloDaMira = m.angulo
        if (m.qual === 'ataque') cena.usarAtaque(membro, m.angulo)
        else cena.usarHabilidade(membro, m.indice, { angulo: m.angulo, ponto: m.ponto ?? { x: membro.x + Math.cos(m.angulo) * 120, y: membro.y + Math.sin(m.angulo) * 120 } })
      } else if (m.tipo === 'sairComParte') darAParte(m)
      else if (m.tipo === 'pegar') conferirPedidoDePegar(m)
      else if (m.tipo === 'tchau') tirarDaPartida(m.de)
      return
    }
    if (m.tipo === 'grupo') aplicarEstado(m, agora)
    else if (m.tipo === 'fim') receberFim(m)
    else if (m.tipo === 'parte' && m.para === sessaoDeRede.situacao.eu?.id) receberAParte(m)
    else if (m.tipo === 'pegou' && m.para === sessaoDeRede.situacao.eu?.id) receberOPego(m)
    else if (m.tipo === 'saiu' && m.i !== cena.lider.idNaRede && !avisados.has(m.i)) {
      avisados.add(m.i)
      contagem.avisosDeSaida++
      cena.mensagem(`${m.nome} saiu da partida com a parte dele`, 'aviso')
    }
    else if (m.tipo === 'tchau') voltarSemPerder()
  })

  // ---------- Convidado: o estado do anfitrião ----------
  function aplicarEstado(m, agora) {
    for (const h of m.m) {
      const membro = membroDe(h.i)
      if (!membro || (membro === cena.lider && cena.lider.perdidoNaRede)) continue
      // a vida e o caído vêm sempre do anfitrião (do próprio herói também); a vida que cai pisca (Parte 47: o golpe)
      const vida = Math.round(h.vida * membro.vidaMaxima)
      if (vida < membro.vida && !membro.caido && !h.caido) mostrarDano(membro, membro.vida - vida)
      membro.vida = vida
      if (h.caido && !membro.caido) cena.desmaiar(membro)
      else if (!h.caido && membro.caido) cena.levantar(membro, { vida: membro.vida })
      if (membro === cena.lider) {
        // o anfitrião viu o meu herói muito longe (cortou passos): volto para onde ele diz. Parte 69: o limite é bem
        // maior que o dos outros (correcaoDoProprioAcima), porque o anfitrião me mostra no passado (a interpolação)
        if (Math.hypot(h.x - membro.x, h.y - membro.y) > config.correcaoDoProprioAcima) membro.colocarEm(h.x, h.y)
      } else guardar(`h${h.i}`, { t: agora, x: h.x, y: h.y, mira: h.mira, andando: h.andando })
    }
    for (const o of m.o) {
      let mob = cena.inimigos.find((i) => i.idNaRede === o.id)
      if (!mob) mob = criarMobDoEspelho(o)
      if (!mob) continue
      mob.vida = Math.round(o.vida * (mob.vidaMaxima ?? mob.config?.vida ?? mob.vida))
      mob.vistoEm = agora
      if (!o.atacando) acalmar(mob)
      guardar(`m${o.id}`, { t: agora, x: o.x, y: o.y, mira: 0, andando: true })
    }
    for (const id of m.mortos) {
      const mob = cena.inimigos.find((i) => i.idNaRede === id)
      if (mob) cena.matarInimigo(mob)
      trilhas.delete(`m${id}`)
    }
    for (const g of m.golpes) repetirGolpe(g)
    for (const i of m.fora) saiuDaPartida(i)
    if (m.resumo) resumoDoAnfitriao = m.resumo
    if (m.itens) sincronizarItens(m.itens)
  }

  // Parte 47: a vida do herói caiu no anfitrião: pisca, o número sobe e, no meu herói, a tela treme
  function mostrarDano(membro, quanto) {
    membro.piscar()
    membro.fimDoPiscarDeDano = cena.agora + 300
    cena.ultimoDano = cena.agora // conta como em combate (o Esc não pausa, o Q volta a 15 s)
    numeroFlutuante(cena, membro.x, membro.y - 30, String(quanto), '#ff8f8f', 18)
    if (membro === cena.lider) {
      tremerTela(cena, 90, 0.004)
      tocarEfeito('dano')
    }
  }

  // Parte 47: o golpe que o mob deu no anfitrião, repetido aqui só pela animação (o aviso, o bote, o tiro, a marca no
  // chão do Ogro). O dano vem na vida do próximo estado: aqui ninguém leva golpe (CenaArena.membroLevaGolpe).
  function repetirGolpe(g) {
    const mob = cena.inimigos.find((i) => i.idNaRede === g.id)
    if (!mob || mob.morto) return
    mob.alvo = g.alvo === null ? null : (membroDe(g.alvo) ?? null)
    try {
      const tiros = cena.projeteis.length
      if (g.golpe === 'comecarAtaque') mob.comecarAtaque?.(g.tipo, cena.agora)
      else mob[g.golpe]?.(cena.agora)
      contagem.golpesVistos++
      if (cena.projeteis.length > tiros) contagem.tirosNaTela++
    } catch {
      // um golpe que não dá para repetir aqui (o mob ainda não tinha o aviso): fica só o dano
    }
  }

  // o mob voltou ao normal no anfitrião: o aviso que ficou aqui some
  function acalmar(mob) {
    if (!['avisando', 'bote', 'mirando', 'atacando'].includes(mob.estado)) return
    mob.estado = 'perseguindo'
    mob.apagarAviso?.()
    cena.tweens.killTweensOf(mob.escalaExtra)
    mob.escalaExtra.x = 1
    mob.escalaExtra.y = 1
    mob.destacar?.(null)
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

  // Parte 47: um herói saiu da partida (a Pedra levou ou saiu com a parte). O meu: a Pedra me levou, eu assisto ou saio.
  function saiuDaPartida(i) {
    if (fora.has(i)) return
    fora.add(i)
    if (i === cena.lider.idNaRede) {
      if (!esperandoParte && !acabou) cena.perderOLider()
      return
    }
    const membro = membroDe(i)
    if (!membro) return
    if (membro.caido) cena.efeitoDaPedra(membro)
    else particulas(cena, membro.x, membro.y, 0xfff1b0, 14, 200)
    cena.removerDoGrupo(membro)
    trilhas.delete(`h${i}`)
    cena.avisarSituacao()
  }

  // Parte 47: os itens do chão perto dos jogadores, como o anfitrião tem (os que o convidado descartou ficam só aqui)
  function sincronizarItens(lista) {
    const vistos = new Set()
    for (const c of lista) {
      vistos.add(c.id)
      const noChao = cena.itensNoChao.find((i) => i.pelaRede && i.idNaRede === c.id)
      if (noChao) {
        noChao.quantidade = c.quantidade
        continue
      }
      const item = itemDoCatalogo(c.item)
      if (!item) continue
      const novo = new ItemNoChao(cena, c.x, c.y, item, c.quantidade, itemNatural())
      novo.pelaRede = true
      novo.idNaRede = c.id
      cena.itensNoChao.push(novo)
    }
    cena.itensNoChao = cena.itensNoChao.filter((noChao) => {
      if (!noChao.pelaRede || vistos.has(noChao.idNaRede)) return true
      noChao.destruir(false)
      return false
    })
  }

  // E perto de um item que veio do anfitrião: pede para pegar, dizendo quanto cabe na mochila
  function pedirParaPegar(noChao, agora) {
    if (noChao.pedidoEm && agora - noChao.pedidoEm < 600) return
    noChao.pedidoEm = agora
    const cabe = cena.quantoCabe(noChao.item, noChao.quantidade)
    if (cabe <= 0) {
      cena.mensagem(`Mochila cheia: ${noChao.item.nome} ficou no chão`, 'alerta')
      return
    }
    enviar({ tipo: 'pegar', i: cena.lider.idNaRede, item: noChao.idNaRede, cabe })
  }

  function receberOPego(m) {
    const noChao = cena.itensNoChao.find((i) => i.pelaRede && i.idNaRede === m.item)
    const tirarDoChao = (quantidade) => {
      if (!noChao) return
      noChao.quantidade -= quantidade
      if (noChao.quantidade > 0) return
      cena.itensNoChao = cena.itensNoChao.filter((outro) => outro !== noChao)
      noChao.destruir(true)
    }
    if (!m.ok) {
      contagem.recusados++
      cena.mensagem(m.motivo ?? 'Não deu para pegar o item', 'alerta')
      if (m.motivo === 'Outro jogador pegou primeiro.') tirarDoChao(Infinity)
      return
    }
    const item = itemDoCatalogo(m.id)
    if (!item) return
    contagem.pegos += cena.receberItem(item, m.quantidade, m.conta)
    tirarDoChao(m.quantidade)
  }

  // o fim que o anfitrião mandou: a minha parte (o ouro e o XP do meu herói) entra pelo fim de sempre da cena
  function receberFim(m) {
    if (acabou) return
    const parte = m.partes[sessaoDeRede.situacao.eu?.id] ?? { ouro: 0, xpPorClasse: {}, monstros: 0 }
    acabarCom(parte, { como: m.como, resultado: m.resultado ?? undefined, motivo: m.motivo ?? undefined })
  }

  function acabarCom(parte, opcoes) {
    acabou = true
    clearTimeout(esperandoParte?.relogio)
    cena.ganhos.ouro = parte.ouro
    cena.ganhos.xpPorClasse = parte.xpPorClasse
    cena.ganhos.monstros = parte.monstros
    cena.ganhos.bonusDeBoss = 0
    terminarDaCena(opcoes)
  }

  // o anfitrião saiu (ou sumiu): o retorno forçado, sem perder nada (nada ganho, nada perdido)
  function voltarSemPerder() {
    if (acabou) return
    acabarCom({ ouro: 0, xpPorClasse: {}, monstros: 0 }, { como: 'retornoNormal', resultado: 'retornoForcado', motivo: 'Quem abriu a partida saiu: retorno forçado, sem perder nada.' })
  }

  // ---------- Convidado: sair com a minha parte (Parte 47) ----------
  // O fim que nasce na tela do convidado (o Q, a fuga, o "Sair com a minha parte") pede a parte ao anfitrião e acaba só
  // a partida dele: o resultado e a taxa saem do "como" (o Q de pé, sem taxa; a fuga, a taxa da fuga; caído ou levado
  // pela Pedra, a taxa de personagem perdido, como o Líder não levantado do jogo sozinho).
  function pedirAParte({ como, motivo }) {
    if (esperandoParte || acabou) return
    const comoValido = ['retornoNormal', 'fuga', 'liderNaoLevantado'].includes(como) ? como : 'liderNaoLevantado'
    esperandoParte = { como: comoValido, motivo, desde: performance.now() }
    cena.mensagem('Saindo com a sua parte…', 'aviso')
    const pedir = () => {
      if (acabou) return
      if (performance.now() - esperandoParte.desde > config.msEsperandoAParte) {
        // o anfitrião não respondeu: a parte pela última conta que ele mandou (ele já pode ter tirado do grupo)
        const r = resumoDoAnfitriao ?? { ouro: 0, jogadores: 1, xpPorClasse: {} }
        acabarCom(parteDeQuemSai(r, cena.lider.classe, r.jogadores), { como: esperandoParte.como, motivo })
        return
      }
      enviar({ tipo: 'sairComParte', i: cena.lider.idNaRede, como: esperandoParte.como })
      esperandoParte.relogio = setTimeout(pedir, 1000)
    }
    pedir()
    cena.avisarSituacao()
  }

  function receberAParte(m) {
    if (acabou || !esperandoParte) return
    acabarCom(m, { como: esperandoParte.como, motivo: esperandoParte.motivo })
  }

  // ---------- Anfitrião ----------
  // o convidado saiu (fechou a tela ou caiu a internet): o herói dele sai da partida
  function tirarDaPartida(id) {
    for (const [i, dono] of donos) {
      if (dono !== id) continue
      donos.set(i, null)
      fora.add(i)
      const membro = membroDe(i)
      if (membro) cena.removerDoGrupo(membro)
      trilhas.delete(`h${i}`)
    }
    cena.verificarFim()
  }

  // Parte 47: o convidado sai com a parte dele: o ouro até agora dividido pelos jogadores que ainda estão (sai do ouro do
  // grupo), o XP do herói dele, e o herói sai da partida. Os outros veem o aviso.
  function darAParte(m) {
    const ja = partesDadas.get(m.de)
    if (ja) {
      enviar({ tipo: 'parte', para: m.de, ...ja })
      return
    }
    if (donos.get(m.i) !== m.de) return
    const classe = grupo?.[m.i]?.classe
    const parte = parteDeQuemSai(cena.ganhos, classe, jogadoresNaPartida())
    cena.ganhos.ouro = Math.max(0, cena.ganhos.ouro - parte.ouro)
    partesDadas.set(m.de, parte)
    donos.set(m.i, null)
    fora.add(m.i)
    contagem.sairam++
    const membro = membroDe(m.i)
    if (membro) {
      particulas(cena, membro.x, membro.y, 0xfff1b0, 14, 200)
      cena.removerDoGrupo(membro)
    }
    trilhas.delete(`h${m.i}`)
    enviar({ tipo: 'parte', para: m.de, ...parte })
    const nome = nomeDoDono(m.de)
    for (let vez = 0; vez < 2; vez++) setTimeout(() => !acabou && sessaoDeRede.enviar({ tipo: 'saiu', nome, i: m.i }), vez * 500)
    cena.mensagem(`${nome} saiu da partida com a parte dele`, 'aviso')
    cena.verificarFim()
    cena.avisarSituacao()
  }

  // Parte 47: o convidado quer pegar um item do chão: quem pediu primeiro leva, se ainda existe e se ele está perto
  function conferirPedidoDePegar(m) {
    const membro = membroDe(m.i)
    if (!membro || donos.get(m.i) !== m.de) return
    const noChao = cena.itensNoChao.find((i) => i.idNaRede === m.item)
    const r = quantoPega({ item: noChao ?? null, heroi: membro, cabe: m.cabe, alcance: mundo.coleta.alcance, folga: config.folgaParaPegar })
    if (!r.ok) {
      contagem.recusados++
      enviar({ tipo: 'pegou', para: m.de, item: m.item, ok: false, motivo: r.motivo })
      return
    }
    const conta = contaAoPegar(noChao)
    noChao.quantidade -= r.quantidade
    if (noChao.quantidade <= 0) {
      cena.itensNoChao = cena.itensNoChao.filter((outro) => outro !== noChao)
      noChao.destruir(true)
    }
    contagem.pegos += r.quantidade
    itensEnviados = { em: 0, assinatura: '' } // a lista muda: vai no próximo estado
    enviar({ tipo: 'pegou', para: m.de, item: m.item, ok: true, id: noChao.item.id, quantidade: r.quantidade, conta })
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

  // Parte 47: os itens do chão perto dos jogadores (só quando a lista muda, ou de tempos em tempos)
  function itensParaMandar(jogadores, agoraDaRede) {
    const perto = []
    for (const noChao of cena.itensNoChao) {
      let menor = Infinity
      for (const h of jogadores) menor = Math.min(menor, Math.hypot(noChao.x - h.x, noChao.y - h.y))
      if (menor <= config.raioDosItens) perto.push({ noChao, menor })
    }
    perto.sort((a, b) => a.menor - b.menor)
    const lista = perto.slice(0, config.itensNoEstado).map(({ noChao }) => {
      if (!Number.isInteger(noChao.idNaRede)) noChao.idNaRede = ++proximoIdDeItem
      return [noChao.idNaRede, noChao.item.id, Math.round(noChao.x), Math.round(noChao.y), noChao.quantidade]
    })
    const assinatura = lista.map((c) => `${c[0]}:${c[4]}`).join(',')
    if (assinatura === itensEnviados.assinatura && agoraDaRede - itensEnviados.em < config.msEntreItens) return null
    itensEnviados = { em: agoraDaRede, assinatura }
    return lista
  }

  function mandar(agoraDaRede) {
    const lider = cena.lider
    if (!anfitriao) {
      if (lider.perdidoNaRede || esperandoParte || acabou) return
      const atual = { x: lider.x, y: lider.y, mira: cena.anguloDaMira ?? 0, andando: Math.hypot(lider.querida.x, lider.querida.y) > 1 }
      if (!precisaMandar(ultimoEnvio, agoraDaRede, atual, config.msEntreComandos)) return
      ultimoEnvio = { em: agoraDaRede, ...atual }
      enviar({ tipo: 'eu', i: lider.idNaRede, ...atual })
      return
    }
    const herois = cena.grupo.filter((m) => Number.isInteger(m.idNaRede))
    // (Parte 47: os mobs e os itens perto de todos os jogadores, o anfitrião também: quem assiste vê os outros)
    const jogadores = herois.filter((m) => m.lider || m.pelaRede)
    const mobs = mobsPerto(
      cena.inimigos.filter((i) => !i.morto && Number.isInteger(i.idNaRede)),
      jogadores,
      config.raioDosMobs,
      config.mobsNoEstado,
    )
    const atual = {
      x: herois.reduce((soma, m) => soma + m.x, 0) + mobs.reduce((soma, m) => soma + m.x, 0),
      y: herois.reduce((soma, m) => soma + m.y + m.vida, 0) + mobs.reduce((soma, m) => soma + m.y + m.vida, 0),
      mira: cena.anguloDaMira ?? 0,
      andando: mortos.length > 0 || golpes.length > 0 || herois.some((m) => Math.hypot(m.corpo.body?.velocity.x ?? 0, m.corpo.body?.velocity.y ?? 0) > 1),
    }
    if (!precisaMandar(ultimoEnvio, agoraDaRede, atual, config.msEntreEstados)) return
    ultimoEnvio = { em: agoraDaRede, ...atual }
    const um = (v) => Math.round(v * 10) / 10
    const fracao = (atual, maximo) => Math.round((Math.max(0, atual) / Math.max(1, maximo)) * 100) / 100
    const atacando = (i) => (['avisando', 'bote', 'mirando', 'atacando'].includes(i.estado) ? 1 : 0)
    const mensagem = {
      tipo: 'grupo',
      m: herois.map((m) => [m.idNaRede, um(m.x), um(m.y), um(m.anguloDaMira ?? 0), fracao(m.vida, m.vidaMaxima), m.caido ? 1 : 0, Math.hypot(m.corpo.body?.velocity.x ?? 0, m.corpo.body?.velocity.y ?? 0) > 1 ? 1 : 0]),
      o: mobs.map((i) => [i.idNaRede, i.tipo ?? (i.ehBoss ? 'ogro' : 'lobo'), i.regiao ?? '', um(i.x), um(i.y), fracao(i.vida, i.vidaMaxima ?? i.config?.vida ?? i.vida), atacando(i)]),
      mortos: mortos.splice(0),
    }
    if (fora.size > 0) mensagem.fora = [...fora]
    if (golpes.length > 0) {
      mensagem.g = golpes.splice(0)
      contagem.golpes += mensagem.g.length
    }
    if (agoraDaRede - ultimoResumo >= config.msEntreResumos) {
      ultimoResumo = agoraDaRede
      mensagem.p = [cena.ganhos.ouro, jogadoresNaPartida(), cena.ganhos.xpPorClasse]
    }
    const itens = itensParaMandar(jogadores.length > 0 ? jogadores : [lider], agoraDaRede)
    if (itens) mensagem.c = itens
    enviar(mensagem)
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
  const terminarDaCena = cena.terminar.bind(cena)
  if (!anfitriao) {
    const usarAtaque = cena.usarAtaque.bind(cena)
    cena.usarAtaque = (membro, angulo) => {
      const fez = usarAtaque(membro, angulo)
      if (fez && membro === cena.lider) enviar({ tipo: 'acao', i: membro.idNaRede, qual: 'ataque', angulo })
      return fez
    }
    const soltarFlecha = cena.soltarFlecha.bind(cena)
    cena.soltarFlecha = (membro, angulo) => {
      const ia = Boolean(membro.puxando)
      soltarFlecha(membro, angulo)
      if (ia && membro === cena.lider) enviar({ tipo: 'acao', i: membro.idNaRede, qual: 'ataque', angulo })
    }
    const usarHabilidade = cena.usarHabilidade.bind(cena)
    cena.usarHabilidade = (membro, indice, mira) => {
      const fez = usarHabilidade(membro, indice, mira)
      if (fez && membro === cena.lider) enviar({ tipo: 'acao', i: membro.idNaRede, qual: 'habilidade', indice, angulo: mira?.angulo ?? 0, ponto: mira?.ponto ?? null })
      return fez
    }
    // Parte 47: o fim que nasce aqui (o Q, a fuga, o "Sair com a minha parte") pede a parte ao anfitrião primeiro
    cena.terminar = (opcoes) => {
      if (acabou || cena.terminou) return
      pedirAParte(opcoes)
    }
  }

  const desligar = () => {
    pararDeOuvir()
    clearTimeout(esperandoParte?.relogio)
  }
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
    // anfitrião (Parte 47): o golpe do mob vai no próximo estado (o convidado repete a animação)
    golpeDoMob(mob, golpe, tipo) {
      if (!anfitriao || !Number.isInteger(mob.idNaRede) || golpes.length >= 40) return
      golpes.push([mob.idNaRede, golpe, Number.isInteger(mob.alvo?.idNaRede) ? mob.alvo.idNaRede : -1, tipo])
    },
    // Parte 47: um herói saiu da partida (a Pedra levou). No anfitrião vai no estado; o convidado levado para de mandar.
    foraDaPartida(i) {
      if (Number.isInteger(i)) fora.add(i)
    },
    pedirParaPegar,
    // Parte 47: o que o HUD mostra a quem desmaiou (a contagem vem da situação de sempre)
    situacaoParaOHud() {
      const lider = cena.lider
      const assistindo = cena.assistindo
      return {
        anfitriao,
        caido: Boolean(lider.caido),
        perdido: Boolean(lider.perdidoNaRede),
        assistindo: assistindo ? { nome: nomeDoDono(assistindo.dono), classe: assistindo.classe, caido: Boolean(assistindo.caido) } : null,
        podeAssistir: cena.candidatosParaAssistir().length > 0,
        saindo: Boolean(esperandoParte),
        parte: lider.caido ? this.previa() : null,
      }
    },
    // a prévia do "Sair com a minha parte" (o anfitrião, pelas contas dele; o convidado, pelo último resumo que chegou)
    previa() {
      const lider = cena.lider
      const r = anfitriao ? { ouro: cena.ganhos.ouro, jogadores: jogadoresNaPartida(), xpPorClasse: cena.ganhos.xpPorClasse } : (resumoDoAnfitriao ?? { ouro: 0, jogadores: 1, xpPorClasse: {} })
      const perdido = cena.perdidos.find((p) => !p.daRede && p.classe === lider.classe)
      const lugar = perdido ?? { x: lider.x, y: lider.y, noDominioDeBoss: cena.noDominioDeBoss(lider) }
      const contas = previaDaMinhaParte({ ouroDaPartida: r.ouro, jogadores: r.jogadores, xp: r.xpPorClasse?.[lider.classe] ?? 0, lugar, inicio: cena.mapa.inicio, distanciaAteABorda: cena.mapa.distanciaAteABorda })
      return { ...contas, itens: Object.entries(cena.ganhos.coletados).map(([id, quantidade]) => ({ id, quantidade })) }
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
    situacao: () => ({
      papel,
      contagem: { ...contagem },
      segundos: (performance.now() - contagem.desde) / 1000,
      mobsNaTela: cena.inimigos.filter((i) => i.pelaRede).length,
      itensNaTela: cena.itensNoChao.filter((i) => i.pelaRede).length,
      donos: Object.fromEntries(donos),
      fora: [...fora],
      ouroDoGrupo: anfitriao ? cena.ganhos.ouro : (resumoDoAnfitriao?.ouro ?? null),
    }),
  }
}
