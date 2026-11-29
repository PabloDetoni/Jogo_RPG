import { describe, expect, it } from 'vitest'
import { ALCANCE_VISAO, combateDeTeste, mundo, visao } from '../dados/balanceamento.js'
import { controlesDeToque } from '../dados/interface.js'
import { flechaDaCarga } from './arco.js'
import { fichaDoMob } from './mobs.js'
import { alcanceNaVisao, fichaNaVisao, zoomDaVisao } from './visao.js'

describe('a visão de verdade (Parte 29): a tela é o limite', () => {
  it('o alcance é metade da largura do mundo visível, e o zoom mostra sempre essa largura', () => {
    expect(ALCANCE_VISAO).toBe(visao.larguraDoMundo / 2)
    expect(zoomDaVisao(1600)).toBeCloseTo(1600 / visao.larguraDoMundo)
    // a tela mostra exatamente a largura do mundo (o mesmo em qualquer aparelho: a tela do jogo tem sempre 1600)
    expect(1600 / zoomDaVisao()).toBeCloseTo(visao.larguraDoMundo)
  })

  it('os personagens ficam 10% menores que com o zoom 2,4 da Parte 24 (não mais)', () => {
    expect(zoomDaVisao() / 2.4).toBeGreaterThan(0.89)
    expect(zoomDaVisao() / 2.4).toBeLessThan(0.91)
  })

  it('nenhum ataque à distância do grupo passa do alcance da tela', () => {
    const { ataques, habilidades, arco } = combateDeTeste
    for (const alcance of [ataques.arqueiro.alcance, ataques.mago.alcance, habilidades.arqueiro.alcance, habilidades.mago.alcance, arco.alcanceMaximo]) {
      expect(alcance).toBeLessThanOrEqual(ALCANCE_VISAO)
    }
    for (const alcance of Object.values(controlesDeToque.alcanceDaMira)) expect(alcance).toBeLessThanOrEqual(ALCANCE_VISAO)
  })

  it('o Arqueiro: a carga cheia leva a flecha até a borda; as menores, proporcionalmente mais curtas', () => {
    expect(flechaDaCarga(1, 15).alcance).toBe(Math.round(ALCANCE_VISAO))
    const meia = flechaDaCarga(0.5, 15).alcance
    expect(meia).toBeLessThan(ALCANCE_VISAO)
    expect(flechaDaCarga(0, 15).alcance).toBeLessThan(meia)
  })

  it('nenhum monstro enxerga, persegue nem atira de fora da tela (todas as fichas, em todas as regiões)', () => {
    const campos = ['raioDeDeteccao', 'raioDeDesistencia', 'alcanceDoTiro', 'distanciaMaxima']
    for (const tipo of Object.keys(mundo.mobs)) {
      for (const dificuldade of Object.keys(mundo.forcaDaRegiao)) {
        const ficha = fichaDoMob(tipo, dificuldade)
        for (const campo of campos) if (ficha[campo] !== undefined) expect(ficha[campo], `${tipo}.${campo}`).toBeLessThanOrEqual(ALCANCE_VISAO)
      }
    }
    for (const ficha of [mundo.boss, mundo.ogro, combateDeTeste.mobVermelho, combateDeTeste.atirador]) {
      for (const campo of campos) if (ficha[campo] !== undefined) expect(ficha[campo]).toBeLessThanOrEqual(ALCANCE_VISAO)
    }
    for (const chefe of [mundo.boss, mundo.ogro]) {
      for (const ataque of ['pisao', 'investida', 'arremesso']) if (chefe[ataque]) expect(chefe[ataque].alcance).toBeLessThanOrEqual(ALCANCE_VISAO)
      if (chefe.espinhos) expect(chefe.espinhos.alcanceDoTiro).toBeLessThanOrEqual(ALCANCE_VISAO)
    }
    // o bando chamado (por msProvocado) vem até a borda da tela de quem chamou mais o raio do alerta: chega correndo,
    // mas só ataca dentro da tela
    expect(mundo.bando.raioProvocado).toBeLessThanOrEqual(ALCANCE_VISAO + mundo.bando.raioDoAlerta)
  })

  it('a trava no código: uma ficha que passa (o arqueiro na torre, um mob criado pela equipe) volta para a tela', () => {
    const torre = fichaNaVisao({ raioDeDeteccao: 442, raioDeDesistencia: 600, alcanceDoTiro: 806, distanciaMinima: 0, distanciaMaxima: 300 })
    expect(torre).toMatchObject({ raioDeDeteccao: ALCANCE_VISAO, raioDeDesistencia: ALCANCE_VISAO, alcanceDoTiro: ALCANCE_VISAO, distanciaMinima: 0 })
    const chefe = fichaNaVisao({ investida: { alcance: 900, comprimento: 440 }, espinhos: { alcanceDoTiro: 760 }, pisao: { alcance: 230 } })
    expect(chefe.investida).toEqual({ alcance: ALCANCE_VISAO, comprimento: 440 })
    expect(chefe.espinhos.alcanceDoTiro).toBe(ALCANCE_VISAO)
    expect(chefe.pisao.alcance).toBe(230)
    // a distância mínima do atirador fica abaixo da máxima; a desistência nunca abaixo da detecção
    const atirador = fichaNaVisao({ distanciaMinima: 500, distanciaMaxima: 900, raioDeDeteccao: 300, raioDeDesistencia: 200 })
    expect(atirador.distanciaMinima).toBeLessThan(atirador.distanciaMaxima)
    expect(atirador.raioDeDesistencia).toBe(300)
    expect(alcanceNaVisao(1800)).toBe(ALCANCE_VISAO)
    expect(alcanceNaVisao(100)).toBe(100)
  })
})
