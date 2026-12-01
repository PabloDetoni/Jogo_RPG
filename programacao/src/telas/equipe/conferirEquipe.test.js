import { describe, expect, it } from 'vitest'
import { conferirEquipe } from './conferirEquipe.js'

// Um banco de mentira: a sessão, o eh_adm e o meu_papel que o teste quiser
function cliente({ sessao = null, ehAdm = false, papel = null, precisa2fa = false, apelido = 'Pitufo' } = {}) {
  return {
    auth: { getSession: async () => ({ data: { session: sessao } }) },
    rpc: async (nome) => (nome === 'eh_adm' ? { data: ehAdm } : { data: { papel, titulo: papel ? 'Dono' : null, precisa2fa } }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { apelido } }) }) }) }),
  }
}
const sessao = { user: { id: 'u1' } }
const semDev = { dev: false, marca: null }

describe('a guarda das páginas da equipe (/dev, Parte 43)', () => {
  it('sem conta logada (convidado ou ninguém): página não permitida', async () => {
    expect((await conferirEquipe({}, { ...semDev, cliente: cliente() })).situacao).toBe('negado')
    expect((await conferirEquipe({ tipoJogador: 'convidado' }, { ...semDev, cliente: null })).situacao).toBe('negado')
  })
  it('conta comum (o banco diz que não é da equipe): página não permitida, mesmo com o estado do jogo dizendo que é', async () => {
    const estadoForjado = { modoDev: { progressoReal: {} }, conta: { id: 'u1', papel: 'dono' } }
    expect((await conferirEquipe(estadoForjado, { ...semDev, cliente: cliente({ sessao, ehAdm: false }) })).situacao).toBe('negado')
  })
  it('da equipe, jogando normalmente nesta aba: entre como dev', async () => {
    const r = await conferirEquipe({ conta: { id: 'u1' }, modoDev: null }, { ...semDev, cliente: cliente({ sessao, ehAdm: true, papel: 'adm' }) })
    expect(r.situacao).toBe('entreComoDev')
  })
  it('da equipe com o 2º fator pendente: entre como dev (o código de 6 dígitos)', async () => {
    const r = await conferirEquipe({ conta: { id: 'u1' }, modoDev: {} }, { ...semDev, cliente: cliente({ sessao, ehAdm: false, papel: 'adm', precisa2fa: true }) })
    expect(r.situacao).toBe('entreComoDev')
  })
  it('da equipe no modo dev (pelo estado do jogo ou, depois do F5, pela marca da aba): pode, com o papel e o apelido do banco', async () => {
    const peloEstado = await conferirEquipe({ conta: { id: 'u1', apelido: 'Pitufo' }, modoDev: {} }, { ...semDev, cliente: cliente({ sessao, ehAdm: true, papel: 'dono' }) })
    expect(peloEstado).toMatchObject({ situacao: 'ok', papel: 'dono', apelido: 'Pitufo', exemplo: false })
    const depoisDoF5 = await conferirEquipe({}, { dev: false, marca: 'u1', cliente: cliente({ sessao, ehAdm: true, papel: 'adm', apelido: 'Uener' }) })
    expect(depoisDoF5).toMatchObject({ situacao: 'ok', papel: 'adm', apelido: 'Uener' })
    const marcaDeOutraConta = await conferirEquipe({}, { dev: false, marca: 'u2', cliente: cliente({ sessao, ehAdm: true, papel: 'adm' }) })
    expect(marcaDeOutraConta.situacao).toBe('entreComoDev')
  })
  it('a equipe "de mentira" do painel DEV só passa no npm run dev (no modo EXEMPLO)', async () => {
    const deMentira = { modoDev: {}, conta: { id: 'dev', papel: 'dono', apelido: 'Dev' } }
    expect((await conferirEquipe(deMentira, { dev: true, marca: null, cliente: cliente() })).exemplo).toBe(true)
    expect((await conferirEquipe(deMentira, { dev: false, marca: null, cliente: cliente() })).situacao).toBe('negado')
  })
})
