import { describe, expect, it } from 'vitest'
import { animacoesLigadas } from './cenario.js'

describe('animações do cenário: respeitando o "reduzir movimento"', () => {
  it('ligadas só com a opção ligada e sem o "reduzir movimento" do sistema', () => {
    expect(animacoesLigadas(true, false)).toBe(true)
    expect(animacoesLigadas(undefined, false)).toBe(true)
    expect(animacoesLigadas(false, false)).toBe(false)
    expect(animacoesLigadas(true, true)).toBe(false)
  })
})
