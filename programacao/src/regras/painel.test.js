import { describe, expect, it } from 'vitest'
import { alertasDoPainel, fraseDaEconomia, fraseDaTendencia, fraseDasPartidasPorDia, fraseDeOndeCaem, fraseDeQuemDerruba, fraseDoFunil, fraseDosLideres, fraseDosResultados } from './painel.js'

describe('as frases do Painel (Parte 51)', () => {
  it('cada gráfico diz o que mostra numa frase', () => {
    expect(fraseDosLideres([{ nome: 'Arqueiro', valor: 6 }, { nome: 'Mago', valor: 4 }])).toBe('Arqueiro é o Líder mais escolhido: 60% das partidas.')
    expect(fraseDeOndeCaem([{ nome: 'Ninho das Aranhas', valor: 7 }, { nome: 'Fácil', valor: 3 }])).toBe('A maioria cai em Ninho das Aranhas: 70% das quedas.')
    expect(fraseDeOndeCaem([{ nome: 'Média', valor: 4 }, { nome: 'Fácil', valor: 3 }, { nome: 'Difícil', valor: 3 }])).toBe('Onde mais se cai: Média, com 40% das quedas.')
    expect(fraseDeQuemDerruba([{ nome: 'Lobo', valor: 3 }, { nome: 'Ogro', valor: 1 }])).toBe('A maioria das quedas é culpa do Lobo: 75%.')
    expect(fraseDosResultados([{ id: 'grandeVitoria', valor: 1 }, { id: 'vitoria', valor: 5 }, { id: 'retornoForcado', valor: 2 }, { id: 'derrota', valor: 2 }])).toBe('60% das partidas acabam em vitória e 20% em Derrota.')
    expect(fraseDasPartidasPorDia([{ rotulo: '01/12', partidas: 2 }, { rotulo: '02/12', partidas: 5 }])).toBe('Em média, 3,5 partidas por dia; o melhor dia foi 02/12 (5).')
    expect(fraseDaTendencia([10, 12], { nome: 'Duração média', unidade: ' min' })).toBe('Duração média: 12 min nesta semana, 20% a mais que na semana anterior.')
    expect(fraseDaEconomia([{ ganho: 100, gasto: 40 }])).toContain('juntando ouro (+60)')
    expect(fraseDoFunil([{ valor: 10 }, { valor: 8 }, { valor: 4 }, { valor: 3 }])).toBe('80% dos novos jogam a 1ª partida e 30% voltam noutro dia.')
  })

  it('sem dados, sem frase (nada de "NaN%")', () => {
    expect(fraseDosLideres([])).toBe(null)
    expect(fraseDoFunil([{ valor: 0 }])).toBe(null)
    expect(fraseDaEconomia([])).toBe(null)
  })
})

describe('os alertas do topo do Painel (Parte 51)', () => {
  const resultados = (derrota) => [{ id: 'vitoria', valor: 10 }, { id: 'derrota', valor: derrota }]
  it('criações para aprovar, punições vencendo, o mob e a região que derrubam demais, derrotas e os novos que não jogam', () => {
    const alertas = alertasDoPainel(
      { criacoesPendentes: 2, punicoesVencendo: 1 },
      { resultados: resultados(10), derrubados: [{ nome: 'Lobo', valor: 6 }, { nome: 'Ogro', valor: 2 }], quedas: [{ nome: 'Média', valor: 6 }, { nome: 'Fácil', valor: 2 }], funil: [{ valor: 10 }, { valor: 3 }] },
    )
    expect(alertas.map((a) => a.id)).toEqual(['criacoes', 'punicoes', 'mob', 'regiao', 'derrotas', 'novos'])
    expect(alertas[0]).toMatchObject({ texto: '2 criações esperam a aprovação da equipe.', aba: 'criacoes' })
  })

  it('tudo tranquilo, nenhum alerta; com poucas partidas, os de balanceamento não falam', () => {
    expect(alertasDoPainel({ criacoesPendentes: 0 }, { resultados: resultados(1), derrubados: [{ nome: 'Lobo', valor: 2 }, { nome: 'Ogro', valor: 2 }, { nome: 'Orc', valor: 2 }], funil: [{ valor: 10 }, { valor: 9 }] })).toEqual([])
    expect(alertasDoPainel({}, { resultados: [{ id: 'derrota', valor: 3 }], derrubados: [{ nome: 'Lobo', valor: 3 }] })).toEqual([])
  })
})
