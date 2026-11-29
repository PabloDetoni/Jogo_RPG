import { describe, expect, it } from 'vitest'
import { movimentoDoHeroi } from '../dados/herois.js'
import { anguloEmPassos, anguloNoEspelho, avancoDoGolpe, poseDoHeroi, quadroDoGolpe } from './heroi.js'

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

describe('as armas da Parte 24 (escala e armas)', () => {
  it('a mira da arma anda em 16 direções e o golpe em 4 quadros ("travadinho")', () => {
    expect(anguloEmPassos(0.1)).toBe(0)
    expect(anguloEmPassos(0.3)).toBeCloseTo(Math.PI / 8)
    expect([0, 0.2, 0.3, 0.6, 0.8, 0.99].map((f) => quadroDoGolpe(f))).toEqual([0, 0, 1 / 3, 2 / 3, 1, 1])
  })

  it('o escudo do Tanque gira em volta do corpo seguindo a mira, na frente da mão, e pode ir por cima da cabeça', () => {
    const direita = poseDoHeroi({ jeito: 'escudo', mira: 0 })
    expect(direita.arma.orbita).toBe(true)
    expect(direita.arma.dx).toBeGreaterThan(0)
    expect(direita.arma.naFrenteDaMao).toBe(true)
    expect(Math.abs(direita.maoNaArma.dx)).toBeLessThan(Math.abs(direita.arma.dx))
    const emCima = poseDoHeroi({ jeito: 'escudo', mira: -Math.PI / 2 })
    expect(emCima.arma.dy).toBeLessThan(0)
    expect(emCima.arma.atras).toBe(false)
    // Parte 30: sempre em pé (só inclina um pouco), nunca de lado nem de ponta-cabeça
    expect(poseDoHeroi({ jeito: 'escudo', mira: Math.PI / 2 }).arma.rotacao).toBeCloseTo(movimentoDoHeroi.inclinacaoDoEscudo)
    // no empurrão, ele vai mais para a frente
    expect(poseDoHeroi({ jeito: 'escudo', mira: 0, empurrao: 4 }).arma.dx).toBeGreaterThan(direita.arma.dx)
  })

  it('o arco gira 360° em volta do corpo apontando para a mira, sempre na frente do corpo (Parte 30)', () => {
    for (const mira of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const pose = poseDoHeroi({ jeito: 'mira', mira })
      expect(pose.arma.rotacao).toBeCloseTo(mira - Math.PI / 4)
      expect(Math.sign(Math.round(pose.arma.dx))).toBe(Math.sign(Math.round(Math.cos(mira) * 10)))
      expect(pose.arma.atras).toBe(false)
    }
  })

  it('a espada do Guerreiro desce no golpe (de cima para baixo), para os dois lados', () => {
    for (const angulo of [0, Math.PI]) {
      const ponta = (fracao) => {
        const r = poseDoHeroi({ golpe: { fracao, angulo }, jeito: 'balanco' }).arma.rotacao - Math.PI / 2
        return Math.sin(r) // a ponta da espada: < 0 em cima, > 0 embaixo
      }
      expect(ponta(0.05)).toBeLessThan(0)
      expect(ponta(0.95)).toBeGreaterThan(0)
    }
    // no meio do golpe, ela vai para a frente (parece que foi ela que acertou)
    expect(poseDoHeroi({ golpe: { fracao: 0.5, angulo: 0 }, jeito: 'balanco' }).arma.dx).toBeGreaterThan(0)
  })
})

