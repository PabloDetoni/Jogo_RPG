import { describe, expect, it } from 'vitest'
import { rede } from '../dados/rede.js'
import { classesOcupadas, fimDaPartidaOnline, mobsPerto, montarGrupoOnline, parteDeQuemSai, partesDoFim, podePedir, previaDaMinhaParte, proximoParaAssistir, quantoPega } from './partidaOnline.js'
import { lerMensagem } from './rede.js'

const membro = (classe, extra = {}) => ({ classe, nivel: 3, vidaMaxima: 120, manaMaxima: 80, velocidade: 150, ...extra })
const sala = (aceitos = []) => ({ estado: 'esperando', anfitriao: { classe: 'guerreiro' }, aceitos })

describe('a partida online (Parte 45)', () => {
  it('ninguém repete classe: as ocupadas são a do Líder do anfitrião e a de cada aceito', () => {
    const s = sala([{ classe: 'mago' }])
    expect([...classesOcupadas(s)].sort()).toEqual(['guerreiro', 'mago'])
    expect(podePedir(s, 'mago', ['mago', 'tanque'])).toMatchObject({ ok: false, motivo: 'Outro jogador já escolheu esta classe.' })
    expect(podePedir(s, 'tanque', ['mago'])).toMatchObject({ ok: false, motivo: 'Você não tem um personagem desta classe.' })
    expect(podePedir(s, 'tanque', ['tanque']).ok).toBe(true)
    expect(podePedir({ ...s, estado: 'jogando' }, 'tanque', ['tanque']).ok).toBe(false)
    const cheia = sala(['mago', 'arqueiro'].map((classe) => ({ classe }))) // Parte 47: 3 jogadores por sala
    expect(podePedir(cheia, 'tanque', ['tanque'])).toMatchObject({ ok: false, motivo: 'A sala está cheia.' })
  })

  it('o grupo: o Líder do anfitrião, os heróis dos convidados (conferidos) e os outros do anfitrião com a IA, até 5', () => {
    const doAnfitriao = [membro('guerreiro', { lider: true }), membro('mago'), membro('sacerdote')]
    const grupo = montarGrupoOnline(doAnfitriao, [{ id: 'b', membro: membro('mago', { vidaMaxima: 99999 }) }, { id: 'c', membro: membro('arqueiro') }])
    expect(grupo.map((g) => [g.classe, g.dono, g.controlado])).toEqual([
      ['guerreiro', 'anfitriao', true],
      ['mago', 'b', true],
      ['arqueiro', 'c', true],
      ['sacerdote', 'anfitriao', false],
    ])
    expect(grupo[1].vidaMaxima).toBe(rede.limitesDoMembro.vidaMaxima[1])
  })

  it('o estado leva só os mobs perto de algum jogador, os mais perto primeiro, até o máximo', () => {
    const mobs = [{ id: 1, x: 0, y: 0 }, { id: 2, x: 1000, y: 0 }, { id: 3, x: 100, y: 0 }, { id: 4, x: 5000, y: 0 }]
    expect(mobsPerto(mobs, [{ x: 0, y: 0 }], 500, 10).map((m) => m.id)).toEqual([1, 3])
    expect(mobsPerto(mobs, [{ x: 0, y: 0 }, { x: 1000, y: 0 }], 500, 2).map((m) => m.id)).toEqual([1, 2])
  })

  it('no fim, cada jogador recebe a sua parte: o ouro dividido e o XP do herói dele (a IA do anfitrião é do anfitrião)', () => {
    const grupo = [
      { classe: 'guerreiro', dono: 'anfitriao', controlado: true },
      { classe: 'mago', dono: 'b', controlado: true },
      { classe: 'sacerdote', dono: 'anfitriao', controlado: false },
    ]
    const partes = partesDoFim({ ouro: 101, monstros: 4, xpPorClasse: { guerreiro: 30, mago: 20, sacerdote: 10 } }, grupo)
    expect(partes.anfitriao).toEqual({ ouro: 50, monstros: 4, xpPorClasse: { guerreiro: 30, sacerdote: 10 } })
    expect(partes.b).toEqual({ ouro: 50, monstros: 4, xpPorClasse: { mago: 20 } })
    // quem saiu no meio (sem dono) não entra na divisão do ouro
    const semB = partesDoFim({ ouro: 120, xpPorClasse: {} }, [grupo[0], { ...grupo[1], dono: null }, { classe: 'tanque', dono: 'c', controlado: true }])
    expect(Object.keys(semB).sort()).toEqual(['anfitriao', 'c'])
    expect(semB.c.ouro).toBe(60)
  })

  it('as mensagens novas são conferidas: um pedido com classe que não existe, uma ação sem ângulo e um fim com ouro negativo não passam como vieram', () => {
    expect(lerMensagem({ tipo: 'pedido', de: 'b', nome: 'Bia', classe: 'dragao', membro: membro('mago') })).toBe(null)
    expect(lerMensagem({ tipo: 'acao', de: 'b', i: 1, qual: 'ataque' })).toBe(null)
    expect(lerMensagem({ tipo: 'acao', de: 'b', i: 1, qual: 'habilidade', angulo: 0, indice: 7 })).toBe(null)
    expect(lerMensagem({ tipo: 'acao', de: 'b', i: 1, qual: 'ataque', angulo: 1.5 })).toMatchObject({ qual: 'ataque', angulo: 1.5 })
    const fim = lerMensagem({ tipo: 'fim', de: 'a', como: 'retornoNormal', partes: { b: { ouro: -500, xpPorClasse: { mago: 20, dragao: 999 }, monstros: 2 } } })
    expect(fim.partes.b).toEqual({ ouro: 0, monstros: 2, xpPorClasse: { mago: 20 } })
    const estado = lerMensagem({ tipo: 'grupo', de: 'a', m: [], o: [[1, 'lobo', 'facil', 10, 20, 0.5], [2, 'x', 'facil', 'longe', 0, 1]], mortos: [3, 'x'] })
    expect(estado.o).toEqual([{ id: 1, tipo: 'lobo', regiao: 'facil', x: 10, y: 20, vida: 0.5, atacando: false }])
    expect(estado.mortos).toEqual([3])
  })
})

