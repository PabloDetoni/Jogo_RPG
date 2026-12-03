// Roteiro da justa para 2 jogadores (Parte 31; Parte 39: N e M do Jogador 2 e o visual novo). Uso: npm run testar:justa
// Liga o Vite e um Edge escondido e confere, no computador e no celular deitado: o estandarte no Mapa abre a justa, as
// teclas aparecem antes de começar, a contagem, os dois jogadores acertando notas AO MESMO TEMPO (duas teclas juntas;
// no celular, dois dedos juntos), a última escolha valendo (e escondida até o choque), o choque, a vitória, o empate,
// "Jogar de novo" e "Voltar". O duelo antigo não tem mais botão no Mapa. Prints em testes-do-navegador/justa/.
import { justa as config } from '../src/dados/justa.js'
import { abrirNavegador, criarConferencias, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const vite = await ligarVite(5218)
const navegador = await abrirNavegador('justa', 'testes-do-navegador/justa')
const { conferir, estado, parar } = criarConferencias(async () => {
  await navegador.fechar()
  await vite.fechar()
  process.exit(1)
})
const J = 'window.__justa'

async function noMapa(aba) {
  await aba.abrir(vite.site)
  await aba.clicar('Iniciar jogo')
  await aba.esperarTela('Login')
  await aba.clicar('Jogar como convidado')
  const noReino = `!!document.querySelector('.tela-reino')`
  await aba.esperar(`${noReino} || document.querySelector('.tela .titulo')?.textContent === 'Narrativa inicial'`, 'o Reino ou a narrativa', 15000)
  if (!(await aba.avaliar(noReino))) {
    await aba.clicar('Continuar')
    await pausa(300)
    await aba.clicar('Guerreiro')
    await aba.clicar('Escolher Guerreiro')
  }
  await aba.esperar(noReino, 'o Reino', 15000)
  await aba.clicar('Jogar')
  await aba.esperarTela('Mapa')
  await aba.avaliar(`(() => { for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Entendi') b.click() })()`)
}

// Quanto falta (ms de verdade) para a próxima nota dos dois chegar na linha
const proximaNota = (aba) =>
  aba.avaliar(`(() => {
    const e = ${J}.estado()
    if (e.fase !== 'ritmo') return null
    const n = e.notas.filter((n) => n.jogador === 0 && !n.resultado && n.em > e.agora + 60).sort((a, b) => a.em - b.em)[0]
    return n ? { falta: n.em - e.agora, pista: n.pista } : null
  })()`)

const forcas = (aba) => aba.avaliar(`${J}.estado().jogadores.map((j) => j.forca)`)
const pular = (aba, fase) =>
  aba.avaliar(`(() => {
    let e = ${J}.estado()
    for (let i = 0; i < 4000 && e.fase !== ${JSON.stringify(fase)}; i++) { ${J}.mudarEstado(e = window.__passo(e, 16)) }
    return e.fase
  })()`)

try {
  console.log('1. Computador: o Mapa, as teclas antes de começar e a contagem')
  const aba = await navegador.novaAba('computador')
  await noMapa(aba)
  // Parte 61: a arena desenhada no Planalto abre a escolha (a justa aqui ou a partida online)
  const noMapaAgora = await aba.avaliar(`({ arena: !!document.querySelector('[data-lugar="arena"]'), duelo: !!document.querySelector('[data-lugar="duelo"]') })`)
  await aba.clicarNoElemento('[data-lugar="arena"]')
  await pausa(300)
  const escolha = await aba.avaliar(`[...document.querySelectorAll('.escolha-da-arena button')].map((b) => b.textContent.trim())`)
  conferir('o Planalto tem a arena desenhada, que oferece a justa para 2 jogadores; o duelo antigo não tem mais botão', noMapaAgora.arena && !noMapaAgora.duelo && escolha.includes('Justa: 2 jogadores aqui'), { noMapaAgora, escolha })
  await aba.clicar('Justa: 2 jogadores aqui')
  await aba.esperarTela('Justa')
  await pausa(500)
  const instrucoes = await aba.avaliar(`document.querySelector('.justa-instrucoes')?.innerText ?? ''`)
  conferir('antes de começar, as teclas dos dois jogadores aparecem (W A S D, E e R; as setas, N e M; o ponto, o ";", o Ctrl e o Shift da direita como alternativa)', ['W A S D', 'Atacar: E', 'Defender: R', '← ↑ ↓ →', 'Atacar: N', 'Defender: M', 'ponto', '; ou /', 'Ctrl e o Shift da direita', 'teclado numérico'].every((t) => instrucoes.includes(t)), instrucoes.slice(0, 400))
  await aba.print('01-instrucoes')
  // (uma função de passo no navegador para os pulos de fase do roteiro)
  await aba.avaliar(`import('/src/regras/justa.js').then((m) => { window.__passo = m.passoDaJusta; window.__regrasDaJusta = m })`)
  await aba.avaliar(`window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', bubbles: true }))`)
  await pausa(300)
  conferir('Enter começa: a contagem 3, 2, 1', (await aba.avaliar(`document.querySelector('.justa-aviso')?.textContent`)) === '3')
  await aba.print('02-contagem')

  // Parte 33: o Jogador 2 com teclas DE VERDADE (pelo navegador, como um teclado): o ponto ataca, a tecla depois dele
  // (";" no ABNT2) e o "/" do ABNT2 defendem; o Ctrl direito continua atacando
  const teclaDeVerdade = async (code, key, vk, location = 0) => {
    for (const type of ['rawKeyDown', 'keyUp']) await aba.cdp.enviar('Input.dispatchKeyEvent', { type, code, key, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, location })
    await pausa(80)
    return aba.avaliar(`${J}.estado().jogadores[1].escolha`)
  }
  // Parte 39: N ataca e M defende (as teclas principais do Jogador 2)
  const nm = { n: await teclaDeVerdade('KeyN', 'n', 78), m: await teclaDeVerdade('KeyM', 'm', 77) }
  conferir('teclado de verdade: N faz o Jogador 2 atacar e M, defender', nm.n === 'atacar' && nm.m === 'defender', nm)
  const doJ2 = {
    ponto: await teclaDeVerdade('Period', '.', 190),
    pontoEVirgula: await teclaDeVerdade('Slash', ';', 191),
    ctrlDireito: await teclaDeVerdade('ControlRight', 'Control', 17, 2),
    barraDoAbnt2: await teclaDeVerdade('IntlRo', '/', 193),
  }
  conferir('teclado de verdade: o ponto faz o Jogador 2 atacar; a tecla depois dele e o "/" do ABNT2, defender; o Ctrl direito ainda ataca', doJ2.ponto === 'atacar' && doJ2.pontoEVirgula === 'defender' && doJ2.ctrlDireito === 'atacar' && doJ2.barraDoAbnt2 === 'defender', doJ2)

  console.log('2. Os dois jogadores ao mesmo tempo no teclado; atacar e defender (vale a última)')
  await aba.avaliar(`(() => { for (const code of ['KeyE', 'KeyR', 'KeyE', 'Slash']) window.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true })) })()`)
  await aba.esperar(`${J}.estado().fase === 'ritmo'`, 'as notas', 6000)
  const rodape = await aba.avaliar(`document.querySelector('.justa-teclas')?.innerText ?? ''`)
  conferir('o rodapé mostra as teclas: o Jogador 2 ataca com N e defende com M', rodape.includes('atacar N') && rodape.includes('defender M') && rodape.includes('atacar E'), rodape)
  const escondida = await aba.avaliar(`[...document.querySelectorAll('.justa-escolha')].map((e) => e.textContent)`)
  conferir('a escolha fica escondida até o choque (só "escolhido ✓")', escondida.every((t) => t === 'escolhido ✓'), escondida)
  const teclasDasPistas = [['KeyA', 'ArrowLeft'], ['KeyW', 'ArrowUp'], ['KeyS', 'ArrowDown'], ['KeyD', 'ArrowRight']]
  let juntos = 0
  for (let i = 0; i < 4; i++) {
    const nota = await proximaNota(aba)
    if (!nota) break
    // as duas teclas no MESMO instante, na hora da nota (agendado dentro da página)
    const [a, b] = teclasDasPistas[nota.pista]
    await aba.avaliar(`new Promise((pronto) => setTimeout(() => { for (const code of ['${a}', '${b}']) window.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true })); pronto() }, ${Math.max(0, Math.round(nota.falta))}))`)
    juntos++
    if (i === 1) await aba.print('03-notas-caindo')
  }
  const depoisDoTeclado = await forcas(aba)
  conferir(`acertando ${juntos} notas com as duas teclas juntas, os dois ganham força (cada um a sua)`, juntos >= 3 && depoisDoTeclado[0] >= juntos && depoisDoTeclado[1] >= juntos, depoisDoTeclado)
  await aba.avaliar(`window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Period', bubbles: true }))`)
  await aba.avaliar(`window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }))`)
  // (em tempo real, para os sons tocarem como no jogo)
  await aba.esperar(`${J}.estado().fase === 'investida'`, 'a carga', 20000)
  await pausa(700)
  await aba.print('03b-carga')
  await aba.esperar(`${J}.estado().fase === 'choque'`, 'o choque', 20000)
  await pausa(150)
  const choque = await aba.avaliar(`(() => { const e = ${J}.estado(); return { escolhas: e.choque.escolhas, tipo: e.choque.tipo, aviso: document.querySelector('.justa-aviso')?.textContent, reveladas: [...document.querySelectorAll('.justa-escolha')].map((x) => x.textContent) } })()`)
  conferir('no choque, vale a última tecla de cada um (E, R, E → atacar; ";", ponto → atacar: o ataque do Jogador 2 aparece) e ela aparece', choque.escolhas[0] === 'atacar' && choque.escolhas[1] === 'atacar' && choque.reveladas.join() === 'Atacou,Atacou', choque)
  conferir('ataque contra ataque: o aviso mostra a força dos dois', choque.tipo === 'ataqueContraAtaque' && /Ataque contra ataque! [\d,]+ × [\d,]+/.test(choque.aviso), choque.aviso)
  await aba.print('04-choque')

  console.log('3. A vitória, o "Jogar de novo", o empate e o "Voltar"')
  await aba.avaliar(`(() => {
    const e = ${J}.estado()
    ${J}.mudarEstado({ ...e, fase: 'contagem', faseDesde: e.agora, notas: [], choque: null, jogadores: [{ ...e.jogadores[0], vida: ${config.vidaMaxima}, escolha: 'atacar' }, { ...e.jogadores[1], vida: 1, escolha: 'defender' }] })
  })()`)
  await aba.avaliar(`(() => { let e = ${J}.estado(); for (let i = 0; i < 4000 && e.fase !== 'ritmo'; i++) e = window.__passo(e, 16); const n = e.notas.find((n) => n.jogador === 0); e = window.__passo(e, n.em - e.agora); e = window.__regrasDaJusta.apertarPista(e, 0, n.pista); ${J}.mudarEstado(e) })()`)
  await aba.esperar(`${J}.estado().fase === 'fim'`, 'o fim', 25000)
  await pausa(300)
  const fim = await aba.avaliar(`({ texto: document.querySelector('.justa-fim strong')?.textContent, botoes: [...document.querySelectorAll('.justa-fim button')].map((b) => b.textContent.trim()) })`)
  conferir('quem zera a vida do outro vence (o ataque mais forte quebra a defesa), com "Jogar de novo" e "Voltar"', fim.texto === 'Jogador 1 venceu a justa!' && fim.botoes.join() === 'Jogar de novo,Voltar', fim)
  await aba.print('05-vitoria')
  await aba.clicar('Jogar de novo')
  await pausa(300)
  const deNovo = await aba.avaliar(`(() => { const e = ${J}.estado(); return { fase: e.fase, vidas: e.jogadores.map((j) => j.vida), rodada: e.rodada } })()`)
  conferir('"Jogar de novo" recomeça com a vida cheia, na contagem da rodada 1', deNovo.fase === 'contagem' && deNovo.rodada === 1 && deNovo.vidas.every((v) => v === config.vidaMaxima), deNovo)
  await aba.avaliar(`(() => {
    const e = ${J}.estado()
    ${J}.mudarEstado({ ...e, jogadores: e.jogadores.map((j) => ({ ...j, vida: 1, escolha: 'atacar' })) })
  })()`)
  await aba.avaliar(`(() => { let e = ${J}.estado(); for (let i = 0; i < 4000 && e.fase !== 'ritmo'; i++) e = window.__passo(e, 16); const n = e.notas.find((n) => n.jogador === 0); e = window.__passo(e, n.em - e.agora); e = window.__regrasDaJusta.apertarPista(e, 0, n.pista); e = window.__regrasDaJusta.apertarPista(e, 1, n.pista); ${J}.mudarEstado(e) })()`)
  await pular(aba, 'fim')
  await pausa(300)
  conferir('os dois zerando juntos: empate', (await aba.avaliar(`document.querySelector('.justa-fim strong')?.textContent`)) === 'Empate! Os dois caíram juntos')
  await aba.print('06-empate')
  const som = await aba.avaliar(`window.__somDoJogo?.situacao() ?? null`)
  if (som?.destravado) conferir('tocaram o bipe do acerto, o tum do choque e o crec da defesa quebrando', som.efeitos.notaDaJusta > 0 && som.efeitos.choqueDaJusta > 0 && som.efeitos.defesaQuebrada > 0, som.efeitos)
  await aba.clicar('Voltar')
  await aba.esperarTela('Mapa')
  conferir('"Voltar" leva ao Mapa', true)

  await aba.fechar()
  await pausa(1500)

  console.log('4. Celular deitado: as duas metades, dois dedos juntos e os botões Atacar e Defender')
  const celular = await navegador.novaAba('celular')
  await celular.emularCelular({ largura: 915, altura: 412 })
  await noMapa(celular)
  await celular.tocarNoElemento('[data-lugar="arena"]')
  await pausa(300)
  await celular.tocarNoBotao('Justa: 2 jogadores aqui')
  await celular.esperarTela('Justa')
  await pausa(400)
  await celular.print('07-celular-instrucoes')
  await celular.tocarNoBotao('Começar a justa')
  await celular.avaliar(`import('/src/regras/justa.js').then((m) => { window.__passo = m.passoDaJusta })`)
  const botoesNoToque = await celular.avaliar(`({ pistas: document.querySelectorAll('button.justa-pista').length, atacar: document.querySelectorAll('.justa-botao-atacar').length, defender: document.querySelectorAll('.justa-botao-defender').length })`)
  conferir('no toque, cada metade tem as 4 pistas para tocar e os botões Atacar e Defender', botoesNoToque.pistas === 8 && botoesNoToque.atacar === 2 && botoesNoToque.defender === 2, botoesNoToque)
  // os dois escolhem ao mesmo tempo (dois dedos): Atacar do 1 e Defender do 2
  const centro = (seletor) => celular.centroDe(seletor)
  const at1 = await centro('.justa-botao-atacar[data-jogador="1"]')
  const de2 = await centro('.justa-botao-defender[data-jogador="2"]')
  await celular.dedos('touchStart', [{ ...at1, id: 1 }, { ...de2, id: 2 }])
  await pausa(60)
  await celular.dedos('touchEnd', [])
  const escolhasNoToque = await celular.avaliar(`${J}.estado().jogadores.map((j) => j.escolha)`)
  conferir('dois dedos juntos: o Atacar de um e o Defender do outro contam os dois', escolhasNoToque.join() === 'atacar,defender', escolhasNoToque)
  // Parte 33: o lado direito (Jogador 2) ataca e defende pelo toque
  await celular.tocarNoElemento('.justa-botao-atacar[data-jogador="2"]', 80)
  const j2AtacaNoToque = await celular.avaliar(`${J}.estado().jogadores[1].escolha`)
  await celular.tocarNoElemento('.justa-botao-defender[data-jogador="2"]', 80)
  const j2DefendeNoToque = await celular.avaliar(`${J}.estado().jogadores[1].escolha`)
  await celular.tocarNoElemento('.justa-botao-atacar[data-jogador="2"]', 80)
  conferir('no toque, o Atacar e o Defender do lado direito mudam a escolha do Jogador 2', j2AtacaNoToque === 'atacar' && j2DefendeNoToque === 'defender', { j2AtacaNoToque, j2DefendeNoToque })
  await celular.esperar(`${J}.estado().fase === 'ritmo'`, 'as notas', 6000)
  let dedosJuntos = 0
  for (let i = 0; i < 3; i++) {
    const nota = await proximaNota(celular)
    if (!nota) break
    const p1 = await centro(`button.justa-pista[data-jogador="1"][data-pista="${nota.pista}"]`)
    const p2 = await centro(`button.justa-pista[data-jogador="2"][data-pista="${nota.pista}"]`)
    const agoraJa = await proximaNota(celular)
    await pausa(Math.max(0, agoraJa.falta - 25))
    await celular.dedos('touchStart', [{ ...p1, id: 1 }, { ...p2, id: 2 }])
    await pausa(40)
    await celular.dedos('touchEnd', [])
    dedosJuntos++
    if (i === 1) await celular.print('08-celular-dois-dedos')
  }
  const forcasNoToque = await forcas(celular)
  conferir(`dois dedos juntos nas pistas (${dedosJuntos} notas): os dois ganham força`, dedosJuntos >= 2 && forcasNoToque[0] >= 2 && forcasNoToque[1] >= 2, forcasNoToque)
  const problemas = await celular.problemasNaTela()
  conferir('no celular, nada cortado nem fora da tela', problemas.foraDaTela.length === 0 && problemas.cortados.length === 0, problemas)
  await pular(celular, 'choque')
  await pausa(150)
  const choqueNoToque = await celular.avaliar(`${J}.estado().choque?.escolhas ?? null`)
  conferir('no choque do celular, o ataque do Jogador 2 (o último toque) aparece', choqueNoToque?.[1] === 'atacar', choqueNoToque)
  await celular.print('09-celular-choque')
  // Parte 39: o desenho novo continua leve no celular: 200 quadros com a CPU 4× mais lenta (o fundo e os cavaleiros
  // ficam guardados; a cada quadro só o que mexe)
  await celular.cdp.enviar('Emulation.setCPUThrottlingRate', { rate: 4 })
  const msPorQuadro = await celular.avaliar(`import('/src/telas/partida/desenhoDaJusta.js').then((m) => {
    const tela = document.querySelector('.justa-tela')
    const e = ${J}.estado()
    m.desenharJusta(tela, e, false)
    const t0 = performance.now()
    for (let i = 0; i < 200; i++) m.desenharJusta(tela, { ...e, agora: e.agora + i * 16 }, i % 2 === 0)
    return (performance.now() - t0) / 200
  })`)
  await celular.cdp.enviar('Emulation.setCPUThrottlingRate', { rate: 1 })
  conferir(`o quadro da justa leva ${msPorQuadro.toFixed(2)} ms com a CPU 4× mais lenta (o limite é 4 ms, um quarto de um quadro de 60 por segundo)`, msPorQuadro < 4, msPorQuadro)
} catch (erro) {
  console.log(`  ERRO ${erro.message}`)
  estado.falhas++
} finally {
  parar()
  await navegador.fechar()
  await vite.fechar()
}
console.log(`${estado.total - estado.falhas} de ${estado.total} conferências passaram${estado.falhas ? `; ${estado.falhas} falharam` : ''}. Prints em testes-do-navegador/justa`)
process.exit(estado.falhas ? 1 : 0)
