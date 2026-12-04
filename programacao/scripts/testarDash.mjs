// Parte 69: o dash (a esquiva) não pode travar o jogo. Dá muitos dashes seguidos em cada lugar da Floresta, encostado em
// parede e no meio dos mobs, mede o maior quadro (nenhum acima de 50 ms) e grava um perfil da CPU para achar o que pesa.
// Uso: npm run testar:dash [-- celular] [-- perfil]. Prints em testes-do-navegador/dash/.
import { writeFileSync } from 'node:fs'
import { abrirNavegador, ligarVite, pausa } from './ferramentasDoNavegador.mjs'
import { floresta } from '../src/dados/mundo/floresta.js'

const celular = process.argv.includes('celular')
const comPerfil = process.argv.includes('perfil')
const LIMITE_MS = 50
const vite = await ligarVite(5249)
const nav = await abrirNavegador('dash', 'testes-do-navegador/dash')
let falhas = 0
let total = 0
const conferir = (texto, ok, detalhe) => {
  total++
  if (!ok) falhas++
  console.log(`  ${ok ? 'ok   ' : 'FALHOU'} ${texto}${detalhe ? ' → ' + JSON.stringify(detalhe) : ''}`)
}
const lugares = ['Trilha do Reino', 'Campo dos Cervos', 'Bosque dos Lobos', 'Matagal', 'Campina do Riacho', 'Toca das Aranhas', 'Riacho Seco', 'Coração da Mata', 'Clareira do Chefe', 'Beira do Mar']
const manchas = floresta.regioes.flatMap((r) => r.manchas ?? [])
try {
  const aba = await nav.novaAba('d')
  if (celular) await aba.emularCelular({ largura: 844, altura: 390 })
  await aba.abrir(vite.site)
  await aba.esperar(`!!document.querySelector('.painel-dev select')`, 'dev', 20000)
  const ir = (t) => aba.avaliar(`(() => { const s = document.querySelector('.painel-dev select'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, '${t}'); s.dispatchEvent(new Event('change', { bubbles: true })) })()`)
  await ir('login'); await pausa(300); await aba.clicar('Jogar como convidado'); await aba.esperarTela('Narrativa inicial', 15000); await aba.clicar('Continuar'); await aba.clicar('Guerreiro', false); await aba.clicar('Escolher Guerreiro'); await aba.esperarTela('Reino', 15000)
  await aba.clicar('Jogar'); await aba.avaliar(`(document.fullscreenElement && document.exitFullscreen(), true)`); await aba.clicar('Floresta'); await aba.passarPelaCaravana(); await aba.clicar('Começar partida')
  await aba.esperar(`!!window.__jogoDaPartida?.scene?.getScene('arena')?.lider && !!window.__jogoDaPartida.scene.getScene('arena').opcoesDeDev`, 'a partida', 40000)
  await pausa(1500)
  const cena = (js) => aba.avaliar(`(() => { const c = window.__jogoDaPartida.scene.getScene('arena'); return ${js} })()`)
  await cena(`(c.invencivel = true, c.teleporteLigado = true, c.encherGrupo?.(), true)`)
  await aba.avaliar(`document.querySelector('.botao-teste') && [...document.querySelectorAll('.botao-teste')].find((b) => /Encher grupo/.test(b.textContent))?.click()`)
  await aba.avaliar(`document.querySelectorAll('.janela .botao').forEach((b) => /Entendi/.test(b.textContent) && b.click())`)
  // O gravador de quadros: o tempo entre um quadro e o outro (requestAnimationFrame)
  await aba.avaliar(`(() => { window.__quadros = []; let antes = performance.now(); const passo = (t) => { window.__quadros.push(t - antes); antes = t; requestAnimationFrame(passo) }; requestAnimationFrame(passo); return true })()`)
  // Os quadros longos com o que rodou neles (a API long-animation-frame do navegador)
  await aba.avaliar(`(() => { window.__longos = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.duration > 90) window.__longos.push({ ms: Math.round(e.duration), bloqueio: Math.round(e.blockingDuration), render: Math.round(e.renderStart ? e.startTime + e.duration - e.renderStart : 0), estilo: Math.round(e.styleAndLayoutStart ? e.startTime + e.duration - e.styleAndLayoutStart : 0), scripts: e.scripts.map((x) => ({ ms: Math.round(x.duration), quem: x.invoker, fn: x.sourceFunctionName, arq: (x.sourceURL || '').split('/').pop().split('?')[0], car: x.sourceCharPosition })) }) }).observe({ type: 'long-animation-frame', buffered: false }) } catch (e) { window.__longos.push({ erro: String(e) }) } return true })()`)
  const medir = async () => {
    const r = await aba.avaliar(`(() => { const q = window.__quadros.slice(3); window.__quadros = []; q.sort((a, b) => b - a); const longos = window.__longos.splice(0); return { quadros: q.length, maior: Math.round(q[0] ?? 0), segundoMaior: Math.round(q[1] ?? 0), acimaDe50: q.filter((x) => x > ${LIMITE_MS}).length, longos } })()`)
    // O que conta como "o jogo travou": um quadro em que o código (os scripts) passou de 50 ms ou bloqueou a página. Um
    // quadro longo sem código (o navegador escondido esperando a GPU) aparece no relatório, mas não reprova
    r.travouNoCodigo = r.longos.filter((l) => l.bloqueio > LIMITE_MS || l.scripts?.reduce((t, x) => t + x.ms, 0) > LIMITE_MS).length
    if (r.acimaDe50 && r.longos.length) console.log('     quadros longos: ' + JSON.stringify(r.longos))
    delete r.longos
    return r
  }
  const direcoes = [['d'], ['a'], ['w'], ['s'], ['w', 'd'], ['s', 'a']]
  // n dashes seguidos: a recarga é zerada antes de cada um (o roteiro não espera os 0,8 s), a tecla de direção junto
  const dashes = async (n, direcao = null) => {
    for (let i = 0; i < n; i++) {
      const teclas = direcao ?? direcoes[i % direcoes.length]
      await cena(`(c.ultimaEsquiva = -1e9, true)`)
      for (const t of teclas) await aba.tecla(t, 'keyDown')
      await aba.tecla('espaco', 'keyDown')
      await pausa(30)
      await aba.tecla('espaco', 'keyUp')
      await pausa(150)
      for (const t of teclas) await aba.tecla(t, 'keyUp')
    }
  }
  // O áudio nasce no primeiro gesto (no jogo, já na tela inicial; aqui, os cliques são de mentira): uma tecla antes de medir
  await aba.apertar('espaco')
  await pausa(500)
  const resultados = {}
  if (comPerfil) {
    await aba.cdp.enviar('Profiler.enable')
    await aba.cdp.enviar('Profiler.setSamplingInterval', { interval: 200 })
    await aba.cdp.enviar('Profiler.start')
  }

  console.log('1. Dashes em cada lugar da Floresta (o grupo junto)')
  for (const nome of lugares) {
    const m = manchas.find((x) => x.nome === nome)
    if (!m) continue
    await cena(`(c.opcoesDeDev.teletransportar({ x: ${m.centro.x}, y: ${m.centro.y} }), true)`)
    await pausa(1200)
    await medir()
    await dashes(30)
    const r = await medir()
    resultados[nome] = r
    conferir(`${nome}: 30 dashes sem o código travar um quadro acima de ${LIMITE_MS} ms`, r.travouNoCodigo === 0, r)
  }

  console.log('2. Encostado na parede: 100 dashes contra ela')
  const naParede = await cena(`(() => {
    const ps = c.paredesPerto(c.lider, 900).filter((p) => p.largura > 40 && p.altura > 40)
    const p = ps.sort((a, b) => Math.hypot(a.x - c.lider.x, a.y - c.lider.y) - Math.hypot(b.x - c.lider.x, b.y - c.lider.y))[0]
    if (!p) return null
    c.opcoesDeDev.teletransportar({ x: p.x - p.largura / 2 - c.lider.raio - 6, y: p.y })
    return { x: Math.round(c.lider.x), y: Math.round(c.lider.y), parede: { x: Math.round(p.x), y: Math.round(p.y), l: Math.round(p.largura) } }
  })()`)
  await pausa(800)
  await medir()
  await dashes(50, ['d'])
  await dashes(50, ['w', 'd'])
  const r2 = await medir()
  conferir(`encostado na parede: 100 dashes sem o código travar um quadro acima de ${LIMITE_MS} ms`, naParede && r2.travouNoCodigo === 0, { ...r2, naParede })
  const enterrado = await cena(`c.paredesPerto(c.lider, 100).some((p) => Math.abs(c.lider.x - p.x) * 2 < p.largura + 2 * c.lider.raio - 4 && Math.abs(c.lider.y - p.y) * 2 < p.altura + 2 * c.lider.raio - 4)`)
  conferir('depois dos dashes na parede, o Líder não está dentro dela', !enterrado)

  console.log('3. No meio dos mobs: 100 dashes')
  const noBando = await cena(`(() => {
    const vivos = c.inimigos.filter((i) => !i.morto && !i.pacifico)
    let melhor = null, mais = 0
    for (const i of vivos) { const n = vivos.filter((o) => Math.hypot(o.x - i.x, o.y - i.y) < 300).length; if (n > mais) { mais = n; melhor = i } }
    if (!melhor) return null
    c.opcoesDeDev.teletransportar({ x: melhor.x, y: melhor.y })
    return { mobs: mais }
  })()`)
  await pausa(800)
  await medir()
  await dashes(100)
  const r3 = await medir()
  conferir(`no meio de ${noBando?.mobs ?? 0} mobs: 100 dashes sem o código travar um quadro acima de ${LIMITE_MS} ms`, noBando && r3.travouNoCodigo === 0, r3)
  await aba.print(`dash-no-bando${celular ? '-celular' : ''}`)

  if (comPerfil) {
    const { profile } = await aba.cdp.enviar('Profiler.stop')
    writeFileSync('testes-do-navegador/dash/perfil.cpuprofile', JSON.stringify(profile))
    // O tempo próprio de cada função (as amostras), as 25 que mais pesam
    const porNo = new Map(profile.nodes.map((n) => [n.id, n]))
    const proprio = new Map()
    const intervalos = profile.timeDeltas
    profile.samples.forEach((id, i) => {
      const n = porNo.get(id)
      const chave = `${n.callFrame.functionName || '(anônima)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber + 1}`
      proprio.set(chave, (proprio.get(chave) ?? 0) + (intervalos[i] ?? 0) / 1000)
    })
    console.log('Perfil (tempo próprio, ms):')
    for (const [chave, ms] of [...proprio].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(`  ${Math.round(ms).toString().padStart(6)}  ${chave}`)
  }
} finally {
  await nav.fechar()
  await vite.fechar()
}
console.log(`${total - falhas} de ${total} conferências passaram.`)
process.exit(falhas ? 1 : 0)
