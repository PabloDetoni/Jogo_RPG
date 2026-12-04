import { describe, expect, it } from 'vitest'
import { rede } from '../dados/rede.js'
import { sorteador } from './justa.js'
import { codigoValido, gerarCodigo, grupoParaACena, guardarNaTrilha, lerMensagem, limitarMembro, lugarNaTrilha, montarGrupoDaSala, normalizarCodigo, passoPlausivel, precisaMandar, mensagensPorSegundoNoPico } from './rede.js'

const membro = (classe, extra = {}) => ({ classe, nivel: 3, vidaMaxima: 120, manaMaxima: 80, velocidade: 150, ...extra })

describe('o código da sala', () => {
  it('tem 5 letras, sem as que se confundem, e sai sempre válido', () => {
    const sorteio = sorteador(5)
    for (let i = 0; i < 200; i++) {
      const codigo = gerarCodigo(sorteio)
      expect(codigoValido(codigo)).toBe(true)
      expect(codigo).not.toMatch(/[IO01]/)
    }
  })
  it('o que a pessoa digita vira o código (minúsculas, espaços e traços)', () => {
    expect(normalizarCodigo(' ab-c 2d ')).toBe('ABC2D')
    expect(codigoValido(normalizarCodigo('ab-c 2d'))).toBe(true)
    expect(codigoValido('ABCD')).toBe(false)
    expect(codigoValido('ABCDO')).toBe(false)
  })
})

describe('as mensagens: tudo o que chega é conferido', () => {
  it('ignora o que não é do jeito certo', () => {
    expect(lerMensagem(null)).toBe(null)
    expect(lerMensagem({ tipo: 'ganhei1000deOuro', de: 'x' })).toBe(null)
    expect(lerMensagem({ tipo: 'eu', de: 'x', i: 0, x: 'muito', y: 2, mira: 0 })).toBe(null)
    expect(lerMensagem({ tipo: 'eu', de: 'x', i: 9, x: 1, y: 2, mira: 0 })).toBe(null)
    expect(lerMensagem({ tipo: 'eu', i: 0, x: 1, y: 2, mira: 0 })).toBe(null)
    expect(lerMensagem({ tipo: 'eu', de: 'x', i: 1, x: 1, y: 2, mira: 0.5, andando: 1 })).toEqual({ tipo: 'eu', de: 'x', i: 1, x: 1, y: 2, mira: 0.5, andando: true })
  })
  it('o herói de um convidado: só a classe conhecida e os números dentro do possível', () => {
    expect(limitarMembro({ classe: 'dragao' })).toBe(null)
    const trapaca = limitarMembro(membro('mago', { vidaMaxima: 99999, velocidade: 5000, nivel: 999, lider: true }))
    expect(trapaca).toMatchObject({ classe: 'mago', vidaMaxima: rede.limitesDoMembro.vidaMaxima[1], velocidade: rede.limitesDoMembro.velocidade[1], nivel: rede.limitesDoMembro.nivel[1], lider: false })
    expect(limitarMembro(membro('mago', { vidaMaxima: Infinity })).vidaMaxima).toBe(rede.limitesDoMembro.vidaMaxima[0])
  })
  it('o estado do grupo: só heróis com números de verdade, a vida entre 0 e 1', () => {
    const m = lerMensagem({ tipo: 'grupo', de: 'a', m: [[0, 10, 20, 0.1, 0.5, 0, 1], [1, 5, 5, 0, 7, 1, 0], ['x', 1, 1, 1, 1, 1, 0], [2, 1, 1]] })
    expect(m.m).toEqual([
      { i: 0, x: 10, y: 20, mira: 0.1, vida: 0.5, caido: false, andando: true },
      { i: 1, x: 5, y: 5, mira: 0, vida: 1, caido: true, andando: false },
    ])
  })
  it('a sala jogando traz o grupo conferido; sem grupo, é ignorada', () => {
    const sala = lerMensagem({ tipo: 'sala', de: 'a', estado: 'jogando', versao: 2, membros: [{ id: 'a', nome: 'Ana', classe: 'guerreiro', indice: 0 }], grupo: [{ ...membro('guerreiro'), lider: true }, { ...membro('mago'), dono: 'b' }] })
    expect(sala.grupo.map((g) => [g.classe, g.dono, g.lider])).toEqual([['guerreiro', 'anfitriao', true], ['mago', 'b', false]])
    expect(lerMensagem({ tipo: 'sala', de: 'a', estado: 'jogando', membros: [] })).toBe(null)
  })
})

