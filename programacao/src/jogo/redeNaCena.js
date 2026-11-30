import { rede as config } from '../dados/rede.js'
import { guardarNaTrilha, lugarNaTrilha, passoPlausivel, precisaMandar } from '../regras/rede.js'
import { sessaoDeRede, ultimaNoticia } from '../rede/sessao.js'

// A REDE DENTRO DA PARTIDA (Parte 40, protótipo: o passeio em rede na Floresta). A cena chama antesDeMover a cada
// quadro, antes de mover todo mundo.
// - Cada jogador anda com o próprio herói na própria tela (sem esperar a rede: responde na hora) e manda onde ele está.
// - O anfitrião confere cada passo (passoPlausivel: ninguém anda mais rápido que pode) e manda o grupo inteiro (os
//   heróis dos jogadores e os aliados da IA) umas 12 vezes por segundo.
// - Os heróis que vêm pela rede ("pelaRede") não pensam nem esbarram em ninguém nesta tela: aparecem onde a trilha
//   diz, um pouquinho no passado, entre os dois últimos estados (lugarNaTrilha), e andam suave.
// - Sem notícia de um convidado (ou ele saiu), a IA volta a controlar o herói dele. O anfitrião saiu: acabou para todos.
export function ligarRedeNaCena(cena) {
  const { papel, grupo } = sessaoDeRede.situacao
  const trilhas = new Map() // idNaRede → as amostras que chegaram
  const ultimoPasso = new Map() // (anfitrião) idNaRede → o último passo aceito
  const donos = new Map((grupo ?? []).map((m, i) => [i, m.dono]))
  const donosDoComeco = new Map(donos)
  const foramEmbora = new Set() // (anfitrião) quem saiu de vez ("tchau"): não volta a controlar o herói
  const comecou = performance.now()
  const membroDe = (i) => cena.grupo.find((m) => m.idNaRede === i)
  const contagem = { recebidas: 0, enviadas: 0, cortados: 0 }
  let ultimoEnvio = null
  let acabou = false

  const guardar = (i, amostra) => {
    if (!trilhas.has(i)) trilhas.set(i, [])
    guardarNaTrilha(trilhas.get(i), amostra)
  }

  const pararDeOuvir = sessaoDeRede.ouvirJogo((m) => {
    const agora = performance.now()
    contagem.recebidas++
    if (papel === 'anfitriao' && m.tipo === 'eu') {
      // só o dono mexe no herói dele, e o passo é conferido
      const membro = membroDe(m.i)
      if (!membro || donosDoComeco.get(m.i) !== m.de || foramEmbora.has(m.de)) return
      // voltou a dar notícia depois de a IA assumir (a internet piscou): o herói é dele de novo
      if (!membro.pelaRede) {
        donos.set(m.i, m.de)
        membro.pelaRede = true
        ultimoPasso.delete(m.i)
      }
      const passo = passoPlausivel(ultimoPasso.get(m.i), { x: m.x, y: m.y, t: agora }, membro.velocidade ?? 150)
      if (!passo.ok) contagem.cortados++
      ultimoPasso.set(m.i, { x: passo.x, y: passo.y, t: agora })
      guardar(m.i, { t: agora, x: passo.x, y: passo.y, mira: m.mira, andando: m.andando })
    } else if (papel === 'convidado' && m.tipo === 'grupo') {
      for (const h of m.m) {
        if (h.i === cena.lider.idNaRede) {
          // o meu herói: se o anfitrião o vê muito longe (cortou um passo, por exemplo), volto para onde ele diz
          if (Math.hypot(h.x - cena.lider.x, h.y - cena.lider.y) > config.teletransporteAcima) cena.lider.colocarEm(h.x, h.y)
        } else guardar(h.i, { t: agora, x: h.x, y: h.y, mira: h.mira, andando: h.andando })
      }
    } else if (m.tipo === 'tchau') {
      if (papel === 'anfitriao') {
        foramEmbora.add(m.de)
        devolverParaAIA(m.de)
      }
      else terminar()
    }
  })

  // O convidado foi embora (ou sumiu): a IA volta para o herói dele
  function devolverParaAIA(id) {
    for (const [i, dono] of donos) {
      if (dono !== id) continue
      donos.set(i, 'anfitriao')
      const membro = membroDe(i)
      if (membro) {
        membro.pelaRede = false
        membro.parar()
      }
      trilhas.delete(i)
    }
  }

  function terminar() {
    if (acabou) return
    acabou = true
    cena.ponte?.avisar('rede', { acabou: true, aviso: sessaoDeRede.situacao.aviso })
  }

  function mostrarOsDaRede(agoraDaRede, segundos) {
    for (const membro of cena.grupo) {
      if (!membro.pelaRede) continue
      const lugar = lugarNaTrilha(trilhas.get(membro.idNaRede) ?? [], agoraDaRede)
      if (!lugar) continue
      const corpo = membro.corpo.body
      const dx = lugar.x - membro.x
      const dy = lugar.y - membro.y
      corpo.reset(lugar.x, lugar.y)
      // a velocidade só para o desenho saber que anda e para que lado (a posição é a da trilha)
      if (Math.hypot(dx, dy) < config.teletransporteAcima) corpo.velocity.set(dx / segundos, dy / segundos)
      membro.querida = { x: 0, y: 0 }
      membro.anguloDaMira = lugar.mira
      membro.atualizarMira?.(lugar.mira)
    }
  }

  function mandar(agoraDaRede) {
    const lider = cena.lider
    if (papel === 'convidado') {
      const atual = { x: lider.x, y: lider.y, mira: cena.anguloDaMira ?? 0, andando: Math.hypot(lider.querida.x, lider.querida.y) > 1 }
      if (!precisaMandar(ultimoEnvio, agoraDaRede, atual, config.msEntreComandos)) return
      ultimoEnvio = { em: agoraDaRede, ...atual }
      sessaoDeRede.enviar({ tipo: 'eu', i: lider.idNaRede, ...atual })
      contagem.enviadas++
    } else {
      const herois = cena.grupo.filter((m) => Number.isInteger(m.idNaRede))
      const atual = {
        x: herois.reduce((soma, m) => soma + m.x, 0),
        y: herois.reduce((soma, m) => soma + m.y, 0),
        mira: cena.anguloDaMira ?? 0,
        andando: herois.some((m) => Math.hypot(m.corpo.body.velocity.x, m.corpo.body.velocity.y) > 1),
      }
      if (!precisaMandar(ultimoEnvio, agoraDaRede, atual, config.msEntreEstados)) return
      ultimoEnvio = { em: agoraDaRede, ...atual }
      const arredondar = (v) => Math.round(v * 10) / 10
      contagem.enviadas++
      sessaoDeRede.enviar({ tipo: 'grupo', m: herois.map((m) => [m.idNaRede, arredondar(m.x), arredondar(m.y), arredondar(m.anguloDaMira ?? 0), Math.round((m.vida / m.vidaMaxima) * 100) / 100, m.caido ? 1 : 0, Math.hypot(m.corpo.body.velocity.x, m.corpo.body.velocity.y) > 1 ? 1 : 0]) })
    }
  }

  // Sem notícia: o convidado volta para a IA; o anfitrião sumido acaba a partida
  // (o prazo só começa depois do tempo de carregar a Floresta, que pode demorar mais num computador que no outro)
  function conferirNoticias(agoraDaRede) {
    const desde = (id) => Math.max(ultimaNoticia.get(id) ?? 0, comecou + config.msParaCarregar)
    if (papel === 'convidado') {
      if (sessaoDeRede.situacao.fase === 'acabou' || agoraDaRede - desde(sessaoDeRede.idDoAnfitriao) > config.msSemNoticiaDoAnfitriao) terminar()
      return
    }
    for (const [, dono] of donos) {
      if (dono !== 'anfitriao' && agoraDaRede - desde(dono) > config.msSemNoticiaDoConvidado) devolverParaAIA(dono)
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
    // para o roteiro testar:rede
    situacao: () => ({ papel, contagem: { ...contagem }, trilhas: Object.fromEntries([...trilhas].map(([i, t]) => [i, t.length])), donos: Object.fromEntries(donos) }),
  }
}
