import { describe, expect, it } from 'vitest'
import { telas } from '../dados/telas.js'
import { decidirPelaRota, normalizarCaminho, rotaConhecida, rotaDaTela, rotasDoJogo, telaDaRota } from './rotasDoJogo.js'

const base = { temJogador: true, logado: true, emPartida: false }

describe('Parte 70: as rotas do jogo', () => {
  it('cada rota abre uma tela que existe, e a tela volta para a mesma rota', () => {
    for (const rota of rotasDoJogo) {
      expect(telas[telaDaRota[rota]], rota).toBeDefined()
      expect(rotaDaTela(telaDaRota[rota])).toBe(rota)
    }
  })
  it('toda tela tem um endereço conhecido', () => {
    for (const tela of Object.keys(telas)) expect(rotaConhecida(rotaDaTela(tela)), tela).toBe(true)
  })
  it('os lugares do Reino ficam em /reino; o mapa, a preparação e a partida, em /jogar', () => {
    expect(rotaDaTela('mercado')).toBe('/reino')
    expect(rotaDaTela('preparacao')).toBe('/jogar')
    expect(rotaDaTela('resumo')).toBe('/jogar')
    expect(rotaDaTela('esqueciSenha')).toBe('/entrar')
  })
  it('a barra do fim não importa; endereço desconhecido não é do jogo (a página 404)', () => {
    expect(normalizarCaminho('/reino/')).toBe('/reino')
    expect(rotaConhecida('/admin')).toBe(false)
    expect(decidirPelaRota({ ...base, caminho: '/qualquer', tela: 'reino' })).toEqual({})
  })
  it('chegar num endereço abre a tela dele; já estando nela, nada muda', () => {
    expect(decidirPelaRota({ ...base, caminho: '/ranking', tela: 'reino' })).toEqual({ tela: 'salaoGloria' })
    expect(decidirPelaRota({ ...base, caminho: '/reino', tela: 'mercado' })).toEqual({})
  })
  it('o ranking é público: abre sem jogador e sem login', () => {
    expect(decidirPelaRota({ caminho: '/ranking', tela: 'telaInicial', temJogador: false, logado: false, emPartida: false })).toEqual({ tela: 'salaoGloria' })
  })
  it('/conta é protegida: sem login, vai para /entrar', () => {
    expect(decidirPelaRota({ ...base, logado: false, caminho: '/conta', tela: 'reino' })).toEqual({ redirecionar: '/entrar', tela: 'login' })
    expect(decidirPelaRota({ ...base, caminho: '/conta', tela: 'reino' })).toEqual({ tela: 'minhaConta' })
  })
  it('o Reino e o Jogar sem jogador voltam para a tela inicial', () => {
    expect(decidirPelaRota({ ...base, temJogador: false, caminho: '/reino', tela: 'telaInicial' })).toEqual({ redirecionar: '/', tela: 'telaInicial' })
  })
  it('a partida em andamento não é interrompida: o endereço volta para /jogar', () => {
    expect(decidirPelaRota({ ...base, emPartida: true, caminho: '/reino', tela: 'partida' })).toEqual({ redirecionar: '/jogar' })
    expect(decidirPelaRota({ ...base, emPartida: true, caminho: '/jogar', tela: 'partida' })).toEqual({})
  })
})