describe('o grupo da sala: quem controla qual herói', () => {
  const doAnfitriao = [{ ...membro('mago') }, { ...membro('guerreiro'), lider: true }, { ...membro('sacerdote') }]
  it('o Líder do anfitrião vem primeiro e é dele; o convidado pega o herói da classe dele', () => {
    const { grupo, donos } = montarGrupoDaSala(doAnfitriao, [{ id: 'b', membro: membro('sacerdote') }])
    expect(grupo[0]).toMatchObject({ classe: 'guerreiro', lider: true, dono: 'anfitriao' })
    expect(donos.b).toBe(grupo.findIndex((g) => g.classe === 'sacerdote'))
    expect(grupo[donos.b].dono).toBe('b')
  })
  it('sem a classe dele, pega o primeiro aliado livre; nunca o Líder do anfitrião', () => {
    const { grupo, donos } = montarGrupoDaSala(doAnfitriao, [{ id: 'b', membro: membro('guerreiro') }, { id: 'c', membro: membro('arqueiro') }])
    expect(donos.b).toBe(1)
    expect(donos.c).toBe(2)
    expect(grupo[0].dono).toBe('anfitriao')
  })
  it('sem aliado livre, o herói do convidado entra no grupo (até 5; na rede a classe pode repetir); com o grupo cheio, assiste', () => {
    const sozinho = [{ ...membro('guerreiro'), lider: true }]
    const { grupo, donos } = montarGrupoDaSala(sozinho, [{ id: 'b', membro: membro('guerreiro') }, { id: 'c', membro: membro('arqueiro') }])
    expect(grupo.map((g) => g.classe)).toEqual(['guerreiro', 'guerreiro', 'arqueiro'])
    expect(donos).toEqual({ b: 1, c: 2 })
    const cheio = montarGrupoDaSala(sozinho, ['b', 'c', 'd', 'e', 'f'].map((id) => ({ id, membro: membro('mago') })))
    expect(cheio.grupo).toHaveLength(rede.maximoDeJogadores)
    expect(cheio.donos.f).toBe(null)
  })
  it('na cena: o "Líder" é o herói de quem joga; os heróis dos outros jogadores vêm pela rede', () => {
    const { grupo, donos } = montarGrupoDaSala(doAnfitriao, [{ id: 'b', membro: membro('mago') }])
    const noAnfitriao = grupoParaACena(grupo, 0, 'anfitriao')
    expect(noAnfitriao.map((m) => [m.lider, m.pelaRede])).toEqual([[true, false], [false, true], [false, false]])
    const noConvidado = grupoParaACena(grupo, donos.b, 'convidado')
    expect(noConvidado.map((m) => [m.lider, m.pelaRede])).toEqual([[false, true], [true, false], [false, true]])
    expect(noConvidado.map((m) => m.idNaRede)).toEqual([0, 1, 2])
  })
})

describe('a trilha da interpolação: os outros andam suave', () => {
  it('fica entre as duas amostras em volta do instante (com o atraso), e a mira gira pelo lado curto', () => {
    const trilha = []
    guardarNaTrilha(trilha, { t: 1000, x: 0, y: 0, mira: 3 })
    guardarNaTrilha(trilha, { t: 1080, x: 16, y: 8, mira: -3 })
    const meio = lugarNaTrilha(trilha, 1040 + rede.atrasoDaInterpolacao)
    expect(meio.x).toBeCloseTo(8)
    expect(meio.y).toBeCloseTo(4)
    expect(Math.abs(meio.mira)).toBeGreaterThan(3) // passou pelo π, não pelo zero
  })
  it('depois da última amostra, continua no rumo só um pouco e para; antes da primeira, fica nela', () => {
    const trilha = []
    guardarNaTrilha(trilha, { t: 0, x: 0, y: 0, mira: 0 })
    guardarNaTrilha(trilha, { t: 100, x: 10, y: 0, mira: 0 })
    expect(lugarNaTrilha(trilha, -500).x).toBe(0)
    const longe = lugarNaTrilha(trilha, 100000)
    expect(longe.x).toBeCloseTo(10 + (10 / 100) * rede.extrapolarAte)
    // parou (a última amostra diz que não anda mais): fica nela, sem passar do ponto
    guardarNaTrilha(trilha, { t: 200, x: 12, y: 0, mira: 0, andando: false })
    expect(lugarNaTrilha(trilha, 100000).x).toBe(12)
  })
  it('amostra fora de ordem é ignorada e a trilha não cresce sem fim', () => {
    const trilha = []
    for (let i = 0; i < 50; i++) guardarNaTrilha(trilha, { t: i * 10, x: i, y: 0, mira: 0 })
    guardarNaTrilha(trilha, { t: 5, x: 999, y: 0, mira: 0 })
    expect(trilha.length).toBe(rede.maximoDeAmostras)
    expect(trilha.some((a) => a.x === 999)).toBe(false)
  })
  it('um herói andando em linha reta, com estados chegando a cada 80 ms, anda sem pulos na tela (quadro a quadro)', () => {
    const trilha = []
    let maiorPasso = 0
    let antes = null
    for (let agora = 0; agora < 2000; agora += 16) {
      if (agora % 80 === 0) guardarNaTrilha(trilha, { t: agora, x: agora * 0.2, y: 0, mira: 0 })
      const lugar = lugarNaTrilha(trilha, agora)
      if (antes) maiorPasso = Math.max(maiorPasso, lugar.x - antes.x)
      antes = lugar
    }
    expect(maiorPasso).toBeLessThanOrEqual(0.2 * 16 + 0.01) // nunca mais que um quadro de caminhada
  })
})