describe('desmaiar, assistir e sair com a minha parte (Parte 47)', () => {
  it('a sala tem no máximo 3 jogadores (o plano grátis do Realtime)', () => {
    expect(rede.jogadoresNaSala).toBe(3)
    expect(podePedir(sala([{ classe: 'mago' }]), 'tanque', ['tanque']).ok).toBe(true)
  })

  it('quem sai leva o ouro até agora dividido pelos jogadores que ainda estão e o XP do herói dele', () => {
    expect(parteDeQuemSai({ ouro: 100, xpPorClasse: { mago: 40, arqueiro: 12 }, monstros: 5 }, 'arqueiro', 3)).toEqual({ ouro: 33, xpPorClasse: { arqueiro: 12 }, monstros: 5 })
    expect(parteDeQuemSai({ ouro: 0, xpPorClasse: {} }, 'mago', 2)).toEqual({ ouro: 0, xpPorClasse: {}, monstros: 0 })
  })

  it('a prévia mostra a taxa de personagem perdido pela distância, a mesma do jogo sozinho', () => {
    const inicio = { x: 0, y: 0 }
    const perto = previaDaMinhaParte({ ouroDaPartida: 200, jogadores: 2, xp: 30.7, lugar: { x: 0, y: 0 }, inicio, distanciaAteABorda: 1000 })
    expect(perto).toEqual({ ouro: 100, taxa: 1, taxaEmOuro: 1, ouroRecebido: 99, xp: 30 })
    const naBorda = previaDaMinhaParte({ ouroDaPartida: 200, jogadores: 2, xp: 0, lugar: { x: 1000, y: 0 }, inicio, distanciaAteABorda: 1000 })
    expect(naBorda.taxa).toBe(6)
    expect(naBorda.ouroRecebido).toBe(94)
    const noBoss = previaDaMinhaParte({ ouroDaPartida: 200, jogadores: 2, xp: 0, lugar: { x: 1000, y: 0, noDominioDeBoss: true }, inicio, distanciaAteABorda: 1000 })
    expect(noBoss.taxa).toBeGreaterThan(6)
    expect(previaDaMinhaParte({ ouroDaPartida: 200, jogadores: 2, xp: 0, lugar: { x: 1000, y: 0 }, inicio, distanciaAteABorda: 1000, comTaxa: false }).taxa).toBe(0)
  })

  it('pegar um item: quem pede primeiro leva, de pé e perto, só o que cabe na mochila', () => {
    const item = { x: 100, y: 100, quantidade: 3 }
    const heroi = { x: 110, y: 100, caido: false }
    expect(quantoPega({ item, heroi, cabe: 5, alcance: 40 })).toEqual({ ok: true, quantidade: 3 })
    expect(quantoPega({ item, heroi, cabe: 2, alcance: 40 })).toEqual({ ok: true, quantidade: 2 })
    expect(quantoPega({ item: null, heroi, cabe: 5, alcance: 40 })).toMatchObject({ ok: false, motivo: 'Outro jogador pegou primeiro.' })
    expect(quantoPega({ item, heroi: { ...heroi, caido: true }, cabe: 5, alcance: 40 }).ok).toBe(false)
    expect(quantoPega({ item, heroi: { x: 300, y: 100 }, cabe: 5, alcance: 40, folga: 60 })).toMatchObject({ ok: false, motivo: 'Longe demais do item.' })
    expect(quantoPega({ item, heroi, cabe: 0, alcance: 40 })).toMatchObject({ ok: false, motivo: 'A mochila está cheia.' })
  })

  it('assistir: Tab e as setas trocam entre os outros jogadores (os de pé primeiro), dando a volta', () => {
    const candidatos = [{ id: 1, caido: true }, { id: 2, caido: false }, { id: 3, caido: false }]
    expect(proximoParaAssistir(candidatos, null)).toBe(2)
    expect(proximoParaAssistir(candidatos, 2)).toBe(3)
    expect(proximoParaAssistir(candidatos, 3)).toBe(1)
    expect(proximoParaAssistir(candidatos, 2, -1)).toBe(1)
    expect(proximoParaAssistir([], 2)).toBe(null)
  })

  it('as mensagens novas são conferidas (sair com a parte, a parte, quem saiu, pegar e pegou, e o estado)', () => {
    expect(lerMensagem({ tipo: 'sairComParte', de: 'b', i: 1, como: 'liderNaoLevantado' })).toMatchObject({ i: 1, como: 'liderNaoLevantado' })
    expect(lerMensagem({ tipo: 'sairComParte', de: 'b', i: 1, como: 'grandeVitoria' })).toBe(null)
    expect(lerMensagem({ tipo: 'parte', de: 'a', para: 'b', ouro: 33.9, xpPorClasse: { arqueiro: 12, dragao: 9 }, monstros: 2 })).toMatchObject({ ouro: 33, xpPorClasse: { arqueiro: 12 } })
    expect(lerMensagem({ tipo: 'saiu', de: 'a', nome: 'TesteB', i: 1 })).toMatchObject({ nome: 'TesteB', i: 1 })
    expect(lerMensagem({ tipo: 'pegar', de: 'b', i: 1, item: 7, cabe: 3 })).toMatchObject({ item: 7, cabe: 3 })
    expect(lerMensagem({ tipo: 'pegou', de: 'a', para: 'b', item: 7, ok: true, id: 'trigo', quantidade: 2, conta: true })).toMatchObject({ ok: true, id: 'trigo', quantidade: 2 })
    expect(lerMensagem({ tipo: 'pegou', de: 'a', para: 'b', item: 7, ok: false, motivo: 'Outro jogador pegou primeiro.' })).toMatchObject({ ok: false, quantidade: 0 })
    const estado = lerMensagem({
      tipo: 'grupo',
      de: 'a',
      m: [[0, 1, 2, 0, 1, 0, 0]],
      o: [[5, 'lobo', 'facil', 10, 10, 1, 1]],
      mortos: [],
      fora: [2, 9],
      g: [[5, 'avisar', 0, null], [5, 'roubar', 0], [6, 'comecarAtaque', 1, 'pisao']],
      p: [120, 2, { mago: 10 }],
      c: [[3, 'trigo', 5, 5, 2], [4, 'trigo', 5, 5, 0]],
    })
    expect(estado.o[0].atacando).toBe(true)
    expect(estado.fora).toEqual([2])
    expect(estado.golpes).toEqual([{ id: 5, golpe: 'avisar', alvo: 0, tipo: null }, { id: 6, golpe: 'comecarAtaque', alvo: 1, tipo: 'pisao' }])
    expect(estado.resumo).toEqual({ ouro: 120, jogadores: 2, xpPorClasse: { mago: 10 } })
    expect(estado.itens).toEqual([{ id: 3, item: 'trigo', x: 5, y: 5, quantidade: 2 }])
    expect(lerMensagem({ tipo: 'grupo', de: 'a', m: [], o: [], mortos: [] }).itens).toBe(null)
  })

  it('o fim pelo desmaio: um jogador caído ou levado não acaba a partida dos outros', () => {
    const lider = { lider: true, caido: true }
    const convidado = { pelaRede: true, controlado: true, caido: false }
    const daIA = { pelaRede: false, controlado: false, caido: false }
    expect(fimDaPartidaOnline([lider, convidado, daIA])).toBe(null)
    expect(fimDaPartidaOnline([convidado])).toBe(null) // o Líder do anfitrião foi levado: o convidado continua
    expect(fimDaPartidaOnline([daIA])).toMatchObject({ como: 'liderNaoLevantado', resultado: 'retornoForcado' })
    expect(fimDaPartidaOnline([])).toMatchObject({ como: 'liderNaoLevantado' })
    expect(fimDaPartidaOnline([lider, { ...convidado, caido: true }, { ...daIA, caido: true }])).toMatchObject({ como: 'todosDesmaiaram', resultado: 'derrota' })
  })
})
