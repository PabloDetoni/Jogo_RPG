import { describe, expect, it } from 'vitest'
import { esquemaDoCadastro, esquemaDoEmail, esquemaDoLogin, validar } from './esquemas.js'

const bom = { email: 'heroi@exemplo.com', senha: 'segredo123', confirmacao: 'segredo123', apelido: 'Heroi_1' }

describe('Parte 70: os esquemas Zod dos formulários de conta', () => {
  it('o cadastro certo passa (e tira os espaços do e-mail e do apelido)', () => {
    const r = validar(esquemaDoCadastro, { ...bom, email: '  heroi@exemplo.com ', apelido: ' Heroi_1 ' })
    expect(r.ok).toBe(true)
    expect(r.dados.email).toBe('heroi@exemplo.com')
    expect(r.dados.apelido).toBe('Heroi_1')
  })
  it('cada campo errado ganha a mensagem dele', () => {
    const r = validar(esquemaDoCadastro, { email: 'heroi', senha: '123', confirmacao: '321', apelido: 'a b' })
    expect(r.ok).toBe(false)
    expect(r.erros.email).toMatch(/Confira o e-mail/)
    expect(r.erros.senha).toMatch(/pelo menos 8/)
    expect(r.erros.apelido).toMatch(/3 caracteres ou mais|letras, números ou _/)
  })
  it('a confirmação precisa ser igual à senha', () => {
    const r = validar(esquemaDoCadastro, { ...bom, confirmacao: 'outra-senha' })
    expect(r.erros).toEqual({ confirmacao: 'As duas senhas não são iguais.' })
  })
  it('o apelido: de 3 a 16, só letras, números ou _', () => {
    expect(validar(esquemaDoCadastro, { ...bom, apelido: 'ab' }).erros.apelido).toMatch(/3 caracteres ou mais/)
    expect(validar(esquemaDoCadastro, { ...bom, apelido: 'a'.repeat(17) }).erros.apelido).toMatch(/até 16/)
    expect(validar(esquemaDoCadastro, { ...bom, apelido: 'nome-com-traço' }).erros.apelido).toMatch(/letras, números ou _/)
  })
  it('o login pede e-mail e senha; o vazio diz o que falta', () => {
    expect(validar(esquemaDoLogin, { email: 'heroi@exemplo.com', senha: 'x' }).ok).toBe(true)
    const r = validar(esquemaDoLogin, { email: '', senha: '' })
    expect(r.erros).toEqual({ email: 'Escreva o seu e-mail.', senha: 'Escreva a sua senha.' })
  })
  it('o "Esqueci minha senha" só pede o e-mail', () => {
    expect(validar(esquemaDoEmail, { email: 'nome@gmail.com' }).ok).toBe(true)
    expect(validar(esquemaDoEmail, { email: 'nome@' }).ok).toBe(false)
  })
})
