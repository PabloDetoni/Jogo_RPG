import { describe, expect, it } from 'vitest'
import { baseHumanoide, parteDaBase } from './baseHumanoide.js'

describe('a base humanoide do Pablo (adendo de 30/11)', () => {
  it('tem as linhas 10 a 31 da imagem de 32 × 32, só com os tons da base', () => {
    expect(baseHumanoide.primeiraLinha + baseHumanoide.linhas.length).toBe(32)
    for (const linha of baseHumanoide.linhas) {
      expect(linha).toHaveLength(32)
      for (const letra of linha) if (letra !== '.') expect(baseHumanoide.cores[letra]).toBeTruthy()
    }
  })

  it('todo pixel desenhado é de uma parte (cabeça, corpo, as duas mãos, os pés): as mãos e os pés ficam soltos', () => {
    const contagem = {}
    baseHumanoide.linhas.forEach((linha, i) =>
      [...linha].forEach((letra, x) => {
        if (letra === '.') return
        const parte = parteDaBase(x, baseHumanoide.primeiraLinha + i)
        expect(parte).not.toBe(null)
        contagem[parte] = (contagem[parte] ?? 0) + 1
      }),
    )
    expect(Object.keys(contagem).sort()).toEqual(['cabeca', 'corpo', 'maoDaFrente', 'maoDeTras', 'pes'])
    // a linha entre a cabeça e o corpo e a linha entre o corpo e os pés estão vazias
    expect(baseHumanoide.linhas[21 - baseHumanoide.primeiraLinha].trim('.')).toMatch(/^\.+$/)
    expect(baseHumanoide.linhas[27 - baseHumanoide.primeiraLinha]).toMatch(/^\.+$/)
  })
})
