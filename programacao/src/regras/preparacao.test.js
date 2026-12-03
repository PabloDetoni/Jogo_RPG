import { describe, expect, it } from 'vitest'
import { lugaresNosPedestais, prontoParaComecar, recomendacoesDaPreparacao } from './preparacao.js'

const permanentes = [
  { classe: 'guerreiro', nivel: 3 },
  { classe: 'mago', nivel: 2 },
  { classe: 'sacerdote', nivel: 4 },
]

describe('Preparação (Partes 54 e 63)', () => {
  it('o Líder fica no pedestal do meio; os outros em volta; por padrão todos vão', () => {
    const herois = lugaresNosPedestais({ permanentes, lider: 'mago' })
    expect(herois.find((h) => h.lider).classe).toBe('mago')
    expect(herois.find((h) => h.lider).pedestal).toBe(2)
    expect(herois.every((h) => h.vai)).toBe(true)
    expect(new Set(herois.map((h) => h.pedestal)).size).toBe(3)
  })

  it('quem fica no Reino não vai; o Líder sempre vai; o temporário vai sempre e nunca é Líder', () => {
    const herois = lugaresNosPedestais({ permanentes, temporarios: [{ classe: 'tanque', nivel: 3 }], lider: 'guerreiro', ficam: ['mago', 'guerreiro'] })
    expect(herois.find((h) => h.classe === 'mago').vai).toBe(false)
    expect(herois.find((h) => h.classe === 'guerreiro').vai).toBe(true)
    const tanque = herois.find((h) => h.classe === 'tanque')
    expect(tanque.vai && tanque.temporario && !tanque.lider).toBe(true)
  })

  it('o Começar partida diz o que falta', () => {
    expect(prontoParaComecar({ herois: [], lider: null }).motivo).toMatch(/Líder/)
    const herois = lugaresNosPedestais({ permanentes, lider: 'mago' })
    expect(prontoParaComecar({ herois, lider: 'mago', viagem: { ok: false, motivo: 'faltam 10 de ouro' } })).toEqual({ ok: false, motivo: 'Caravana: faltam 10 de ouro' })
    expect(prontoParaComecar({ herois, lider: 'mago' }).ok).toBe(true)
  })

  it('as recomendações: o Sacerdote, as poções e o nível da região', () => {
    const semSacerdote = lugaresNosPedestais({ permanentes, lider: 'guerreiro', ficam: ['sacerdote'] })
    const lista = recomendacoesDaPreparacao({ herois: semSacerdote, levar: {}, mochila: [] })
    expect(lista.some((t) => /Sacerdote/.test(t))).toBe(true)
    expect(lista.some((t) => /poções/.test(t))).toBe(true)
    expect(lista.some((t) => /Média pede nível 7/.test(t))).toBe(true)
    const comTudo = recomendacoesDaPreparacao({ herois: lugaresNosPedestais({ permanentes: permanentes.map((p) => ({ ...p, nivel: 20 })), lider: 'guerreiro' }), levar: { pocaoDeVida: 2 }, mochila: [{ id: 'pocaoDeVida', quantidade: 3 }] })
    expect(comTudo).toEqual([])
  })
})
