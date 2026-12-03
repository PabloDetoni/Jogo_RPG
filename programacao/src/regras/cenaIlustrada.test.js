import { describe, expect, it } from 'vitest'
import { cenaDaPreparacao, cenaDoMapa, cenaDoReino, cenaDoSalao, cenasDosLugares, tamanhoDasTelas } from '../dados/cenasIlustradas.js'
import { caixaDoPoligono, centroDoPoligono, pontoNoPoligono, recorteDoPoligono } from './cenaIlustrada.js'

const todos = () => [
  ...Object.entries(cenaDoReino.areas).map(([id, p]) => [`reino.${id}`, p]),
  ...Object.entries(cenaDoMapa.biomas).map(([id, p]) => [`mapa.${id}`, p]),
  ...Object.entries(cenaDoMapa.planalto).map(([id, p]) => [`mapa.${id}`, p]),
  ...Object.entries(cenasDosLugares).flatMap(([lugar, c]) => Object.entries(c.areas).map(([id, p]) => [`${lugar}.${id}`, p])),
  ...Object.entries(cenaDoSalao.pedestais).map(([id, p]) => [`salao.${id}`, p]),
  ['preparacao.carroca', cenaDaPreparacao.carroca],
]

describe('telas ilustradas (Partes 60 a 63)', () => {
  it('a caixa e o recorte de um polígono', () => {
    const quadrado = [
      [10, 10],
      [30, 10],
      [30, 50],
      [10, 50],
    ]
    expect(caixaDoPoligono(quadrado)).toEqual({ x: 10, y: 10, largura: 20, altura: 40 })
    expect(recorteDoPoligono(quadrado)).toBe('polygon(0.00% 0.00%, 100.00% 0.00%, 100.00% 100.00%, 0.00% 100.00%)')
    expect(pontoNoPoligono([20, 20], quadrado)).toBe(true)
    expect(pontoNoPoligono([40, 20], quadrado)).toBe(false)
  })

  it('todo polígono tem 3 pontos ou mais, fica dentro da imagem e o centro cai dentro dele (onde o roteiro clica)', () => {
    for (const [nome, pontos] of todos()) {
      expect(pontos.length, nome).toBeGreaterThanOrEqual(3)
      for (const [x, y] of pontos) {
        expect(x >= 0 && x <= tamanhoDasTelas.largura && y >= 0 && y <= tamanhoDasTelas.altura, `${nome}: ${x},${y}`).toBe(true)
      }
      expect(pontoNoPoligono(centroDoPoligono(pontos), pontos), nome).toBe(true)
    }
  })

  it('no Reino, as áreas não se cobrem (o centro de cada uma só cai nela)', () => {
    const areas = Object.entries(cenaDoReino.areas)
    for (const [id, pontos] of areas) {
      const centro = centroDoPoligono(pontos)
      expect(areas.filter(([outro, p]) => outro !== id && pontoNoPoligono(centro, p)).map(([outro]) => outro), id).toEqual([])
    }
  })
})
