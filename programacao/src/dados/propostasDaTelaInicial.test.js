import { describe, expect, it } from 'vitest'
import { propostaPedida, propostasDaTelaInicial } from './propostasDaTelaInicial.js'

describe('as propostas de tela inicial (Parte 41)', () => {
  it('só valem no npm run dev, e só 1, 2 e 3', () => {
    expect(propostaPedida('?tela-inicial=2', true)).toBe(2)
    expect(propostaPedida('?tela-inicial=2', false)).toBe(0)
    expect(propostaPedida('?tela-inicial=9', true)).toBe(0)
    expect(propostaPedida('', true)).toBe(0)
  })
  it('cada uma tem nome e id diferentes', () => {
    const lista = Object.values(propostasDaTelaInicial)
    expect(new Set(lista.map((p) => p.id)).size).toBe(3)
    expect(lista.every((p) => p.nome)).toBe(true)
  })
})
