import { describe, expect, it } from 'vitest'
import { justa as config, telaDaJusta } from '../dados/justa.js'
import { apertarPista, comecarJusta, escolher, forcaNaTela, lugarDosCavaleiros, notasDaRodada, novaJusta, passoDaJusta, resolverChoque, ritmoDaRodada, textoDaContagem } from './justa.js'

// Anda o tempo em passos de 16 ms (como os quadros da tela)
const andar = (estado, ms) => {
  let e = estado
  for (let feito = 0; feito < ms; feito += 16) e = passoDaJusta(e, Math.min(16, ms - feito))
  return e
}
// Uma justa já nas notas da rodada atual
const noRitmo = (estado = comecarJusta(novaJusta({ semente: 3 }))) => andar(estado, config.msDaContagem + 16)
// Anda até a nota chegar à linha (mais "atraso" ms) e aperta a pista dela
const acertar = (estado, jogador, nota, atraso = 0) => apertarPista(andar(estado, Math.max(0, nota.em + atraso - estado.agora)), jogador, nota.pista)
const notasDe = (estado, jogador) => estado.notas.filter((n) => n.jogador === jogador)

describe('a justa para 2 jogadores (Parte 31)', () => {
  it('começa na tela das teclas e só conta depois do "Começar": 3, 2, 1 e "Já!"', () => {
    const e = novaJusta()
    expect(e.fase).toBe('instrucoes')
    expect(passoDaJusta(e, 5000).fase).toBe('instrucoes')
    let c = comecarJusta(e)
    expect(textoDaContagem(c)).toBe('3')
    c = andar(c, 1100)
    expect(textoDaContagem(c)).toBe('2')
    c = andar(c, 1000)
    expect(textoDaContagem(c)).toBe('1')
    c = andar(c, 1000)
    expect(c.fase).toBe('ritmo')
    expect(textoDaContagem(c)).toBe('Já!')
  })

  it('os dois jogadores recebem as mesmas notas (é justo), nas 4 pistas, por ~8 s', () => {
    const e = noRitmo()
    const [a, b] = [notasDe(e, 0), notasDe(e, 1)]
    expect(a.length).toBeGreaterThanOrEqual(8)
    expect(a.map((n) => [n.em, n.pista])).toEqual(b.map((n) => [n.em, n.pista]))
    expect(new Set(a.map((n) => n.pista)).size).toBe(4)
    expect(Math.max(...a.map((n) => n.em)) - e.faseDesde).toBeLessThanOrEqual(config.msDoRitmo)
  })

  it('acertos contam: +1 no tempo, +1,5 no perfeito; errar ou apertar fora do tempo só quebra a sequência', () => {
    let e = noRitmo()
    const [n1, n2, n3] = notasDe(e, 0)
    e = acertar(e, 0, n1, 0)
    expect(e.jogadores[0].forca).toBe(config.acerto.forcaPerfeita)
    expect(e.sons).toContain('notaDaJusta')
    e = acertar(e, 0, n2, config.acerto.janela - 20)
    expect(e.jogadores[0].forca).toBe(config.acerto.forcaPerfeita + config.acerto.forca)
    expect(e.jogadores[0].sequencia).toBe(2)
    // apertar a pista errada, ou longe da nota: a força fica, a sequência quebra
    const forcaAntes = e.jogadores[0].forca
    e = apertarPista(e, 0, (n3.pista + 1) % 4)
    expect(e.jogadores[0].forca).toBe(forcaAntes)
    expect(e.jogadores[0].sequencia).toBe(0)
    expect(e.jogadores[0].melhorSequencia).toBe(2)
    // a mesma nota não conta duas vezes
    const outra = apertarPista(e, 0, n2.pista)
    expect(outra.jogadores[0].forca).toBe(forcaAntes)
  })

  it('a nota que passa da janela vira erro e quebra a sequência', () => {
    let e = noRitmo()
    const [n1, n2] = notasDe(e, 0)
    e = acertar(e, 0, n1)
    expect(e.jogadores[0].sequencia).toBe(1)
    e = andar(e, n2.em + config.acerto.janela + 40 - e.agora)
    expect(e.notas.find((n) => n.jogador === 0 && n.em === n2.em).resultado).toBe('errou')
    expect(e.jogadores[0].sequencia).toBe(0)
    expect(e.jogadores[0].forca).toBe(config.acerto.forcaPerfeita)
  })

  it('os dois jogadores ao mesmo tempo: as duas metades contam a mesma nota, cada uma para o seu jogador', () => {
    let e = noRitmo()
    const n = notasDe(e, 0)[0]
    e = andar(e, n.em - e.agora)
    e = apertarPista(e, 0, n.pista)
    e = apertarPista(e, 1, n.pista)
    expect(e.jogadores[0].forca).toBe(config.acerto.forcaPerfeita)
    expect(e.jogadores[1].forca).toBe(config.acerto.forcaPerfeita)
  })

  it('atacar ou defender quantas vezes quiser: vale a última; sem apertar nada, vale defender', () => {
    let e = comecarJusta(novaJusta())
    e = escolher(e, 0, 'atacar')
    e = escolher(e, 0, 'defender')
    e = escolher(e, 0, 'atacar')
    expect(e.jogadores[0].escolha).toBe('atacar')
    expect(e.jogadores[1].escolha).toBe(null)
    e = andar(e, config.msDaContagem + config.msDoRitmo + config.acerto.janela + config.msDaInvestida + 32)
    expect(e.fase).toBe('choque')
    expect(e.choque.escolhas).toEqual(['atacar', 'defender'])
    // fora da contagem e das notas, não dá para mudar
    expect(escolher(e, 1, 'atacar').jogadores[1].escolha).toBe(null)
  })

  it('o choque: ataque contra ataque, defesa contra defesa e ataque contra defesa', () => {
    expect(resolverChoque([{ forca: 9, escolha: 'atacar' }, { forca: 6.5, escolha: 'atacar' }])).toMatchObject({ tipo: 'ataqueContraAtaque', danos: [6.5, 9] })
    expect(resolverChoque([{ forca: 12, escolha: 'defender' }, { forca: 3, escolha: null }])).toMatchObject({ tipo: 'defesaContraDefesa', danos: [0, 0] })
    // o ataque mais forte quebra a defesa: a diferença mais o bônus
    expect(resolverChoque([{ forca: 10, escolha: 'atacar' }, { forca: 7, escolha: 'defender' }])).toMatchObject({ tipo: 'defesaQuebrada', danos: [0, 3 + config.bonusDaQuebra], atacante: 0 })
    expect(resolverChoque([{ forca: 4, escolha: null }, { forca: 8.5, escolha: 'atacar' }])).toMatchObject({ tipo: 'defesaQuebrada', danos: [4.5 + config.bonusDaQuebra, 0], atacante: 1 })
    // com menos ou a mesma força, a defesa segura
    expect(resolverChoque([{ forca: 7, escolha: 'atacar' }, { forca: 7, escolha: 'defender' }])).toMatchObject({ tipo: 'defesaSegurou', danos: [0, 0] })
    expect(resolverChoque([{ forca: 5, escolha: 'atacar' }, { forca: 8, escolha: 'defender' }])).toMatchObject({ tipo: 'defesaSegurou', danos: [0, 0] })
  })

  it('o choque tira a vida e toca o tum; a defesa quebrada também o crec', () => {
    let e = noRitmo()
    for (const n of notasDe(e, 0).slice(0, 4)) e = acertar(e, 0, n)
    e = escolher(e, 0, 'atacar')
    e = escolher(e, 1, 'defender')
    let sons = []
    for (let i = 0; i < 1000 && e.fase !== 'choque'; i++) {
      e = passoDaJusta(e, 16)
      sons = sons.concat(e.sons)
    }
    expect(e.choque.tipo).toBe('defesaQuebrada')
    expect(e.jogadores[1].vida).toBe(config.vidaMaxima - (4 * config.acerto.forcaPerfeita + config.bonusDaQuebra))
    expect(sons).toEqual(expect.arrayContaining(['choqueDaJusta', 'defesaQuebrada']))
  })

  it('a cada rodada as notas caem mais rápido e mais seguidas (começa fácil, até um mínimo)', () => {
    const r1 = ritmoDaRodada(1)
    const r2 = ritmoDaRodada(2)
    const r3 = ritmoDaRodada(3)
    expect(r2.queda).toBeLessThan(r1.queda)
    expect(r3.intervalo).toBeLessThan(r2.intervalo)
    expect(notasDaRodada(3, 1).length).toBeGreaterThan(notasDaRodada(1, 1).length)
    expect(ritmoDaRodada(50)).toEqual({ queda: config.notas.quedaMinima, intervalo: config.notas.intervaloMinimo })
    // nunca a mesma pista três vezes seguidas
    const pistas = notasDaRodada(5, 9).map((n) => n.pista)
    expect(pistas.some((p, i) => i >= 2 && p === pistas[i - 1] && p === pistas[i - 2])).toBe(false)
  })

  // Uma justa inteira de ataque contra ataque: cada jogador acerta uma fração das notas (com alguns perfeitos)
  function jogarAtaques(fracoes) {
    let e = comecarJusta(novaJusta({ semente: 5 }))
    let choques = 0
    for (let passo = 0; passo < 200000 && e.fase !== 'fim'; passo++) {
      if (e.fase === 'contagem') {
        e = escolher(e, 0, 'atacar')
        e = escolher(e, 1, 'atacar')
      }
      if (e.fase === 'ritmo') {
        for (const [jogador, { acerta, perfeitos = 0.25 }] of fracoes.entries()) {
          notasDe(e, jogador).forEach((n, i) => {
            // acerta uma fração das notas; dessas, "perfeitos" bem na linha e as outras 90 ms depois (no tempo)
            const atraso = (i * 0.414) % 1 < perfeitos ? 0 : 90
            if (n.resultado || e.agora < n.em + atraso) return
            if ((i * 0.618) % 1 < acerta) e = apertarPista(e, jogador, n.pista)
          })
        }
      }
      const antes = e.fase
      e = passoDaJusta(e, 16)
      if (antes !== 'choque' && e.fase === 'choque') choques++
    }
    return { e, choques }
  }

  it('a vida: um jogador médio aguenta perto de 3 choques de ataque contra ataque; um muito bom derruba em 2', () => {
    // médio: acerta 70% das notas (quase todos no tempo, poucos perfeitos)
    const medio = jogarAtaques([{ acerta: 0.7 }, { acerta: 0.7 }])
    expect(medio.choques).toBeGreaterThanOrEqual(3)
    expect(medio.choques).toBeLessThanOrEqual(4)
    // muito bom contra médio: tudo perfeito na linha
    let e = comecarJusta(novaJusta({ semente: 5 }))
    let choques = 0
    for (let passo = 0; passo < 200000 && e.fase !== 'fim'; passo++) {
      if (e.fase === 'contagem') {
        e = escolher(e, 0, 'atacar')
        e = escolher(e, 1, 'atacar')
      }
      if (e.fase === 'ritmo') for (const n of notasDe(e, 0)) if (!n.resultado && Math.abs(e.agora - n.em) < 8) e = apertarPista(e, 0, n.pista)
      const antes = e.fase
      e = passoDaJusta(e, 4)
      if (antes !== 'choque' && e.fase === 'choque') choques++
    }
    expect(e.vencedor).toBe(0)
    expect(choques).toBe(2)
  })

  it('quem zera a vida do outro vence; os dois juntos, empate', () => {
    const { e } = jogarAtaques([{ acerta: 0.9 }, { acerta: 0.4 }])
    expect(e.fase).toBe('fim')
    expect(e.vencedor).toBe(0)
    const iguais = jogarAtaques([{ acerta: 0.7 }, { acerta: 0.7 }]).e
    expect(iguais.vencedor).toBe('empate')
    expect(iguais.jogadores.every((j) => j.vida === 0)).toBe(true)
  })

  it('os cavaleiros: nas pontas, correm até o meio na investida, se chocam e voltam', () => {
    let e = noRitmo()
    expect(lugarDosCavaleiros(e, telaDaJusta).x).toEqual(telaDaJusta.pontas)
    e = andar(e, config.msDoRitmo + config.acerto.janela + config.msDaInvestida / 2)
    const meio = lugarDosCavaleiros(e, telaDaJusta)
    expect(e.fase).toBe('investida')
    expect(meio.correndo).toBe(true)
    expect(meio.x[0]).toBeGreaterThan(telaDaJusta.pontas[0])
    expect(meio.x[1]).toBeLessThan(telaDaJusta.pontas[1])
    e = andar(e, config.msDaInvestida)
    const choque = lugarDosCavaleiros(e, telaDaJusta).x
    expect(choque[1] - choque[0]).toBeLessThan(60)
    e = andar(e, config.msDoChoque + config.msDaVolta + 32)
    expect(e.fase).toBe('contagem')
    expect(e.rodada).toBe(2)
    expect(lugarDosCavaleiros(e, telaDaJusta).x).toEqual(telaDaJusta.pontas)
  })

  it('a força na tela: inteira sem vírgula, a metade com vírgula', () => {
    expect(forcaNaTela(7)).toBe('7')
    expect(forcaNaTela(7.5)).toBe('7,5')
  })
})

