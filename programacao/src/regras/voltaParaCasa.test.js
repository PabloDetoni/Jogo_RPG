import { describe, expect, it } from 'vitest'
import { alcanceDoMob, conferirPerseguicao, limiteDePerseguicao } from './voltaParaCasa.js'

const regra = { msSemAlcancar: 4000, fatorDoLimite: 1.6, limiteMinimo: 600 }
const inicio = { foraDoAlcanceDesde: null, ultimoAlcance: null, ultimoGolpeRecebido: null, inicioDaPerseguicao: 0 }

describe('os monstros voltam para casa (Parte 58)', () => {
  it('o alcance vem da ficha e o limite é maior que o território', () => {
    expect(alcanceDoMob({ tamanho: 40, alcanceDoBote: 90 })).toBe(110)
    expect(limiteDePerseguicao({ raioDoTerritorio: 900 }, regra)).toBe(1440)
    expect(limiteDePerseguicao({}, regra)).toBe(600)
  })

  it('quem persegue passa do limite: volta na hora', () => {
    expect(conferirPerseguicao(inicio, { agora: 100, alvo: { distancia: 200, naArea: true, distanciaDeCasa: 2000 }, alcance: 100, limite: 1440 }, regra)).toMatchObject({ voltar: true, motivo: 'longe' })
  })

  it('o jogador fica logo fora da área batendo: em 4 s o mob volta para casa (antes, apanhava para sempre)', () => {
    let estado = { ...inicio }
    let voltou = null
    for (let agora = 0; agora <= 6000; agora += 250) {
      estado = { ...estado, ultimoGolpeRecebido: agora }
      const r = conferirPerseguicao(estado, { agora, alvo: { distancia: 60, naArea: false, distanciaDeCasa: 500 }, alcance: 100, limite: 1440 }, regra)
      estado = r.estado
      if (r.voltar) {
        voltou = agora
        break
      }
    }
    expect(voltou).toBe(4000)
  })

  it('um arqueiro atirando de onde o mob não chega (dentro da área, longe): volta em 4 s', () => {
    let estado = { ...inicio }
    let voltou = null
    for (let agora = 0; agora <= 6000; agora += 250) {
      estado = { ...estado, ultimoGolpeRecebido: agora }
      const r = conferirPerseguicao(estado, { agora, alvo: { distancia: 300, naArea: true, distanciaDeCasa: 400 }, alcance: 100, limite: 1440 }, regra)
      estado = r.estado
      if (r.voltar) {
        voltou = agora
        break
      }
    }
    expect(voltou).toBe(4000)
  })

  it('uma luta normal (o mob chega perto de quem bate) não faz ele voltar', () => {
    let estado = { ...inicio }
    for (let agora = 0; agora <= 20000; agora += 250) {
      estado = { ...estado, ultimoGolpeRecebido: agora }
      const r = conferirPerseguicao(estado, { agora, alvo: { distancia: 80, naArea: true, distanciaDeCasa: 300 }, alcance: 100, limite: 1440 }, regra)
      estado = r.estado
      expect(r.voltar).toBe(false)
    }
  })

  it('ficar fora do alcance batendo num mob não tira a vida dele até o fim (ele volta, sem levar dano, e se recupera)', () => {
    const vidaMaxima = 120
    let vida = vidaMaxima
    let estado = { ...inicio }
    let voltandoAte = -1
    for (let agora = 0; agora <= 120000; agora += 250) {
      const voltando = agora < voltandoAte
      if (!voltando) {
        if (voltandoAte >= 0 && agora >= voltandoAte) {
          vida = vidaMaxima // chegou em casa: recupera e esquece
          voltandoAte = -1
          estado = { ...inicio, inicioDaPerseguicao: agora }
        }
        vida -= 2.5 // 10 de dano por segundo de quem bate de fora da área
        estado = { ...estado, ultimoGolpeRecebido: agora }
        const r = conferirPerseguicao(estado, { agora, alvo: { distancia: 60, naArea: false, distanciaDeCasa: 500 }, alcance: 100, limite: 1440 }, regra)
        estado = r.estado
        if (r.voltar) voltandoAte = agora + 2000 // 2 s andando de volta, sem levar dano
      }
      expect(vida).toBeGreaterThan(0)
    }
  })
})

