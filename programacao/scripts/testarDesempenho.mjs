// Roteiro da Parte 26 (trava de segurança do desempenho): com as ferramentas de dev, junta TODOS os mobs da Floresta num
// ponto perto do grupo e mede. O jogo não pode travar: o FPS pode cair, mas os quadros continuam vindo (o maior
// intervalo entre dois quadros fica abaixo de 1 s) e a tela responde (o HUD do React atualiza e um clique chega). Mede
// no computador, com o processador 4× mais lento e no celular emulado. Confere também o teto de mobs ativos e o modo
// leve ligando sozinho. Uso: npm run testar:desempenho (liga o Vite e um Edge escondido).
import { abrirNavegador, criarConferencias, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const CENA = `window.__jogoDaPartida.scene.getScene('arena')`
const vite = await ligarVite(5214)
const navegador = await abrirNavegador('desempenho', 'testes-do-navegador/desempenho')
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
  await pausa(1500)
  // (o convidado que já existe neste navegador vai direto ao Reino)
  if ((await aba.titulo()) !== 'Reino') {
    await aba.esperarTela('Narrativa inicial')
    await aba.clicar('Continuar')
    await pausa(300)
    await aba.clicar('Mago')
    await aba.clicar('Escolher Mago')
  }
  await aba.esperarTela('Reino')
  await aba.clicar('Jogar')
  await aba.esperarTela('Mapa')
  await aba.clicar('Floresta')
  await aba.passarPelaCaravana()
  await aba.clicar('Começar partida')
  await aba.esperar(`!!${CENA}?.lider && !!${CENA}.exploracao`, 'a partida', 40000)
  await pausa(1500)
}

// Junta todos os mobs vivos num ponto a 260 px do Líder (todos acordam e perseguem) e mede por "ms"
async function juntarEMedir(aba, nome, ms = 5000) {
  const juntou = await aba.avaliar(`(() => {
    const c = ${CENA}
    c.invencivel = true
    c.encherGrupo?.()
    const alvo = { x: c.lider.x + 260, y: c.lider.y }
    const vivos = c.inimigos.filter((i) => !i.morto)
    for (const i of vivos) { i.colocarEm?.(alvo.x + (Math.random() - 0.5) * 30, alvo.y + (Math.random() - 0.5) * 30); i.dormindo = false; i.perseguindo = true; i.alvo = c.lider }
    window.__medida = { quadros: 0, maior: 0, antes: performance.now(), cliques: 0 }
    const contar = (agora) => { const m = window.__medida; if (!m.fim) { m.maior = Math.max(m.maior, agora - m.antes); m.antes = agora; m.quadros++; requestAnimationFrame(contar) } }
    requestAnimationFrame(contar)
    return vivos.length
  })()`)
  const inicio = Date.now()
  await pausa(ms)
  const medida = await aba.avaliar(`(() => { const m = window.__medida; m.fim = true; const c = ${CENA}; return { quadros: m.quadros, maior: Math.round(m.maior), ativos: c.inimigos.filter((i) => !i.morto && !i.dormindo && !i.emEspera).length, emEspera: c.mobsEmEspera ?? 0, fps: Math.round(c.game.loop.actualFps) } })()`)
  const segundos = (Date.now() - inicio) / 1000
  const fpsMedio = Math.round(medida.quadros / segundos)
  console.log(`  ${nome}: ${juntou} mobs juntos · ${fpsMedio} FPS em média · o maior quadro ${medida.maior} ms · ativos ${medida.ativos} (${medida.emEspera} esperando)`)
  return { juntou, fpsMedio, ...medida }
}

try {
  console.log('1. Computador: todos os mobs da Floresta juntos perto do grupo')
  const aba = await navegador.novaAba('aba1')
  await aba.cdp.enviar('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false })
  await aPartida(aba)
  const normal = await juntarEMedir(aba, 'computador')
  conferir('com todos os mobs juntos, o jogo não trava (quadros vindo, nenhum quadro de 1 s)', normal.quadros > 30 && normal.maior < 1000, normal)
  conferir('só os mais perto ficam ativos (o teto de 25 mobs; o resto espera a vez)', normal.ativos <= 25 && normal.emEspera > 0, normal)
  await aba.print('01-todos-juntos')
  // o HUD continua atualizando (a ponte manda a situação 8 vezes por segundo)
  const tempoAntes = await aba.avaliar(`document.querySelector('.hud-numeros .hud-linha')?.textContent ?? ''`)
  await pausa(1500)
  const tempoDepois = await aba.avaliar(`document.querySelector('.hud-numeros .hud-linha')?.textContent ?? ''`)
  conferir('o HUD continua atualizando (o relógio da partida anda)', tempoAntes !== tempoDepois, { tempoAntes: tempoAntes.slice(0, 40), tempoDepois: tempoDepois.slice(0, 40) })

  console.log('2. O processador 4× mais lento')
  await aba.cdp.enviar('Emulation.setCPUThrottlingRate', { rate: 4 })
  const lento = await juntarEMedir(aba, 'CPU 4× mais lenta')
  conferir('com o processador 4× mais lento, continua sem travar', lento.quadros > 10 && lento.maior < 1000, lento)
  await pausa(5000)
  const leve = await aba.avaliar(`Boolean(${CENA}.ponte?.modoLeve)`)
  conferir('com o FPS baixo por alguns segundos, o modo leve liga sozinho (também no computador)', leve || lento.fpsMedio >= 40, { leve, fps: lento.fpsMedio })
  await aba.print('02-cpu-lenta')
  await aba.cdp.enviar('Emulation.setCPUThrottlingRate', { rate: 1 })

  console.log('3. Celular emulado (Pixel 7 deitado)')
  const erros = await aba.avaliar(`window.__erros ?? []`)
  conferir('nenhum erro no console', erros.length === 0, erros.slice(0, 3))
  // (o convidado joga numa aba só: a do computador fecha antes)
  await aba.fechar()
  await pausa(1500)
  const cel = await navegador.novaAba('celular')
  await cel.emularCelular({ largura: 915, altura: 412, densidade: 2 })
  await aPartida(cel)
  const celular = await juntarEMedir(cel, 'celular')
  conferir('no celular emulado, com todos os mobs juntos, o jogo não trava', celular.quadros > 20 && celular.maior < 1000, celular)
  await cel.print('03-celular')
} catch (erro) {
  conferir(`o roteiro chegou ao fim (${erro.message})`, false)
} finally {
  parar()
  console.log(`\n${estado.total - estado.falhas} de ${estado.total} conferências passaram${estado.falhas ? `; ${estado.falhas} falharam` : ''}.`)
  await navegador.fechar()
  await vite.fechar()
  process.exit(estado.falhas ? 1 : 0)
}
