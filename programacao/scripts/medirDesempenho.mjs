// Medir o desempenho do jogo (Parte 35, Fase Extra): sempre os mesmos números, para comparar antes e depois.
// Uso: npm run build && npm run medir:desempenho -- <rótulo>      (o rótulo vai no nome do arquivo: antes, depois...)
// Mede:
//   1. o tempo até a Tela inicial aparecer e os bytes baixados até lá, no jogo de produção (o dist, pelo vite preview),
//      3 vezes e a média;
//   2. no npm run dev, na Floresta: 10 s normais (o grupo cheio, andando), 8 s com todos os mobs juntos (com o perfil do
//      processador) e 8 s com todos juntos e o processador 4× mais lento: o FPS médio e o mínimo (por segundo), o maior
//      quadro e a memória.
// Grava testes-do-navegador/desempenho/medidas-<rótulo>.json e o perfil (.cpuprofile), e mostra as funções que mais gastam.
import { readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { preview } from 'vite'
import { abrirNavegador, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const ROTULO = process.argv[2] ?? 'medida'
const PASTA = resolve('testes-do-navegador', 'desempenho')
mkdirSync(PASTA, { recursive: true })
const CENA = `window.__jogoDaPartida.scene.getScene('arena')`
const medidas = { rotulo: ROTULO, quando: new Date().toISOString() }

// ---------- 0. O pacote (o dist do último build) ----------
function tamanhoDoPacote() {
  const pasta = resolve('dist', 'assets')
  const arquivos = readdirSync(pasta).filter((a) => a.endsWith('.js') || a.endsWith('.css'))
  const html = readFileSync(resolve('dist', 'index.html'), 'utf8')
  const iniciais = arquivos.filter((a) => html.includes(a))
  const tam = (a) => statSync(join(pasta, a)).size
  const gz = (a) => gzipSync(readFileSync(join(pasta, a))).length
  const maiores = arquivos.map((a) => ({ arquivo: a, kb: Math.round(tam(a) / 1024), gzKb: Math.round(gz(a) / 1024) })).sort((a, b) => b.kb - a.kb).slice(0, 8)
  return {
    totalJsKb: Math.round(arquivos.filter((a) => a.endsWith('.js')).reduce((s, a) => s + tam(a), 0) / 1024),
    inicialKb: Math.round(iniciais.reduce((s, a) => s + tam(a), 0) / 1024),
    inicialGzKb: Math.round(iniciais.reduce((s, a) => s + gz(a), 0) / 1024),
    iniciais,
    maiores,
  }
}

// ---------- 1. O tempo até a Tela inicial (produção) ----------
async function tempoDaTelaInicial() {
  const servidor = await preview({ preview: { port: 5231, strictPort: false }, logLevel: 'error' })
  const site = servidor.resolvedUrls.local[0]
  const nav = await abrirNavegador('medir-inicio', PASTA)
  const tempos = []
  try {
    for (let i = 0; i < 3; i++) {
      const aba = await nav.novaAba(`inicio${i}`)
      await aba.cdp.enviar('Network.enable')
      await aba.cdp.enviar('Network.setCacheDisabled', { cacheDisabled: true })
      await aba.cdp.enviar('Page.navigate', { url: site })
      await aba.esperar(`[...document.querySelectorAll('button')].some((b) => b.textContent.includes('Iniciar jogo'))`, 'a Tela inicial', 20000)
      const t = await aba.avaliar(`(() => {
        const bytes = performance.getEntriesByType('resource').reduce((s, r) => s + (r.transferSize || r.encodedBodySize || 0), 0)
        const nav = performance.getEntriesByType('navigation')[0]
        return { ms: Math.round(performance.now()), bytesKb: Math.round((bytes + (nav?.transferSize ?? 0)) / 1024) }
      })()`)
      tempos.push(t)
      await aba.fechar()
      await pausa(500)
    }
  } finally {
    await nav.fechar()
    await new Promise((r) => servidor.httpServer.close(r))
  }
  const media = (k) => Math.round(tempos.reduce((s, t) => s + t[k], 0) / tempos.length)
  return { ms: media('ms'), bytesKb: media('bytesKb'), vezes: tempos }
}

// ---------- 2. A Floresta (dev) ----------
async function aPartida(aba, site) {
  await aba.abrir(site)
  await aba.clicar('Iniciar jogo')
  await aba.esperarTela('Login')
  await aba.clicar('Jogar como convidado')
  await aba.esperar(`!!document.querySelector('.tela-reino') || document.querySelector('.tela .titulo')?.textContent === 'Narrativa inicial'`, 'o Reino', 15000)
  if (!(await aba.avaliar(`!!document.querySelector('.tela-reino')`))) {
    await aba.clicar('Continuar')
    await pausa(300)
    await aba.clicar('Mago')
    await aba.clicar('Escolher Mago')
  }
  await aba.esperar(`!!document.querySelector('.tela-reino')`, 'o Reino', 15000)
  await aba.clicar('Jogar')
  await aba.esperarTela('Mapa')
  await aba.clicar('Floresta')
  await aba.passarPelaCaravana()
  await aba.clicar('Começar partida')
  await aba.esperar(`!!${CENA}?.lider && !!${CENA}.exploracao`, 'a partida', 40000)
  await pausa(1500)
  await aba.avaliar(`(() => { for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Entendi') b.click(); const c = ${CENA}; c.invencivel = true; c.encherGrupo() })()`)
  await pausa(1000)
}

// Conta os quadros por "ms": o FPS médio, o mínimo por segundo, o maior quadro e a memória no fim
async function contar(aba, ms, durante) {
  await aba.avaliar(`(() => {
    window.__medida = { quadros: [], antes: performance.now() }
    const contar = (agora) => { const m = window.__medida; if (m.fim) return; m.quadros.push(agora - m.antes); m.antes = agora; requestAnimationFrame(contar) }
    requestAnimationFrame(contar)
  })()`)
  if (durante) await durante()
  await pausa(ms)
  return aba.avaliar(`(() => {
    const m = window.__medida; m.fim = true
    const q = m.quadros.slice(2)
    const total = q.reduce((s, x) => s + x, 0)
    // o FPS de cada segundo (para o mínimo)
    const porSegundo = []; let acc = 0, n = 0
    for (const x of q) { acc += x; n++; if (acc >= 1000) { porSegundo.push(n * 1000 / acc); acc = 0; n = 0 } }
    const c = ${CENA}
    return {
      fpsMedio: Math.round(q.length * 1000 / total),
      fpsMinimo: Math.round(Math.min(...porSegundo)),
      maiorQuadroMs: Math.round(Math.max(...q)),
      quadrosAcimaDe50ms: q.filter((x) => x > 50).length,
      memoriaMb: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1048576),
      objetosNaCena: c.children.list.length,
      ativos: c.inimigos.filter((i) => !i.morto && !i.dormindo && !i.emEspera).length,
    }
  })()`)
}

async function naFloresta() {
  const vite = await ligarVite(5232)
  const nav = await abrirNavegador('medir-floresta', PASTA)
  const resultado = {}
  try {
    const aba = await nav.novaAba('floresta')
    await aPartida(aba, vite.site)
    // a Floresta normal: o grupo andando para a direita e para baixo
    resultado.normal = await contar(aba, 10000, async () => {
      await aba.tecla('d', 'keyDown')
      await aba.tecla('s', 'keyDown')
      await pausa(1)
    })
    await aba.tecla('d', 'keyUp')
    await aba.tecla('s', 'keyUp')
    // todos os mobs juntos, com o perfil do processador
    await aba.avaliar(`(() => {
      const c = ${CENA}
      const alvo = { x: c.lider.x + 260, y: c.lider.y }
      for (const i of c.inimigos.filter((i) => !i.morto)) { i.colocarEm?.(alvo.x + (Math.random() - 0.5) * 30, alvo.y + (Math.random() - 0.5) * 30); i.dormindo = false; i.perseguindo = true; i.alvo = c.lider }
    })()`)
    await aba.cdp.enviar('Profiler.enable')
    await aba.cdp.enviar('Profiler.setSamplingInterval', { interval: 500 })
    await aba.cdp.enviar('Profiler.start')
    resultado.todosJuntos = await contar(aba, 8000)
    const { profile } = await aba.cdp.enviar('Profiler.stop')
    writeFileSync(join(PASTA, `perfil-${ROTULO}.cpuprofile`), JSON.stringify(profile))
    resultado.funcoesQueMaisGastam = resumirPerfil(profile)
    // com o processador 4× mais lento
    await aba.cdp.enviar('Emulation.setCPUThrottlingRate', { rate: 4 })
    resultado.cpu4x = await contar(aba, 8000)
    await aba.cdp.enviar('Emulation.setCPUThrottlingRate', { rate: 1 })
  } finally {
    await nav.fechar()
    await vite.fechar()
  }
  return resultado
}

// As funções com mais tempo "próprio" (sem contar as que elas chamam), em % das amostras
function resumirPerfil(perfil) {
  const porNo = new Map(perfil.nodes.map((n) => [n.id, n]))
  const contagem = new Map()
  for (const id of perfil.samples) contagem.set(id, (contagem.get(id) ?? 0) + 1)
  const porFuncao = new Map()
  for (const [id, n] of contagem) {
    const no = porNo.get(id)
    const f = no.callFrame
    const arquivo = (f.url.split('/').pop() || '(nativo)').replace(/\?.*$/, '')
    const chave = `${f.functionName || '(anônima)'} · ${arquivo}:${f.lineNumber + 1}`
    porFuncao.set(chave, (porFuncao.get(chave) ?? 0) + n)
  }
  const total = perfil.samples.length
  return [...porFuncao.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([funcao, n]) => ({ funcao, porcento: Math.round((n / total) * 1000) / 10 }))
}

medidas.pacote = tamanhoDoPacote()
console.log('Pacote:', medidas.pacote.inicialKb, 'KB iniciais (', medidas.pacote.inicialGzKb, 'KB gzip ), total JS', medidas.pacote.totalJsKb, 'KB')
// (a Floresta antes: o vite preview deixa o processo no modo de produção, e o npm run dev depois dele perde o modo dev)
medidas.floresta = await naFloresta()
medidas.telaInicial = await tempoDaTelaInicial()
console.log('Tela inicial (produção):', medidas.telaInicial.ms, 'ms,', medidas.telaInicial.bytesKb, 'KB baixados')
for (const caso of ['normal', 'todosJuntos', 'cpu4x']) console.log(caso, JSON.stringify(medidas.floresta[caso]))
console.log('As funções que mais gastam (todos juntos):')
for (const f of medidas.floresta.funcoesQueMaisGastam.slice(0, 15)) console.log(`  ${String(f.porcento).padStart(5)}%  ${f.funcao}`)
writeFileSync(join(PASTA, `medidas-${ROTULO}.json`), JSON.stringify(medidas, null, 2))
console.log(`Gravado em ${join(PASTA, `medidas-${ROTULO}.json`)}`)
process.exit(0)
