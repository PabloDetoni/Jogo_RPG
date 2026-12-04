import { describe, expect, it } from 'vitest'
import { atualizarRecorde, mensagemDoRecorde, partidaPendente } from './recorde.js'

describe('Parte 70: o recorde de cada jogador (a mesma regra do SQL 012)', () => {
  it('a primeira partida cria o recorde', () => {
    expect(atualizarRecorde(null, 120)).toEqual({ novoRecorde: true, anterior: null, recorde: 120 })
  })
  it('uma pontuação menor (ou igual) não muda o recorde', () => {
    expect(atualizarRecorde(500, 300)).toEqual({ novoRecorde: false, anterior: 500, recorde: 500 })
    expect(atualizarRecorde(500, 500).recorde).toBe(500)
  })
  it('uma pontuação maior vira o recorde', () => {
    expect(atualizarRecorde(500, 800)).toEqual({ novoRecorde: true, anterior: 500, recorde: 800 })
  })
  it('as mensagens do Resumo', () => {
    expect(mensagemDoRecorde({ novoRecorde: true, anterior: null, recorde: 120 })).toMatch(/Novo recorde! 120/)
    expect(mensagemDoRecorde({ novoRecorde: false, anterior: 500, recorde: 500 })).toBe('Seu recorde continua sendo 500 pontos.')
  })
  it('a pontuação pendente do convidado leva só os dados da partida', () => {
    const p = partidaPendente({ bioma: 'floresta', resultado: 'vitoria', pontuacaoFinal: 340, ouroRecebido: 50, monstros: 7, segundosAtivos: 90, segundosTotais: 100 })
    expect(p).toEqual({ bioma: 'floresta', resultado: 'vitoria', pontuacao: 340, ouro: 50, monstros: 7, tempo_ativo: 90, tempo_total: 100 })
    expect(partidaPendente(null)).toBe(null)
  })
})
