import { describe, expect, it } from 'vitest'
import {
  aplicarCorrecao,
  diasDaSuspensao,
  ehDaEquipe,
  ferramentasDeDevLigadas,
  mensagemDaPunicao,
  nomeComTitulo,
  podeFazer,
  resumoDaCorrecao,
  validarTitulo,
} from './administracao.js'

describe('quem é da equipe e o que pode', () => {
  it('só dono e ADM são da equipe', () => {
    expect(ehDaEquipe('dono')).toBe(true)
    expect(ehDaEquipe('adm')).toBe(true)
    expect(ehDaEquipe(null)).toBe(false)
    expect(ehDaEquipe('jogador')).toBe(false)
  })
  it('só o dono dá e tira ADM e muda títulos', () => {
    for (const acao of ['darAdm', 'tirarAdm', 'mudarTitulo']) {
      expect(podeFazer('dono', acao).ok, acao).toBe(true)
      expect(podeFazer('adm', acao).ok, acao).toBe(false)
    }
  })
  it('ninguém mexe no dono; só o dono pune ou corrige um ADM', () => {
    expect(podeFazer('dono', 'punir', 'dono').ok).toBe(false)
    expect(podeFazer('adm', 'corrigir', 'dono').ok).toBe(false)
    expect(podeFazer('adm', 'punir', 'adm').ok).toBe(false)
    expect(podeFazer('dono', 'punir', 'adm').ok).toBe(true)
    expect(podeFazer('adm', 'punir', null).ok).toBe(true)
    expect(podeFazer(null, 'ver').ok).toBe(false)
  })
})

describe('título', () => {
  it('aceita acentos e limpa os espaços', () => {
    expect(validarTitulo('  Linguiçaiolo ')).toEqual({ ok: true, titulo: 'Linguiçaiolo', motivo: null })
    expect(validarTitulo('Little   B').titulo).toBe('Little B')
  })
  it('recusa vazio, longo demais e sinais estranhos', () => {
    expect(validarTitulo('').ok).toBe(false)
    expect(validarTitulo('x'.repeat(25)).ok).toBe(false)
    expect(validarTitulo('<script>').ok).toBe(false)
  })
  it('o nome com a marca de ADM', () => {
    expect(nomeComTitulo({ apelido: 'Pitufo', titulo: 'Pitufo', adm: true }).marca).toBe('ADM · Pitufo')
    expect(nomeComTitulo({ apelido: 'Zé', adm: false }).marca).toBeNull()
  })
})

describe('punição', () => {
  it('os prazos da suspensão', () => {
    expect(diasDaSuspensao('7')).toBe(7)
    expect(diasDaSuspensao('outro', '12')).toBe(12)
    expect(diasDaSuspensao('outro', '0')).toBeNull()
    expect(diasDaSuspensao('outro', 'abc')).toBeNull()
  })
  it('a mensagem para quem tenta entrar', () => {
    expect(mensagemDaPunicao(null)).toBeNull()
    expect(mensagemDaPunicao({ tipo: 'banimento', motivo: 'trapaça' })).toContain('banida. Motivo: trapaça')
    const texto = mensagemDaPunicao({ tipo: 'suspensao', motivo: 'ofensa', ate: '2026-12-05T17:00:00Z' }, () => '05/12/2026, 14:00')
    expect(texto).toBe('Esta conta está suspensa até 05/12/2026, 14:00. Motivo: ofensa')
  })
})

describe('corrigir o save', () => {
  const antes = {
    ouro: 100,
    personagens: [
      { classe: 'mago', nivel: 3, xp: 40 },
      { classe: 'tanque', nivel: 1, xp: 0 },
    ],
    mochila: [
      { id: 'pocaoDeVida', quantidade: 2 },
      { id: 'trigo', quantidade: 5 },
    ],
  }
  it('muda o ouro, o nível e os itens, sem mexer no original', () => {
    const depois = aplicarCorrecao(antes, { ouro: 500, niveis: { mago: 10 }, itens: { pocaoDeVida: 0, cristal: 3 } })
    expect(depois.ouro).toBe(500)
    expect(depois.personagens[0]).toEqual({ classe: 'mago', nivel: 10, xp: 0 })
    expect(depois.personagens[1].nivel).toBe(1)
    expect(depois.mochila).toEqual([
      { id: 'trigo', quantidade: 5 },
      { id: 'cristal', quantidade: 3 },
    ])
    expect(antes.ouro).toBe(100)
    expect(antes.mochila).toHaveLength(2)
  })
  it('nível entre 1 e 100 e ouro nunca negativo', () => {
    const depois = aplicarCorrecao(antes, { ouro: -5, niveis: { mago: 500 } })
    expect(depois.ouro).toBe(0)
    expect(depois.personagens[0].nivel).toBe(100)
  })
  it('o antes → depois só com o que mudou', () => {
    const depois = aplicarCorrecao(antes, { ouro: 500, itens: { trigo: 7 } })
    expect(resumoDaCorrecao(antes, depois)).toEqual({ antes: { ouro: 100, trigo: 5 }, depois: { ouro: 500, trigo: 7 }, mudou: true })
    expect(resumoDaCorrecao(antes, aplicarCorrecao(antes, {})).mudou).toBe(false)
  })
})

describe('modo dev', () => {
  it('as ferramentas de dev: no npm run dev ou com a equipe no modo dev', () => {
    expect(ferramentasDeDevLigadas({ dev: true, modoDev: false })).toBe(true)
    expect(ferramentasDeDevLigadas({ dev: false, modoDev: true })).toBe(true)
    expect(ferramentasDeDevLigadas({ dev: false, modoDev: false })).toBe(false)
  })
})
