import { describe, expect, it } from 'vitest'
import { criacaoParaItem, efeitoDoJogo, validarCriacao } from './criacoes.js'

const pocao = {
  tipo: 'item',
  nome: 'Poção azul',
  descricao: 'Recupera mana.',
  temImagem: true,
  campos: { peso: '1', preco: '30', raridade: 'incomum' },
  efeito: { id: 'mana', porcento: '50' },
}

describe('validarCriacao', () => {
  it('uma poção com efeito da lista está pronta e não precisa de programação', () => {
    expect(validarCriacao(pocao)).toEqual({ ok: true, erros: [], precisaProgramacao: false })
  })
  it('falta nome, descrição, imagem e preço', () => {
    const r = validarCriacao({ tipo: 'item', nome: 'x', descricao: '', campos: {}, efeito: { id: 'nenhum' } })
    expect(r.ok).toBe(false)
    expect(r.erros.length).toBeGreaterThanOrEqual(4)
  })
  it('o parâmetro do efeito precisa estar no limite', () => {
    expect(validarCriacao({ ...pocao, efeito: { id: 'mana', porcento: '500' } }).ok).toBe(false)
  })
  it('imunidade (não existe no jogo), mob e som precisam de programação', () => {
    expect(validarCriacao({ ...pocao, efeito: { id: 'imunidade', segundos: '10' } }).precisaProgramacao).toBe(true)
    expect(validarCriacao({ ...pocao, tipo: 'mob', campos: { vida: 1, dano: 1, velocidade: 1, xp: 1, ouro: 1 }, efeito: { id: 'nenhum' } })).toMatchObject({ ok: true, precisaProgramacao: true })
    expect(validarCriacao({ tipo: 'som', nome: 'Rugido', descricao: 'O rugido do Ogro.', temSom: true, efeito: { id: 'nenhum' } })).toMatchObject({ ok: true, precisaProgramacao: true })
  })
})

describe('a criação aprovada vira item do catálogo', () => {
  it('os efeitos no formato do jogo', () => {
    expect(efeitoDoJogo({ id: 'vida', porcento: 40 })).toEqual({ tipo: 'vida', fracao: 0.4 })
    expect(efeitoDoJogo({ id: 'velocidade', porcento: 25, segundos: 20 })).toEqual({ tipo: 'velocidade', multiplicador: 1.25, ms: 20000 })
    expect(efeitoDoJogo({ id: 'recarga', porcento: 30, segundos: 20 })).toEqual({ tipo: 'recarga', multiplicador: 0.7, ms: 20000 })
    expect(efeitoDoJogo({ id: 'nenhum' })).toBeNull()
  })
  it('poção vira consumível; sem efeito vira material; mob não vira item', () => {
    const item = criacaoParaItem({ id: 7, ...pocao, imagem: 'imagens/x.png' })
    expect(item).toMatchObject({ id: 'criacao-7', tipo: 'consumivel', raridade: 'incomum', peso: 1, preco: 30, efeito: { tipo: 'mana', fracao: 0.5 }, imagem: 'imagens/x.png' })
    expect(criacaoParaItem({ id: 8, ...pocao, efeito: { id: 'nenhum' } }).tipo).toBe('material')
    expect(criacaoParaItem({ id: 9, tipo: 'mob', nome: 'Lobo de gelo', descricao: 'x' })).toBeNull()
  })
})
