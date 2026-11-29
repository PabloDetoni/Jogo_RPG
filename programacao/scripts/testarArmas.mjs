// Roteiro das Partes 29 e 30 (29/11): a tela é o limite do jogo e as armas espelham. Uso: npm run testar:armas
// Liga o Vite e um Edge escondido, começa uma partida na Floresta com o grupo inteiro e confere:
// - Parte 29: a tela mostra sempre a mesma largura do mundo (também no celular deitado), a carga máxima do arco vai até
//   a borda da tela, o Mago solta a magia, nenhum mob (nem o atirador criado perto da borda) enxerga ou atira de fora;
// - Parte 30: os 5 heróis olhando para a direita e para a esquerda (a arma da esquerda é o espelho da direita), o escudo
//   nas 4 posições (sempre em pé), o arco para cima na frente do corpo e a aljava nas costas.
// Prints em testes-do-navegador/armas/ (os de conferência que o Pablo pediu).
import { ALCANCE_VISAO, visao } from '../src/dados/balanceamento.js'
import { movimentoDoHeroi } from '../src/dados/herois.js'
import { abrirNavegador, criarConferencias, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const CENA = `window.__jogoDaPartida.scene.getScene('arena')`
const vite = await ligarVite(5216)
const navegador = await abrirNavegador('armas', 'testes-do-navegador/armas')
const { conferir, estado, parar } = criarConferencias(async () => {
  await navegador.fechar()
  await vite.fechar()
  process.exit(1)
})

async function aPartida(aba) {
  await aba.abrir(vite.site)
  await aba.clicar('Iniciar jogo')
  await aba.esperarTela('Login')
  await aba.clicar('Jogar como convidado')
  // (no celular, o Reino não mostra o título: vale a tela-reino)
  const noReino = `!!document.querySelector('.tela-reino')`
  await aba.esperar(`${noReino} || document.querySelector('.tela .titulo')?.textContent === 'Narrativa inicial'`, 'o Reino ou a narrativa', 15000)
  if (!(await aba.avaliar(noReino))) {
    await aba.esperarTela('Narrativa inicial')
    await aba.clicar('Continuar')
    await pausa(300)
    await aba.clicar('Arqueiro')
    await aba.clicar('Escolher Arqueiro')
  }
  await aba.esperar(noReino, 'o Reino', 15000)
  await aba.clicar('Jogar')
  await aba.esperarTela('Mapa')
  await aba.clicar('Floresta')
  await aba.passarPelaCaravana()
  await aba.clicar('Começar partida')
  await aba.esperar(`!!${CENA}?.lider && !!${CENA}.exploracao`, 'a partida', 40000)
  await pausa(1500)
  await aba.avaliar(`(() => { for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Entendi') b.click() })()`)
  await pausa(300)
}

// Um ponto do mundo na tela (px de CSS da página)
const naTela = (aba, wx, wy) =>
  aba.avaliar(`(() => {
    const c = ${CENA}; const cam = c.cameras.main; const r = c.game.canvas.getBoundingClientRect(); const k = r.width / c.scale.width
    return { x: r.left + (${wx} - cam.worldView.x) * cam.zoom * k, y: r.top + (${wy} - cam.worldView.y) * cam.zoom * k }
  })()`)

// Os 5 heróis em fila, parados, cada um com a mira e o lado dados; devolve como ficou a arma de cada um
const ordem = ['guerreiro', 'mago', 'tanque', 'sacerdote', 'arqueiro']
const posar = (aba, porClasse) =>
  aba.avaliar(`(() => {
    const c = ${CENA}
    const ajustes = ${JSON.stringify(porClasse)}
    const ordem = ${JSON.stringify(ordem)}
    window.__base ??= { x: c.lider.x, y: c.lider.y }
    const base = window.__base
    const saida = {}
    for (const m of c.grupo) {
      const a = ajustes[m.classe] ?? ajustes.todos
      if (!a) continue
      const i = ordem.indexOf(m.classe)
      m.corpo.body.setVelocity(0, 0)
      m.colocarEm(base.x + (i - 2) * 62, base.y)
      m.anguloDaMira = a.mira
      m.inicioDoGolpe = undefined
      m.puxando = false
      const d = m.desenhoEmCodigo
      if (!d) continue
      d.lado = a.lado
      m.atualizarDesenho(c.agora, 16)
      saida[m.classe] = {
        lado: d.lado,
        escalaX: d.arma.scaleX,
        rotacao: d.arma.rotation,
        visivel: d.arma.visible,
        indice: d.grafico.getIndex(d.arma),
        aljava: d.costas.visible ? { rotacao: d.costas.rotation, indice: d.deTras.getIndex(d.costas) } : null,
      }
    }
    return saida
  })()`)

let abaDoErro = null
try {
  const aba = await navegador.novaAba('computador')
  await aPartida(aba)
  await aba.avaliar(`(() => { const c = ${CENA}; c.invencivel = true; c.encherGrupo() })()`)
  await pausa(800)

  console.log('Parte 29: a tela é o limite do jogo')
  const vista = await aba.avaliar(`(() => { const cam = ${CENA}.cameras.main; return { zoom: cam.zoom, largura: cam.worldView.width } })()`)
  conferir(`a tela mostra ${visao.larguraDoMundo} px do mundo na largura (zoom ≈ 2,16: os personagens 10% menores que no 2,4)`, Math.abs(vista.largura - visao.larguraDoMundo) < 2 && Math.abs(vista.zoom / 2.4 - 0.9) < 0.01, vista)

  // O Arqueiro em carga máxima para a direita: a linha do alcance e a flecha param na borda da tela
  const lider = await aba.avaliar(`(() => { const c = ${CENA}; return { x: c.lider.x, y: c.lider.y } })()`)
  const alvo = await naTela(aba, lider.x + 250, lider.y)
  await aba.moverMouse(alvo.x, alvo.y)
  await aba.cdp.enviar('Input.dispatchMouseEvent', { type: 'mousePressed', x: alvo.x, y: alvo.y, button: 'left', buttons: 1, clickCount: 1 })
  await pausa(1800)
  await aba.print('29-arqueiro-carga-maxima')
  await aba.avaliar(`(() => { const c = ${CENA}; window.__flechas = []; const antes = c.adicionarProjetil.bind(c); c.adicionarProjetil = (p) => { window.__flechas.push(p); return antes(p) } })()`)
  await aba.cdp.enviar('Input.dispatchMouseEvent', { type: 'mouseReleased', x: alvo.x, y: alvo.y, button: 'left', buttons: 0, clickCount: 1 })
  await pausa(160)
  await aba.print('29-arqueiro-flecha-no-ar')
  await pausa(900)
  const flecha = await aba.avaliar(`(() => { const f = window.__flechas.find((p) => p.alcance); return f ? { alcance: f.alcance, percorrido: Math.round(f.percorrido), x: Math.round(f.x ?? f.corpo?.x ?? 0) } : null })()`)
  const bordaDaTela = await aba.avaliar(`(() => { const cam = ${CENA}.cameras.main; return Math.round(cam.worldView.right - ${CENA}.lider.x) })()`)
  conferir('a flecha da carga máxima vai até o ALCANCE_VISAO (metade da tela) e para', flecha && flecha.alcance === Math.round(ALCANCE_VISAO) && flecha.percorrido <= ALCANCE_VISAO + 40, flecha)
  conferir('atirando para o lado, a borda da tela fica no alcance (o Líder no meio)', Math.abs(bordaDaTela - ALCANCE_VISAO) < 30, { bordaDaTela })

  // O Mago soltando a magia
  await aba.avaliar(`void ${CENA}.trocarClasse('mago')`)
  await pausa(400)
  await aba.clicarNaTela(alvo.x, alvo.y)
  await pausa(450)
  await aba.print('29-mago-magia')
  await pausa(1500)
  const bola = await aba.avaliar(`(() => { const b = window.__flechas.find((p) => p.constructor.name === 'BolaMagica'); return b ? { percorrido: Math.round(b.percorrido) } : null })()`)
  conferir('a bola do Mago explode no ALCANCE_VISAO (no máximo)', bola && bola.percorrido <= ALCANCE_VISAO + 10, bola)
  await aba.avaliar(`void ${CENA}.trocarClasse('arqueiro')`)

  // Um mob atirador perto da borda da tela
  await aba.avaliar(`(() => { const c = ${CENA}; window.__atirador = c.criarInimigo('atirador', { x: c.lider.x + ${Math.round(ALCANCE_VISAO * 0.9)}, y: c.lider.y + 40 }); window.__atirador.vida = 1e6 })()`)
  await pausa(1200)
  const mobs = await aba.avaliar(`(() => {
    const c = ${CENA}
    const fora = c.inimigos.filter((i) => !i.morto).filter((i) => ['raioDeDeteccao', 'raioDeDesistencia', 'alcanceDoTiro', 'distanciaMaxima'].some((k) => (i.config[k] ?? 0) > ${ALCANCE_VISAO}))
    const atirador = window.__atirador
    return { total: c.inimigos.length, fora: fora.length, atirador: atirador && { dx: Math.round(atirador.x - c.lider.x), distancia: Math.round(Math.hypot(atirador.x - c.lider.x, atirador.y - c.lider.y)), alcance: atirador.config.alcanceDoTiro, visao: atirador.config.raioDeDesistencia } }
  })()`)
  await aba.print('29-atirador-perto-da-borda')
  conferir('nenhum mob do mapa enxerga, persegue ou atira além do ALCANCE_VISAO', mobs.total > 20 && mobs.fora === 0, mobs)
  conferir('o atirador criado perto da borda da tela enxerga e atira no máximo até a borda', mobs.atirador && mobs.atirador.alcance <= ALCANCE_VISAO && mobs.atirador.visao <= ALCANCE_VISAO, mobs.atirador)

  console.log('Parte 30: as armas espelham em vez de virar de ponta-cabeça')
  await aba.avaliar(`(() => { const c = ${CENA}; for (const i of c.inimigos) i.colocarEm?.(i.x + 3000, i.y + 3000); c.scene.pause() })()`)
  await pausa(300)
  const direita = await posar(aba, { todos: { mira: 0, lado: 'direita' } })
  await pausa(900)
  await aba.print('30-os-5-para-a-direita')
  const esquerda = await posar(aba, { todos: { mira: Math.PI, lado: 'esquerda' } })
  await pausa(300)
  await aba.print('30-os-5-para-a-esquerda')
  const comArma = Object.keys(direita).filter((classe) => direita[classe].visivel)
  conferir('os 5 heróis têm a arma desenhada', comArma.length === 5, comArma)
  conferir('para a direita, nenhuma arma espelhada', comArma.every((classe) => direita[classe].escalaX > 0), direita)
  conferir('para a esquerda, toda arma é o espelho da direita (escala -1 e a rotação com o sinal trocado)', comArma.every((classe) => esquerda[classe].escalaX < 0 && Math.abs(esquerda[classe].rotacao + direita[classe].rotacao) < 0.02), esquerda)
  conferir('a espada parada aponta para o lado em que o Guerreiro olha (inclinada para fora, nunca de ponta-cabeça)', direita.guerreiro.rotacao > 0 && esquerda.guerreiro.rotacao < 0 && Math.abs(esquerda.guerreiro.rotacao) < Math.PI / 2)

  // O escudo nas 4 posições
  const limite = movimentoDoHeroi.inclinacaoDoEscudo + 0.01
  const escudos = {}
  for (const [nome, mira, lado] of [['direita', 0, 'direita'], ['esquerda', Math.PI, 'esquerda'], ['cima', -Math.PI / 2, 'direita'], ['baixo', Math.PI / 2, 'esquerda']]) {
    escudos[nome] = (await posar(aba, { tanque: { mira, lado } })).tanque
    await pausa(250)
    await aba.print(`30-escudo-${nome}`)
  }
  conferir('o escudo fica sempre em pé nas 4 posições (inclina no máximo 20°)', Object.values(escudos).every((e) => Math.abs(e.rotacao) <= limite), escudos)
  conferir('o escudo da direita é o desenho; o da esquerda, o espelho', escudos.direita.escalaX > 0 && escudos.esquerda.escalaX < 0)
  conferir('em cima e embaixo, o espelho segue o lado em que o Tanque estava', escudos.cima.escalaX > 0 && escudos.baixo.escalaX < 0)

  // O arco para cima, na frente do corpo, e a aljava nas costas
  const arco = (await posar(aba, { arqueiro: { mira: -Math.PI / 2, lado: 'direita' } })).arqueiro
  await pausa(250)
  await aba.print('30-arco-para-cima')
  conferir('o arco apontando para cima continua na frente do corpo (desenhado depois dele)', arco.visivel && arco.indice >= 1, arco)
  conferir('a aljava fica atrás do corpo, na diagonal do próprio desenho (sem girar)', arco.aljava && arco.aljava.indice === 0 && arco.aljava.rotacao === 0, arco.aljava)
  const arcoEsquerda = (await posar(aba, { arqueiro: { mira: (-3 * Math.PI) / 4, lado: 'esquerda' } })).arqueiro
  conferir('olhando para a esquerda, o arco e a aljava espelham junto', arcoEsquerda.escalaX < 0 && arcoEsquerda.indice >= 1)
  await aba.avaliar(`void ${CENA}.scene.resume()`)

  console.log('Parte 29: o celular deitado vê a mesma largura do mundo')
  // (o jogo só deixa uma aba aberta por navegador: fecha a do computador antes)
  await aba.fechar()
  await pausa(1500)
  const celular = await navegador.novaAba('celular')
  abaDoErro = celular
  await celular.emularCelular({ largura: 915, altura: 412 })
  await aPartida(celular)
  const noCelular = await celular.avaliar(`(() => { const cam = ${CENA}.cameras.main; return { largura: Math.round(cam.worldView.width), zoom: cam.zoom } })()`)
  await celular.print('29-celular-mesma-largura')
  conferir('no celular deitado, a mesma largura do mundo que no computador (ninguém ganha alcance)', Math.abs(noCelular.largura - visao.larguraDoMundo) < 2, noCelular)
} catch (erro) {
  console.log(`  ERRO ${erro.message}`)
  await abaDoErro?.print('erro').catch(() => {})
  console.log(await abaDoErro?.avaliar(`document.body.innerText.slice(0, 300)`).catch(() => ''))
  estado.falhas++
} finally {
  parar()
  await navegador.fechar()
  await vite.fechar()
}
console.log(`${estado.total - estado.falhas} de ${estado.total} conferências passaram${estado.falhas ? `; ${estado.falhas} falharam` : ''}. Prints em testes-do-navegador/armas`)
process.exit(estado.falhas ? 1 : 0)
