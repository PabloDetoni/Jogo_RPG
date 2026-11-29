import { describe, expect, it } from 'vitest'
import { duelo as config } from '../dados/duelo.js'
import { cargaDoPoder, direcaoDoJoystick, novoDuelo, passoDoDuelo, poseDoLutador } from './duelo.js'

const NADA = { esquerda: false, direita: false, cima: false, baixo: false, poder: false }
const Q = 16 // ms de um quadro

// Roda n quadros com os botões de cada jogador (a mesma coisa em todos os quadros)
function rodar(estado, quadros, b1 = {}, b2 = {}) {
  let e = estado
  for (let i = 0; i < quadros; i++) e = passoDoDuelo(e, [{ ...NADA, ...b1 }, { ...NADA, ...b2 }], Q)
  return e
}
const emLuta = () => rodar(novoDuelo(), Math.ceil(config.msDaContagem / Q) + 1)
// um toque: aperta e solta
const tocar = (e, quem, botao) => {
  const apertado = quem === 0 ? [{ ...NADA, [botao]: true }, NADA] : [NADA, { ...NADA, [botao]: true }]
  return passoDoDuelo(passoDoDuelo(e, apertado, Q), [NADA, NADA], Q)
}

describe('o duelo para 2 jogadores (Parte 27)', () => {
  it('começa com a contagem, cada um de um lado, virados um para o outro, e depois a luta', () => {
    const e = novoDuelo()
    expect(e.fase).toBe('contagem')
    expect(e.lutadores[0].x).toBeLessThan(e.lutadores[1].x)
    expect(e.lutadores[0].olhando).toBe(1)
    expect(e.lutadores[1].olhando).toBe(-1)
    expect(emLuta().fase).toBe('luta')
  })

  it('A e D (ou as setas) andam; W pula e cai de volta; S agacha', () => {
    let e = emLuta()
    const x = e.lutadores[0].x
    e = rodar(e, 20, { direita: true })
    expect(e.lutadores[0].x).toBeGreaterThan(x)
    e = rodar(e, 3, {}, { cima: true })
    expect(e.lutadores[1].y).toBeGreaterThan(0)
    e = rodar(e, 80)
    expect(e.lutadores[1].y).toBe(0)
    e = rodar(e, 2, { baixo: true })
    expect(e.lutadores[0].agachado).toBe(true)
    expect(poseDoLutador(e.lutadores[0], e.agora)).toBe('agachado')
  })

  it('dois toques rápidos para frente: dash para frente; dois para trás: dash para trás', () => {
    let e = emLuta()
    const x = e.lutadores[0].x
    e = tocar(e, 0, 'direita')
    e = tocar(e, 0, 'direita')
    expect(e.agora < e.lutadores[0].dashAte).toBe(true)
    e = rodar(e, 6)
    expect(e.lutadores[0].x - x).toBeGreaterThan(30)
    let t = emLuta()
    const x2 = t.lutadores[1].x
    t = tocar(t, 1, 'direita')
    t = tocar(t, 1, 'direita')
    t = rodar(t, 6)
    expect(t.lutadores[1].x - x2).toBeGreaterThan(30) // para trás (o jogador 2 olha para a esquerda)
  })

  it('segurar para trás defende: o poder normal não machuca; o carregado quebra a defesa e atordoa', () => {
    let e = emLuta()
    e = tocar(e, 0, 'poder')
    expect(e.poderes.length).toBe(1)
    e = rodar(e, 120, {}, { direita: true }) // o jogador 2 segura para trás (para a direita)
    expect(e.lutadores[1].vida).toBe(config.vidaMaxima)
    // o carregado: segura o poder o tempo de carregar e solta
    let c = emLuta()
    c = rodar(c, Math.ceil(config.poderCarregado.msParaCarregar / Q) + 2, { poder: true }, { direita: true })
    expect(cargaDoPoder(c.lutadores[0], c.agora)).toBe(1)
    c = rodar(c, 1, {}, { direita: true })
    expect(c.poderes[0].carregado).toBe(true)
    c = rodar(c, 120, {}, { direita: true })
    expect(c.lutadores[1].vida).toBe(config.vidaMaxima - config.poderCarregado.dano)
  })

  it('sem defender, o poder machuca; agachado, o poder normal passa por cima', () => {
    let e = emLuta()
    e = tocar(e, 0, 'poder')
    e = rodar(e, 120)
    expect(e.lutadores[1].vida).toBe(config.vidaMaxima - config.poder.dano)
    let a = emLuta()
    a = tocar(a, 0, 'poder')
    a = rodar(a, 120, {}, { baixo: true })
    expect(a.lutadores[1].vida).toBe(config.vidaMaxima)
  })

  it('poder contra poder: os dois se anulam', () => {
    let e = emLuta()
    e = passoDoDuelo(e, [{ ...NADA, poder: true }, { ...NADA, poder: true }], Q)
    e = passoDoDuelo(e, [NADA, NADA], Q)
    expect(e.poderes.length).toBe(2)
    e = rodar(e, 120)
    expect(e.poderes.length).toBe(0)
    expect(e.lutadores.map((l) => l.vida)).toEqual([config.vidaMaxima, config.vidaMaxima])
  })

  it('quem zera a vida perde a rodada; melhor de 3', () => {
    let e = emLuta()
    e.lutadores[1].vida = 5
    e = tocar(e, 0, 'poder')
    e = rodar(e, 120)
    expect(e.fase).toBe('fimDaRodada')
    expect(e.placar).toEqual([1, 0])
    e = rodar(e, Math.ceil((config.msEntreRodadas + config.msDaContagem) / Q) + 4)
    expect(e.fase).toBe('luta')
    expect(e.rodada).toBe(2)
    expect(e.lutadores[1].vida).toBe(config.vidaMaxima)
    e.lutadores[1].vida = 5
    e = tocar(e, 0, 'poder')
    e = rodar(e, 120)
    expect(e.fase).toBe('fimDoDuelo')
    expect(e.vencedor).toBe(0)
  })

  it('ninguém sai da tela nem atravessa o outro', () => {
    let e = emLuta()
    e = rodar(e, 400, { esquerda: true }, { esquerda: true })
    for (const l of e.lutadores) expect(l.x).toBeGreaterThanOrEqual(config.tela.margem)
    expect(Math.abs(e.lutadores[0].x - e.lutadores[1].x)).toBeGreaterThanOrEqual(config.lutador.largura - 0.01)
  })

  it('o joystick do toque vira os mesmos botões do teclado (pular e agachar só com o arrasto firme)', () => {
    expect(direcaoDoJoystick(30, 0)).toEqual({ esquerda: false, direita: true, cima: false, baixo: false })
    expect(direcaoDoJoystick(-30, -10)).toEqual({ esquerda: true, direita: false, cima: false, baixo: false })
    expect(direcaoDoJoystick(0, -40).cima).toBe(true)
    expect(direcaoDoJoystick(0, 40).baixo).toBe(true)
    expect(direcaoDoJoystick(5, 5)).toEqual({ esquerda: false, direita: false, cima: false, baixo: false })
  })
})
