import { describe, expect, it } from 'vitest'
import { numerosEditaveis, raizesDoBalanceamento } from '../dados/numerosEditaveis.js'
import { aplicarNumeros, diferencaDoCodigo, escreverNumero, lerNumero, retratoDosNumeros, validarNumeros } from './balanceamentoPublicado.js'

const editaveis = [
  { chave: 'mundo.mobs.lobo.vida', min: 1, max: 1000 },
  { chave: 'mundo.ogro.pisao.dano', min: 0, max: 500 },
]
const raizes = () => ({ mundo: { mobs: { lobo: { vida: 185 } }, ogro: { pisao: { dano: 90 } } } })

describe('números publicados por cima dos do código', () => {
  it('lê e escreve pelo caminho; nada novo nasce', () => {
    const r = raizes()
    expect(lerNumero(r, 'mundo.ogro.pisao.dano')).toBe(90)
    expect(escreverNumero(r, 'mundo.mobs.lobo.vida', 200)).toBe(true)
    expect(r.mundo.mobs.lobo.vida).toBe(200)
    expect(escreverNumero(r, 'mundo.mobs.cervo.vida', 5)).toBe(false)
    expect(r.mundo.mobs.cervo).toBeUndefined()
  })
  it('só aceita número conhecido e dentro do limite', () => {
    const { validos, recusados } = validarNumeros({ 'mundo.mobs.lobo.vida': '250', 'mundo.ogro.pisao.dano': 9999, 'outra.coisa': 1, 'mundo.mobs.lobo.xp': NaN }, editaveis)
    expect(validos).toEqual({ 'mundo.mobs.lobo.vida': 250 })
    expect(recusados.sort()).toEqual(['mundo.mobs.lobo.xp', 'mundo.ogro.pisao.dano', 'outra.coisa'])
  })
  it('aplica os válidos e ignora os inválidos (vale o do código)', () => {
    const r = raizes()
    expect(aplicarNumeros(r, { 'mundo.mobs.lobo.vida': 300, 'mundo.ogro.pisao.dano': -1 }, editaveis)).toEqual({ aplicados: 1, recusados: ['mundo.ogro.pisao.dano'] })
    expect(r.mundo.mobs.lobo.vida).toBe(300)
    expect(r.mundo.ogro.pisao.dano).toBe(90)
    expect(aplicarNumeros(r, null, editaveis).aplicados).toBe(0)
  })
  it('o retrato e só o que mudou', () => {
    const codigo = retratoDosNumeros(raizes(), editaveis)
    expect(codigo).toEqual({ 'mundo.mobs.lobo.vida': 185, 'mundo.ogro.pisao.dano': 90 })
    expect(diferencaDoCodigo({ 'mundo.mobs.lobo.vida': 185, 'mundo.ogro.pisao.dano': 100 }, codigo)).toEqual({ 'mundo.ogro.pisao.dano': 100 })
  })
})

describe('a lista dos números editáveis do jogo', () => {
  it('todos existem de verdade no código, são números e estão dentro do próprio limite', () => {
    expect(numerosEditaveis.length).toBeGreaterThan(50)
    for (const e of numerosEditaveis) {
      const valor = lerNumero(raizesDoBalanceamento, e.chave)
      expect(Number.isFinite(valor), e.chave).toBe(true)
      expect(valor, e.chave).toBeGreaterThanOrEqual(e.min)
      expect(valor, e.chave).toBeLessThanOrEqual(e.max)
      expect(e.nome.length, e.chave).toBeGreaterThan(3)
    }
  })
  it('as chaves não se repetem', () => {
    expect(new Set(numerosEditaveis.map((e) => e.chave)).size).toBe(numerosEditaveis.length)
  })
})

describe('as metas como dados (a aba Balanceamento)', async () => {
  const { conferirMetas } = await import('./metasDoBalanceamento.js')
  it('com os números do código, todas as metas ficam verdes', () => {
    const metas = conferirMetas()
    expect(metas.length).toBeGreaterThanOrEqual(10)
    expect(metas.filter((m) => !m.ok).map((m) => m.id)).toEqual([])
  })
  it('um lobo com vida absurda deixa metas vermelhas (e volta ao normal)', () => {
    const vida = raizesDoBalanceamento.mundo.mobs.lobo.vida
    raizesDoBalanceamento.mundo.mobs.lobo.vida = 100000
    try {
      expect(conferirMetas().find((m) => m.id === 'loboSozinho').ok).toBe(false)
    } finally {
      raizesDoBalanceamento.mundo.mobs.lobo.vida = vida
    }
  })
})
