import { describe, expect, it } from 'vitest'
import { arrastarVista, centralizar, limitesDoZoom, prenderVista, zoomNoPonto } from './zoomDoMapa.js'

const tamanho = { largura: 400, altura: 300 }

describe('zoom do mapa grande', () => {
  it('com zoom 1 o mapa fica parado na janela', () => {
    expect(prenderVista({ escala: 1, x: 50, y: -20 }, tamanho)).toEqual({ escala: 1, x: 0, y: 0 })
    expect(arrastarVista({ escala: 1, x: 0, y: 0 }, 100, 100, tamanho)).toEqual({ escala: 1, x: 0, y: 0 })
  })
  it('a escala fica entre o mínimo e o máximo', () => {
    expect(prenderVista({ escala: 0.2, x: 0, y: 0 }, tamanho).escala).toBe(limitesDoZoom.minimo)
    expect(prenderVista({ escala: 50, x: 0, y: 0 }, tamanho).escala).toBe(limitesDoZoom.maximo)
  })
  it('o ponto embaixo do mouse continua embaixo dele', () => {
    const vista = zoomNoPonto({ escala: 1, x: 0, y: 0 }, 2, { x: 100, y: 75 }, tamanho)
    expect(vista.escala).toBe(2)
    // o ponto 100,75 da janela era o ponto 100,75 do mapa; depois do zoom, 100,75 do mapa = 100*2 + x
    expect(100 * vista.escala + vista.x).toBeCloseTo(100)
    expect(75 * vista.escala + vista.y).toBeCloseTo(75)
  })
  it('arrastar com zoom anda, sem sair da janela', () => {
    const v = { escala: 2, x: -200, y: -150 }
    expect(arrastarVista(v, 50, 0, tamanho)).toEqual({ escala: 2, x: -150, y: -150 })
    expect(arrastarVista(v, 1000, 1000, tamanho)).toEqual({ escala: 2, x: 0, y: 0 })
    expect(arrastarVista(v, -1000, -1000, tamanho)).toEqual({ escala: 2, x: -400, y: -300 })
  })
  it('centraliza num ponto (o "você está aqui")', () => {
    const v = centralizar({ escala: 2, x: 0, y: 0 }, { x: 0.5, y: 0.5 }, tamanho)
    expect(v).toEqual({ escala: 2, x: -200, y: -150 })
  })
})