describe('o passo do convidado: o anfitrião confere', () => {
  it('o passo normal passa; o rápido demais é cortado no máximo', () => {
    expect(passoPlausivel(null, { x: 5, y: 5, t: 0 }, 150).ok).toBe(true)
    expect(passoPlausivel({ x: 0, y: 0, t: 0 }, { x: 10, y: 0, t: 66 }, 150)).toMatchObject({ ok: true, x: 10, y: 0 })
    const teletransporte = passoPlausivel({ x: 0, y: 0, t: 0 }, { x: 900, y: 0, t: 66 }, 150)
    expect(teletransporte.ok).toBe(false)
    // o máximo do passo mais o crédito de uma esquiva (Parte 69)
    expect(teletransporte.x).toBeCloseTo((150 * rede.folgaDoPasso * Math.max(66, rede.msEntreComandos)) / 1000 + rede.pixelsDeSobra + rede.esquivaDoConvidado.distanciaExtra)
  })
  it('a velocidade de trapaça não passa do teto, mesmo com o herói dizendo que é rápido', () => {
    const r = passoPlausivel({ x: 0, y: 0, t: 0 }, { x: 5000, y: 0, t: 1000 }, 99999)
    expect(r.x).toBeCloseTo(rede.velocidadeMaxima + rede.pixelsDeSobra + rede.esquivaDoConvidado.distanciaExtra)
  })
  it('Parte 69: a esquiva do convidado passa inteira (em 2 mensagens), mas só uma a cada recarga', () => {
    // andando a 150 px/s, a 100 ms por mensagem; a esquiva de 160 px em 150 ms cai entre duas mensagens
    let passo = { x: 0, y: 0, t: 0, credito: null }
    const andar = (x, t) => {
      const r = passoPlausivel(passo, { x, y: 0, t }, 150)
      passo = { x: r.x, y: r.y, t, credito: r.credito }
      return r
    }
    expect(andar(15, 100).ok).toBe(true)
    expect(andar(15 + 15 + 107, 200).ok).toBe(true) // o começo da esquiva
    expect(andar(137 + 53 + 15, 300).ok).toBe(true) // o resto dela
    expect(passo.x).toBe(205)
    // outra esquiva logo em seguida (antes da recarga): cortada
    const r = andar(205 + 160, 400)
    expect(r.ok).toBe(false)
    // depois da recarga, a esquiva passa de novo
    passo = { ...passo, x: 205, t: 1100 }
    expect(andar(205 + 170, 1200).ok).toBe(true)
  })
})

describe('mandar só quando vale a pena', () => {
  const ultimo = { em: 0, x: 0, y: 0, mira: 0, andando: false }
  it('parado: só a cada meio segundo; andando: no máximo a cada intervalo', () => {
    expect(precisaMandar(null, 0, ultimo, 66)).toBe(true)
    expect(precisaMandar(ultimo, 100, { x: 0, y: 0, mira: 0, andando: false }, 66)).toBe(false)
    expect(precisaMandar(ultimo, rede.msParado, { x: 0, y: 0, mira: 0, andando: false }, 66)).toBe(true)
    expect(precisaMandar(ultimo, 30, { x: 20, y: 0, mira: 0, andando: true }, 66)).toBe(false)
    expect(precisaMandar(ultimo, 70, { x: 20, y: 0, mira: 0, andando: true }, 66)).toBe(true)
    expect(precisaMandar(ultimo, 70, { x: 0, y: 0, mira: 1, andando: false }, 66)).toBe(true)
  })
})

describe('a banda no plano grátis (Parte 47)', () => {
  it('com 3 jogadores o pico cabe nas 100 mensagens por segundo do plano grátis; com 5, não', () => {
    expect(mensagensPorSegundoNoPico(3)).toBeLessThanOrEqual(100)
    expect(mensagensPorSegundoNoPico(5)).toBeGreaterThan(100)
    expect(mensagensPorSegundoNoPico(rede.jogadoresNaSala)).toBeLessThanOrEqual(100)
  })
})