describe('a justa na tela (Parte 31)', () => {
  it('cada jogador tem as 4 pistas na sua metade; a nota desce do alto até a linha', async () => {
    const { xDaPista, yDaNota } = await import('./justa.js')
    const xs = [0, 1, 2, 3].map((p) => xDaPista(0, p, telaDaJusta))
    expect(xs.every((x) => x > 0 && x < telaDaJusta.largura / 2)).toBe(true)
    expect([0, 1, 2, 3].map((p) => xDaPista(1, p, telaDaJusta)).every((x) => x > telaDaJusta.largura / 2 && x < telaDaJusta.largura)).toBe(true)
    expect(xs[1] - xs[0]).toBe(telaDaJusta.pistas.largura)
    expect(yDaNota({ em: 1000 }, 0, 1000, telaDaJusta)).toBe(telaDaJusta.pistas.alto)
    expect(yDaNota({ em: 1000 }, 1000, 1000, telaDaJusta)).toBe(telaDaJusta.pistas.linha)
  })
})

describe('Parte 33: o Jogador 2 ataca e defende (bug do Ctrl direito)', () => {
  it('as teclas do Jogador 2: o ponto ataca; a tecla depois dele (";" no ABNT2, "/" no americano) e o "/" do ABNT2 defendem; as antigas continuam', async () => {
    const { oQueATeclaFaz } = await import('./justa.js')
    expect(oQueATeclaFaz('Period')).toEqual({ jogador: 1, escolha: 'atacar' })
    expect(oQueATeclaFaz('Slash')).toEqual({ jogador: 1, escolha: 'defender' })
    expect(oQueATeclaFaz('IntlRo')).toEqual({ jogador: 1, escolha: 'defender' })
    expect(oQueATeclaFaz('ControlRight')).toEqual({ jogador: 1, escolha: 'atacar' })
    expect(oQueATeclaFaz('ShiftRight')).toEqual({ jogador: 1, escolha: 'defender' })
    expect(oQueATeclaFaz('Numpad1')).toEqual({ jogador: 1, escolha: 'atacar' })
    expect(oQueATeclaFaz('Numpad2')).toEqual({ jogador: 1, escolha: 'defender' })
    // o Jogador 1 e as pistas continuam iguais; o Ctrl ESQUERDO (que o AltGr manda no Windows) não faz nada
    expect(oQueATeclaFaz('KeyE')).toEqual({ jogador: 0, escolha: 'atacar' })
    expect(oQueATeclaFaz('KeyR')).toEqual({ jogador: 0, escolha: 'defender' })
    expect(oQueATeclaFaz('ArrowUp')).toEqual({ jogador: 1, pista: 1 })
    expect(oQueATeclaFaz('KeyA')).toEqual({ jogador: 0, pista: 0 })
    expect(oQueATeclaFaz('Enter')).toEqual({ comecar: true })
    expect(oQueATeclaFaz('ControlLeft')).toBe(null)
    expect(oQueATeclaFaz('AltRight')).toBe(null)
  })

  // Uma rodada em que cada jogador aperta as suas teclas (pelo que a tecla faz, como a tela)
  async function rodadaComTeclas(codes) {
    const { oQueATeclaFaz } = await import('./justa.js')
    let e = comecarJusta(novaJusta({ semente: 4 }))
    for (const code of codes) {
      const t = oQueATeclaFaz(code)
      e = escolher(e, t.jogador, t.escolha)
    }
    e = andar(e, config.msDaContagem + 16)
    // os dois acertam a primeira nota; o Jogador 2 acerta mais uma (fica mais forte)
    const [n1, n2] = notasDe(e, 1)
    e = andar(e, n1.em - e.agora)
    e = apertarPista(apertarPista(e, 0, n1.pista), 1, n1.pista)
    e = andar(e, n2.em - e.agora)
    e = apertarPista(e, 1, n2.pista)
    for (let i = 0; i < 2000 && e.fase !== 'choque'; i++) e = passoDaJusta(e, 16)
    return e
  }

  it('o Jogador 2 ataca pelo ponto e o ataque aparece no choque (quebra a defesa do Jogador 1)', async () => {
    const e = await rodadaComTeclas(['KeyR', 'Period'])
    expect(e.choque.escolhas).toEqual(['defender', 'atacar'])
    expect(e.choque.tipo).toBe('defesaQuebrada')
    expect(e.choque.atacante).toBe(1)
    expect(e.jogadores[0].vida).toBeLessThan(config.vidaMaxima)
  })

  it('o Jogador 2 defende pela tecla depois do ponto e segura o ataque mais fraco do Jogador 1', async () => {
    const e = await rodadaComTeclas(['KeyE', 'Slash'])
    expect(e.choque.escolhas).toEqual(['atacar', 'defender'])
    expect(e.choque.tipo).toBe('defesaSegurou')
    expect(e.jogadores[1].vida).toBe(config.vidaMaxima)
  })

  it('vale a última tecla do Jogador 2, misturando as novas e as antigas (ponto, /, Ctrl direito)', async () => {
    expect((await rodadaComTeclas(['Period', 'IntlRo', 'ControlRight'])).choque.escolhas[1]).toBe('atacar')
    expect((await rodadaComTeclas(['ControlRight', 'Slash'])).choque.escolhas[1]).toBe('defender')
  })
})