describe('Parte 30: as armas espelham em vez de virar de ponta-cabeça', () => {
  // A direção para onde aponta o alto do desenho da arma, com o espelho (escala -1 em x) e a rotação
  const pontaDaArma = (arma) => {
    const r = arma.rotacao
    // o alto do desenho (0, -1), espelhado (x × espelho) e girado
    const x = 0 * arma.espelho
    const y = -1
    return { x: x * Math.cos(r) - y * Math.sin(r), y: x * Math.sin(r) + y * Math.cos(r) }
  }
  const casos = [
    { jeito: 'balanco' },
    { jeito: 'estocada' },
    { jeito: 'balanco', golpe: { fracao: 0.5, angulo: 0.4 } },
    { jeito: 'estocada', golpe: { fracao: 0.3, angulo: -0.6 } },
    { jeito: 'escudo', mira: 0.4 },
    { jeito: 'escudo', mira: -Math.PI / 2 },
    { jeito: 'mira', mira: -1.2 },
    { jeito: 'mira', mira: 0.5 },
  ]

  it('olhando para a esquerda, a pose da arma é o espelho exato da direita (dx e rotação trocam de sinal)', () => {
    for (const caso of casos) {
      const direita = poseDoHeroi({ ...caso, lado: 'direita' })
      const espelhado = { ...caso, mira: anguloNoEspelho(caso.mira ?? 0), golpe: caso.golpe && { ...caso.golpe, angulo: anguloNoEspelho(caso.golpe.angulo) } }
      const esquerda = poseDoHeroi({ ...espelhado, lado: 'esquerda' })
      expect(esquerda.arma.espelho).toBe(-1)
      expect(direita.arma.espelho).toBe(1)
      expect(esquerda.arma.dx).toBe(-direita.arma.dx + 0)
      expect(esquerda.arma.dy).toBe(direita.arma.dy)
      expect(esquerda.arma.rotacao).toBeCloseTo(-direita.arma.rotacao)
      if (direita.maoNaArma) expect(esquerda.maoNaArma.dx).toBe(-direita.maoNaArma.dx + 0)
    }
  })

  it('parada, a espada e o cajado apontam para o lado em que o herói olha, nunca de ponta-cabeça', () => {
    for (const jeito of ['balanco', 'estocada']) {
      const direita = pontaDaArma(poseDoHeroi({ jeito, lado: 'direita' }).arma)
      const esquerda = pontaDaArma(poseDoHeroi({ jeito, lado: 'esquerda' }).arma)
      expect(direita.x).toBeGreaterThan(0)
      expect(esquerda.x).toBeLessThan(0)
      expect(direita.y).toBeLessThan(0) // a ponta para cima
      expect(esquerda.y).toBeLessThan(0)
    }
  })

  it('o escudo fica sempre em pé nas 16 direções, dos dois lados (inclina no máximo 20°)', () => {
    for (let i = 0; i < 16; i++) {
      const mira = (i / 16) * Math.PI * 2 - Math.PI
      const lado = Math.cos(mira) < 0 ? 'esquerda' : 'direita'
      const { arma } = poseDoHeroi({ jeito: 'escudo', mira, lado })
      expect(Math.abs(arma.rotacao)).toBeLessThanOrEqual(movimentoDoHeroi.inclinacaoDoEscudo + 1e-9)
      expect(pontaDaArma(arma).y).toBeLessThan(-0.9) // a parte larga sempre em cima
      expect(arma.espelho).toBe(lado === 'esquerda' ? -1 : 1)
      // continua em volta do corpo, do lado da mira
      if (Math.abs(Math.cos(mira)) > 0.3) expect(Math.sign(arma.dx)).toBe(Math.sign(Math.cos(mira)))
    }
  })

  it('o arco aponta para a mira dos dois lados (o espelho do desenho)', () => {
    for (const mira of [Math.PI, (3 * Math.PI) / 4, -(3 * Math.PI) / 4]) {
      const { arma } = poseDoHeroi({ jeito: 'mira', mira, lado: 'esquerda' })
      // o desenho do arco aponta para baixo e para a direita (45°); espelhado, para baixo e para a esquerda (135°)
      const r = arma.rotacao
      const apontaPara = Math.atan2(Math.sin(r + (3 * Math.PI) / 4), Math.cos(r + (3 * Math.PI) / 4))
      expect(Math.cos(apontaPara - mira)).toBeCloseTo(1)
      expect(arma.atras).toBe(false)
    }
  })
})
