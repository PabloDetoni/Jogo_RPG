import { describe, expect, it } from 'vitest'
import { atributosIniciaisDaClasse } from '../dados/classes.js'
import { arvoreDaClasse } from '../dados/arvores.js'
import { mudancasDaHabilidade, mudancasDoPonto, numerosDaFicha } from './antesEDepois.js'
import { numerosNoNivel } from './habilidadesDaArvore.js'

describe('o antes e depois da Árvore (Parte 56)', () => {
  it('+1 de Vitalidade aumenta a vida; +1 de Força, o dano do Guerreiro', () => {
    const atributos = atributosIniciaisDaClasse('guerreiro')
    const vida = mudancasDoPonto('guerreiro', atributos, 'vitalidade').find((m) => m.id === 'vida')
    expect(vida.depois).toBeGreaterThan(vida.antes)
    const dano = mudancasDoPonto('guerreiro', atributos, 'forca').find((m) => m.id === 'dano')
    expect(dano.depois).toBeGreaterThan(dano.antes)
  })

  it('o Sacerdote não mostra dano (ele não ataca), mas mostra a cura', () => {
    const ficha = numerosDaFicha('sacerdote', atributosIniciaisDaClasse('sacerdote'))
    expect(ficha.some((n) => n.id === 'dano')).toBe(false)
    expect(ficha.some((n) => n.id === 'cura')).toBe(true)
  })

  it('o próximo nível de uma habilidade: mais dano e a recarga menor', () => {
    const giro = arvoreDaClasse('guerreiro').find((h) => h.id === 'giro')
    const mudancas = mudancasDaHabilidade(numerosNoNivel(giro.numeros, 1), numerosNoNivel(giro.numeros, 2))
    expect(mudancas.find((m) => m.id === 'dano').depois).toBeGreaterThan(mudancas.find((m) => m.id === 'dano').antes)
    const recarga = mudancas.find((m) => m.id === 'recargaMs')
    expect(recarga.menorEhMelhor && recarga.depois < recarga.antes).toBe(true)
  })
})