describe('Parte 39: N ataca e M defende (o Jogador 2); o ponto e o ";" ficam como alternativa', () => {
  it('o N e o M são do Jogador 2; o E e o R continuam do Jogador 1; as teclas antigas continuam valendo', async () => {
    const { oQueATeclaFaz } = await import('./justa.js')
    expect(oQueATeclaFaz('KeyN')).toEqual({ jogador: 1, escolha: 'atacar' })
    expect(oQueATeclaFaz('KeyM')).toEqual({ jogador: 1, escolha: 'defender' })
    expect(oQueATeclaFaz('Period')).toEqual({ jogador: 1, escolha: 'atacar' })
    expect(oQueATeclaFaz('Slash')).toEqual({ jogador: 1, escolha: 'defender' })
    expect(oQueATeclaFaz('KeyE')).toEqual({ jogador: 0, escolha: 'atacar' })
    expect(oQueATeclaFaz('KeyR')).toEqual({ jogador: 0, escolha: 'defender' })
  })

  it('nenhuma tecla faz duas coisas (as pistas, o atacar e o defender dos dois não se cruzam)', async () => {
    const { escolhasDaJusta, pistasDaJusta } = await import('../dados/justa.js')
    const todas = [...pistasDaJusta.flat().map((p) => p.tecla), ...Object.keys(escolhasDaJusta)]
    expect(new Set(todas).size).toBe(todas.length)
  })

  it('a tela das teclas mostra o N e o M para o Jogador 2 e o ponto como alternativa', async () => {
    const { teclasDaJusta } = await import('../dados/justa.js')
    expect(teclasDaJusta[1]).toMatchObject({ atacar: 'N', defender: 'M' })
    expect(teclasDaJusta[1].outras).toContain('ponto')
    expect(teclasDaJusta[0]).toMatchObject({ atacar: 'E', defender: 'R' })
  })
})
