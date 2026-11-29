import { describe, expect, it } from 'vitest'
import { corDaNoite, faiscaNoQuadro, fogoNoQuadro, ruido } from './cenaDaFogueira.js'

describe('a fogueira da Tela inicial (Parte 20)', () => {
  it('o mesmo quadro dá sempre o mesmo fogo (nada de sorteio solto)', () => {
    expect(fogoNoQuadro(7)).toEqual(fogoNoQuadro(7))
    expect(ruido(3, 4)).toBe(ruido(3, 4))
    expect(ruido(3, 4)).toBeGreaterThanOrEqual(0)
    expect(ruido(3, 4)).toBeLessThan(1)
  })

  it('o fogo muda de um quadro para o outro e é mais alto no meio', () => {
    expect(fogoNoQuadro(1)).not.toEqual(fogoNoQuadro(2))
    const alturaDa = (pixels, coluna) => pixels.filter(([x]) => x === coluna).length
    const fogo = fogoNoQuadro(5)
    expect(alturaDa(fogo, 0)).toBeGreaterThan(alturaDa(fogo, 4))
  })

  it('de dia (força menor) o fogo é mais baixo', () => {
    expect(fogoNoQuadro(3, 0.45).length).toBeLessThan(fogoNoQuadro(3, 1).length)
  })

  it('cada faísca sobe e some, e volta a nascer depois', () => {
    const subindo = [0, 1, 2, 3].map((q) => faiscaNoQuadro(q, 0))
    expect(subindo.every(Boolean)).toBe(true)
    expect(subindo[3].y).toBeLessThan(subindo[0].y)
    const apagadas = Array.from({ length: 20 }, (_, q) => faiscaNoQuadro(q, 0)).filter((f) => f === null)
    expect(apagadas.length).toBeGreaterThan(0)
  })

  it('a noite fica mais clara perto do fogo forte', () => {
    const alfa = (cor) => Number(cor.match(/([\d.]+)\)$/)[1])
    expect(alfa(corDaNoite(1))).toBeLessThan(alfa(corDaNoite(0)))
  })
})
