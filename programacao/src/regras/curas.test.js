import { describe, expect, it } from 'vitest'
import { combateDeTeste } from '../dados/balanceamento.js'
import { arvoresPorClasse } from '../dados/arvores.js'
import { curaPorSegundoDoSacerdote, curasDosMobs, danoDaCuraNoMortoVivo, danoNoMortoVivo, mortosVivos, nivelDaRegiao } from './curas.js'

describe('ninguém cura melhor que o Sacerdote (Parte 55)', () => {
  it('todo ser que se cura cura, por segundo, menos da metade do Sacerdote do nível da região', () => {
    const curas = curasDosMobs()
    expect(curas.length).toBeGreaterThan(0)
    for (const { tipo, regiao, porSegundo } of curas) {
      const doSacerdote = curaPorSegundoDoSacerdote(nivelDaRegiao[regiao])
      expect(porSegundo, `${tipo} na região ${regiao}: ${porSegundo.toFixed(1)}/s; o Sacerdote, ${doSacerdote.toFixed(1)}/s`).toBeLessThan(doSacerdote * 0.5)
    }
  })

  it('nenhuma habilidade de outra classe cura', () => {
    for (const [classe, arvore] of Object.entries(arvoresPorClasse)) {
      if (classe === 'sacerdote') continue
      for (const [id, habilidade] of Object.entries(arvore)) expect(habilidade.efeito === 'curar' || habilidade.efeito === 'cura', `${classe}.${id}`).toBe(false)
    }
  })

  it('o Sacerdote não ataca (a aura não machuca) e cura mais devagar que antes (10/s no começo)', () => {
    expect(combateDeTeste.ataques.sacerdote.danoPorPulso).toBe(0)
    expect(curaPorSegundoDoSacerdote(1)).toBeLessThan(10 * 0.8)
    expect(curaPorSegundoDoSacerdote(1)).toBeGreaterThan(10 * 0.7)
  })

  it('só o Sacerdote dá bênçãos ao grupo', () => {
    for (const [classe, arvore] of Object.entries(arvoresPorClasse)) {
      for (const [id, habilidade] of Object.entries(arvore)) {
        const aoGrupo = habilidade.numeros?.alvo === 'grupo' || habilidade.efeito === 'apressar'
        if (aoGrupo) expect(classe, `${classe}.${id}`).toBe('sacerdote')
      }
    }
  })

  it('os mortos-vivos: a regra está pronta, mas desligada (hoje não há morto-vivo)', () => {
    expect(mortosVivos.ligado).toBe(false)
    expect(danoDaCuraNoMortoVivo(10, { mortoVivo: true })).toBe(0)
    expect(danoNoMortoVivo(10, 'fisico', { mortoVivo: true })).toBe(10)
    const ligada = { ligado: true, danoDaCuraPorPonto: 1 }
    expect(danoDaCuraNoMortoVivo(10, { mortoVivo: true }, ligada)).toBe(10)
    expect(danoDaCuraNoMortoVivo(10, { mortoVivo: false }, ligada)).toBe(0)
    expect(danoNoMortoVivo(10, 'fisico', { mortoVivo: true }, ligada)).toBe(0)
    expect(danoNoMortoVivo(10, 'magico', { mortoVivo: true }, ligada)).toBe(10)
  })
})
