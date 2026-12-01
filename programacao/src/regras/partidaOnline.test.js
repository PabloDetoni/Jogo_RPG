import { describe, expect, it } from 'vitest'
import { rede } from '../dados/rede.js'
import { classesOcupadas, mobsPerto, montarGrupoOnline, partesDoFim, podePedir } from './partidaOnline.js'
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
    const cheia = sala(['mago', 'tanque', 'arqueiro', 'sacerdote'].map((classe) => ({ classe })))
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
    expect(estado.o).toEqual([{ id: 1, tipo: 'lobo', regiao: 'facil', x: 10, y: 20, vida: 0.5 }])
    expect(estado.mortos).toEqual([3])
  })
})
