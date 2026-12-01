import { describe, expect, it } from 'vitest'
import { montarGrupoDaPartida } from './grupoDaPartida.js'
import { novoPersonagem, progressoInicial } from '../estado/progresso.js'
import { cartoesDoTipoDePartida, comContratadosNoTipo } from './tipoDePartida.js'

const progresso = (contratos = []) => ({ ...progressoInicial(), personagens: [novoPersonagem('mago')], lider: 'mago', contratosTemporarios: contratos })
const cartao = (cartoes, id) => cartoes.find((c) => c.id === id)

describe('o tipo de partida (Parte 44)', () => {
  it('três cartões: a normal sempre pode; a com NPCs só com alguém contratado; a online só com conta logada', () => {
    const convidado = cartoesDoTipoDePartida({ tipoJogador: 'convidado', progresso: progresso() })
    expect(cartoes(convidado)).toEqual(['normal', 'comNpcs', 'online'])
    expect(cartao(convidado, 'normal').ok).toBe(true)
    expect(cartao(convidado, 'comNpcs')).toMatchObject({ ok: false, motivo: 'Contrate um NPC na Guilda primeiro' })
    expect(cartao(convidado, 'online')).toMatchObject({ ok: false, motivo: 'Crie uma conta para jogar online' })
    const conta = cartoesDoTipoDePartida({ tipoJogador: 'conta', conta: { id: 'u1' }, progresso: progresso([{ classe: 'tanque', partidasRestantes: 1 }]) })
    expect(cartao(conta, 'comNpcs')).toMatchObject({ ok: true, contratados: ['tanque'] })
    expect(cartao(conta, 'online').ok).toBe(true)
    expect(cartao(cartoesDoTipoDePartida({ tipoJogador: 'conta', conta: { id: 'u1' }, progresso: progresso() }, { online: false }), 'online')).toMatchObject({ ok: false, motivo: 'Em breve' })
  })
  it('a partida normal deixa os contratados no Reino; a com NPCs (e a de antes, sem tipo) leva', () => {
    const p = progresso([{ classe: 'tanque', partidasRestantes: 1, nivel: 1 }])
    expect(montarGrupoDaPartida(p, 'mago', { comContratados: comContratadosNoTipo('normal') }).map((m) => m.classe)).toEqual(['mago'])
    expect(montarGrupoDaPartida(p, 'mago', { comContratados: comContratadosNoTipo('comNpcs') }).map((m) => m.classe).sort()).toEqual(['mago', 'tanque'])
    expect(comContratadosNoTipo(undefined)).toBe(true)
  })
})

function cartoes(lista) {
  return lista.map((c) => c.id)
}
