import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { contornos, desenhos, montarFonte, unicodeRange } from './gerarFonteDosNumeros.mjs'
import { iconesDePixel } from '../src/dados/iconesDePixel.js'

describe('fonte dos números (Parte 52)', () => {
  it('cada desenho tem as linhas todas do mesmo tamanho (3, 5 ou 7 colunas) e só # e .', () => {
    for (const [c, entrada] of Object.entries(desenhos)) {
      const d = Array.isArray(entrada) ? entrada : entrada.linhas
      expect([3, 5, 7].includes(d[0].length), c).toBe(true)
      expect(new Set(d.map((l) => l.length)).size, c).toBe(1)
      expect(d.join('').replace(/[#.]/g, ''), c).toBe('')
    }
  })

  it('o C fica aberto do lado direito (não vira O) e o 2 e o 5 têm o canto reto', () => {
    expect(desenhos.C.slice(1, 6).every((l) => l.endsWith('.'))).toBe(true)
    expect(desenhos[5][0]).toBe('#####')
    expect(desenhos[2][6]).toBe('#####')
    // o B tem o lado esquerdo reto (não vira G nem 8) e o S e o Z não viram 5 e 2
    expect(desenhos.B.every((l) => l.startsWith('#'))).toBe(true)
    expect(desenhos.S[0]).not.toBe(desenhos[5][0])
    expect(desenhos.Z[0]).not.toBe(desenhos[2][0])
  })

  it('o unicode-range do CSS é exatamente o dos caracteres da fonte', () => {
    const css = readFileSync(new URL('../src/estilo/identidade.css', import.meta.url), 'utf8')
    expect(css.split(`unicode-range: ${unicodeRange};`).length - 1).toBe(2)
    const codigos = new Set(Object.keys(desenhos).map((c) => c.codePointAt(0)))
    const doRange = new Set(
      unicodeRange.split(', ').flatMap((faixa) => {
        const [a, b = a] = faixa.replace('U+', '').split('-').map((h) => Number.parseInt(h, 16))
        return Array.from({ length: b - a + 1 }, (_, n) => a + n)
      }),
    )
    expect([...doRange].sort()).toEqual([...codigos].sort())
  })

  it('os contornos são laços fechados com só cantos (nenhum ponto no meio de uma reta)', () => {
    for (const c of Object.keys(desenhos)) {
      for (const engrossa of [0, 0.22]) {
        const { laços } = contornos(desenhos[c], engrossa)
        expect(laços.length, c).toBeGreaterThan(0)
        for (const l of laços) {
          expect(l.length % 2, c).toBe(0)
          l.forEach((p, n) => {
            const q = l[(n + 1) % l.length]
            expect(p[0] === q[0] || p[1] === q[1], `${c}: só linhas retas`).toBe(true)
          })
        }
      }
    }
  })

  it('os arquivos gerados são os que estão no jogo (rode npm run gerar:fonte depois de mudar um desenho)', () => {
    const normal = montarFonte({ peso: 400, avanco: 594, avancoDoEstreito: 406, avancoDoLargo: 766, x0: 60, largura: 464, y0: -11, altura: 642, engrossa: 0 })
    expect([...normal.slice(0, 4)]).toEqual([0, 1, 0, 0])
    expect(Buffer.from(normal).equals(readFileSync(new URL('../src/assets/fontes/numeros-do-jogo.ttf', import.meta.url)))).toBe(true)
  })
})

describe('ícones em pixel (Parte 52)', () => {
  it('todos têm 9 × 9 e só usam #, o e .', () => {
    for (const [nome, d] of Object.entries(iconesDePixel)) {
      expect(d.length, nome).toBe(9)
      for (const linha of d) {
        expect(linha.length, nome).toBe(9)
        expect(linha.replace(/[#o.]/g, ''), nome).toBe('')
      }
    }
  })
})
