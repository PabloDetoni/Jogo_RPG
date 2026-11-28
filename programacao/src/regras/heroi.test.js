import { describe, expect, it } from 'vitest'
import { avancoDoGolpe, poseDoHeroi } from './heroi.js'

describe('heróis do Pablo: a pose em código (Parte 18)', () => {
  it('parado, os pés ficam no chão; o corpo só sobe 1 px de vez em quando', () => {
    const fases = Array.from({ length: 60 }, (_, i) => (i / 60) * Math.PI * 2)
    for (const fase of fases) {
      const pose = poseDoHeroi({ fase })
      expect(pose.peEsquerdo).toBe(0)
      expect(pose.peDireito).toBe(0)
      expect([0, -1]).toContain(pose.corpo)
    }
    expect(fases.some((fase) => poseDoHeroi({ fase }).corpo === -1)).toBe(true)
  })

  it('andando, os pés sobem um de cada vez e as mãos balançam em sentidos opostos', () => {
    const subindo = poseDoHeroi({ fase: Math.PI / 2, andando: true })
    const descendo = poseDoHeroi({ fase: (3 * Math.PI) / 2, andando: true })
    expect(subindo.peEsquerdo).toBe(-1)
    expect(subindo.peDireito).toBe(0)
    expect(descendo.peEsquerdo).toBe(0)
    expect(descendo.peDireito).toBe(-1)
    expect(subindo.maoEsquerda).toBe(-descendo.maoEsquerda)
    expect(subindo.maoEsquerda).toBe(-subindo.maoDireita)
  })

  it('tudo anda em pixels inteiros (como um desenho quadro a quadro)', () => {
    for (let i = 0; i < 40; i++) {
      const pose = poseDoHeroi({ fase: i * 0.37, andando: i % 2 === 0, golpe: { fracao: (i % 10) / 10, angulo: i }, jeito: 'estocada' })
      for (const valor of [pose.corpo, pose.maoEsquerda, pose.maoDireita, pose.peEsquerdo, pose.peDireito, pose.arma.dx, pose.arma.dy]) {
        expect(Number.isInteger(valor)).toBe(true)
      }
    }
  })

  it('a espada varre de um lado da mira ao outro durante o golpe', () => {
    const angulo = 0
    const comeco = poseDoHeroi({ golpe: { fracao: 0.05, angulo }, jeito: 'balanco' }).arma.rotacao
    const fim = poseDoHeroi({ golpe: { fracao: 0.95, angulo }, jeito: 'balanco' }).arma.rotacao
    expect(comeco).toBeLessThan(Math.PI / 2)
    expect(fim).toBeGreaterThan(Math.PI / 2)
  })

  it('o cajado vai para a frente, na direção da mira, e volta', () => {
    const paraBaixo = poseDoHeroi({ golpe: { fracao: 0.3, angulo: Math.PI / 2 }, jeito: 'estocada' })
    expect(paraBaixo.arma.dy).toBeGreaterThan(0)
    expect(paraBaixo.arma.dx).toBe(0)
    expect(poseDoHeroi({ golpe: { fracao: 1, angulo: 0 }, jeito: 'estocada' }).arma.dx).toBe(0)
    expect(avancoDoGolpe(0.3)).toBe(1)
    expect(avancoDoGolpe(1)).toBe(0)
  })

  it('o arco aponta sempre para a mira', () => {
    expect(poseDoHeroi({ jeito: 'mira', mira: Math.PI / 4 }).arma.rotacao).toBeCloseTo(0)
    expect(poseDoHeroi({ jeito: 'mira', mira: Math.PI }).arma.rotacao).toBeCloseTo((3 * Math.PI) / 4)
  })

  it('parada, a arma fica inclinada para fora (para o lado que olha)', () => {
    expect(poseDoHeroi({ lado: 'direita' }).arma.rotacao).toBeGreaterThan(0)
    expect(poseDoHeroi({ lado: 'esquerda' }).arma.rotacao).toBeLessThan(0)
  })
})
