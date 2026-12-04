// Ferramentas dos roteiros no navegador (Fase 3 em diante): ligar o Vite, abrir um Edge (ou Chrome) escondido e
// controlar uma aba pelo protocolo de depuração (CDP): clicar, digitar, apertar teclas, mover o mouse e tirar prints.
// Não instala nada: precisa do Edge ou do Chrome no computador (ou do caminho dele na variável NAVEGADOR).
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createServer as criarServidorDeRede } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'

export const pausa = (ms) => new Promise((resolver) => setTimeout(resolver, ms))

export function acharNavegador() {
  const candidatos = [
    process.env.NAVEGADOR,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/microsoft-edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ]
  return candidatos.find((caminho) => caminho && existsSync(caminho))
}

export async function portaLivre() {
  return new Promise((resolver, rejeitar) => {
    const servidorDeRede = criarServidorDeRede()
    servidorDeRede.on('error', rejeitar)
    servidorDeRede.listen(0, '127.0.0.1', () => {
      const { port } = servidorDeRede.address()
      servidorDeRede.close(() => resolver(port))
    })
  })
}

// Contador das conferências, com o vigia que para tudo se o roteiro ficar 4 minutos sem andar
export function criarConferencias(aoTravar) {
  const estado = { total: 0, falhas: 0, ultimaAtividade: Date.now() }
  const vigia = setInterval(() => {
    if (Date.now() - estado.ultimaAtividade < 4 * 60 * 1000) return
    clearInterval(vigia)
    console.log(`\n  ERRO o roteiro ficou 4 minutos sem andar (depois de ${estado.total} conferências): parado pelo vigia`)
    aoTravar()
  }, 15000)
  return {
    estado,
    conferir(nome, condicao, detalhe) {
      estado.ultimaAtividade = Date.now()
      estado.total++
      console.log(`${condicao ? '  ok   ' : '  FALHOU'} ${nome}${detalhe !== undefined ? ' → ' + JSON.stringify(detalhe) : ''}`)
      if (!condicao) estado.falhas++
    },
    parar: () => clearInterval(vigia),
  }
}

// Liga o Vite (npm run dev) numa porta e devolve { site, fechar }
export async function ligarVite(porta) {
  const servidor = await createServer({ server: { port: porta, strictPort: false }, logLevel: 'error' })
  await servidor.listen()
  return { site: servidor.resolvedUrls.local[0], fechar: () => servidor.close() }
}

const teclas = {
  w: { key: 'w', code: 'KeyW', vk: 87 },
  a: { key: 'a', code: 'KeyA', vk: 65 },
  s: { key: 's', code: 'KeyS', vk: 83 },
  d: { key: 'd', code: 'KeyD', vk: 68 },
  e: { key: 'e', code: 'KeyE', vk: 69 },
  f: { key: 'f', code: 'KeyF', vk: 70 },
  q: { key: 'q', code: 'KeyQ', vk: 81 },
  r: { key: 'r', code: 'KeyR', vk: 82 },
  setaCima: { key: 'ArrowUp', code: 'ArrowUp', vk: 38 },
  setaBaixo: { key: 'ArrowDown', code: 'ArrowDown', vk: 40 },
  m: { key: 'm', code: 'KeyM', vk: 77 },
  tab: { key: 'Tab', code: 'Tab', vk: 9 },
  espaco: { key: ' ', code: 'Space', vk: 32 },
  esc: { key: 'Escape', code: 'Escape', vk: 27 },
  um: { key: '1', code: 'Digit1', vk: 49 },
  t: { key: 't', code: 'KeyT', vk: 84 },
  // Parte 16: a mochila da partida é o I (ou a tecla das aspas, em cima do Tab)
  i: { key: 'i', code: 'KeyI', vk: 73 },
  aspas: { key: "'", code: 'Backquote', vk: 192 },
  setaEsquerda: { key: 'ArrowLeft', code: 'ArrowLeft', vk: 37 },
  setaDireita: { key: 'ArrowRight', code: 'ArrowRight', vk: 39 },
  enter: { key: 'Enter', code: 'Enter', vk: 13, texto: String.fromCharCode(13) },
}

function conectar(urlWs) {
  const ws = new WebSocket(urlWs)
  let proximoId = 1
  const pendentes = new Map()
  ws.onmessage = (mensagem) => {
    const dados = JSON.parse(mensagem.data)
    if (dados.id && pendentes.has(dados.id)) {
      const { resolver, rejeitar } = pendentes.get(dados.id)
      pendentes.delete(dados.id)
      if (dados.error) rejeitar(new Error(JSON.stringify(dados.error)))
      else resolver(dados.result)
    }
  }
  const aberto = new Promise((resolver, rejeitar) => {
    ws.onopen = resolver
    ws.onerror = rejeitar
  })
  return {
    aberto,
    enviar(metodo, params = {}) {
      const id = proximoId++
      ws.send(JSON.stringify({ id, method: metodo, params }))
      return new Promise((resolver, rejeitar) => pendentes.set(id, { resolver, rejeitar }))
    },
  }
}

// Um navegador de verdade (processo e perfil próprios). Devolve { novaAba(rotulo), fechar() }.
export async function abrirNavegador(nome, pastaDosPrints) {
  const caminho = acharNavegador()
  if (!caminho) throw new Error('Não achei o Edge nem o Chrome. Diga onde está com a variável NAVEGADOR.')
  const porta = await portaLivre()
  const perfil = mkdtempSync(join(tmpdir(), `jogo-rpg-${nome}-`))
  const processo = spawn(
    caminho,
    [
      '--headless=new',
      `--remote-debugging-port=${porta}`,
      `--user-data-dir=${perfil}`,
      // O navegador escondido usa a placa de vídeo, para medir o FPS como num computador de verdade (TEST-005). Com
      // NAVEGADOR_GPU=0, desenha no processador (SwiftShader): funciona em qualquer máquina, mas fica bem mais lento
      // (a Floresta cai para uns 25 FPS só por causa disso)
      ...(process.env.NAVEGADOR_GPU === '0' ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] : ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=default']),
      '--no-first-run',
      '--no-default-browser-check',
      '--window-size=1366,768',
      'about:blank',
    ],
    { stdio: 'ignore' },
  )
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(`http://127.0.0.1:${porta}/json/version`)).ok) break
    } catch {
      // ainda abrindo
    }
    await pausa(150)
  }
  mkdirSync(pastaDosPrints, { recursive: true })
  return {
    async novaAba(rotulo) {
      const alvo = await (await fetch(`http://127.0.0.1:${porta}/json/new?about:blank`, { method: 'PUT' })).json()
      const cdp = conectar(alvo.webSocketDebuggerUrl)
      await cdp.aberto
      await cdp.enviar('Page.enable')
      await cdp.enviar('Runtime.enable')
      await cdp.enviar('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false })
      // Semente fixa do sorteio dos mobs e dos recursos (só vale no npm run dev; CenaArena.sementeDoSorteio): o mesmo mapa
      // em toda rodada do roteiro. SEMENTE=sorteio volta ao sorteio de verdade; SEMENTE=<número> troca a semente.
      const semente = process.env.SEMENTE === 'sorteio' ? null : Number.parseInt(process.env.SEMENTE ?? '20261121', 10)
      if (Number.isInteger(semente)) await cdp.enviar('Page.addScriptToEvaluateOnNewDocument', { source: `window.__sementeDeTeste = ${semente}` })
      return criarAba(cdp, `${nome}/${rotulo}`, pastaDosPrints)
    },
    async fechar() {
      if (process.platform === 'win32') {
        spawnSync('taskkill', ['/pid', String(processo.pid), '/T', '/F'], { stdio: 'ignore' })
        // O msedge.exe aberto às vezes só repassa para outro processo e sai na hora (com uma atualização do Edge
        // pendente): aí o taskkill pelo número não acha ninguém e o navegador escondido ficava aberto para sempre
        // (24/11: dezenas deles acumulados deixaram a máquina sem fôlego). Fecha também todo Edge com este perfil.
        const filtro = `Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -like '*${perfil}*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`
        spawnSync('powershell', ['-NoProfile', '-Command', filtro], { stdio: 'ignore' })
      } else processo.kill()
      await pausa(400)
      try {
        rmSync(perfil, { recursive: true, force: true })
      } catch {
        // o navegador às vezes demora a soltar os arquivos do perfil temporário
      }
    },
  }
}

function criarAba(cdp, nome, pastaDosPrints) {
  const aba = {
    nome,
    cdp,
    async avaliar(js) {
      const r = await cdp.enviar('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true })
      if (r.exceptionDetails) throw new Error(`erro no JS (${nome}): ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}\n${js}`)
      return r.result.value
    },
    async esperar(condicao, oQue, ms = 10000) {
      const fim = Date.now() + ms
      while (Date.now() < fim) {
        if (await aba.avaliar(`!!(${condicao})`).catch(() => false)) return true
        await pausa(80)
      }
      throw new Error(`(${nome}) cansou de esperar ${oQue}`)
    },
    // O Edge escondido não entra em tela cheia de verdade ("Document not active", Edge 157). Para os roteiros seguirem,
    // a API do navegador vira uma de mentira, em todas as páginas desta aba: o pedido só vale dentro de um clique de
    // verdade (como no navegador), fica contado em window.__telaCheia e o jogo recebe o "fullscreenchange" de sempre.
    async simularTelaCheia() {
      const script = `(() => {
        const estado = (window.__telaCheia = { pedidos: 0, noClique: 0, foraDoClique: 0, saidas: 0 })
        let elemento = null
        const avisar = () => queueMicrotask(() => document.dispatchEvent(new Event('fullscreenchange')))
        Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => elemento })
        Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, get: () => true })
        Element.prototype.requestFullscreen = function () {
          estado.pedidos++
          if (!navigator.userActivation?.isActive) {
            estado.foraDoClique++
            return Promise.reject(new TypeError('Permissions check failed'))
          }
          estado.noClique++
          elemento = this
          avisar()
          return Promise.resolve()
        }
        document.exitFullscreen = function () {
          if (!elemento) return Promise.reject(new TypeError('Document not active'))
          estado.saidas++
          elemento = null
          avisar()
          return Promise.resolve()
        }
      })()`
      await cdp.enviar('Page.addScriptToEvaluateOnNewDocument', { source: script })
      await aba.avaliar(`${script}, true`).catch(() => {})
    },
    titulo: () => aba.avaliar(`document.querySelector('.tela .titulo')?.textContent ?? ''`),
    texto: () => aba.avaliar(`document.body.innerText`),
    // A Caravana (Parte 7) aparece sempre depois de escolher o bioma: começa no início (de graça) e vai à Preparação
    async passarPelaCaravana(parada = 'Começar no início') {
      await aba.esperarTela('Caravana')
      await aba.clicar(parada, false)
      await aba.esperarTela('Preparação')
    },
    async esperarTela(titulo, ms = 10000) {
      // Parte 44: entre o Mapa e a Caravana vem a escolha do tipo de partida. Os roteiros que esperam a Caravana passam
      // por ela como antes da Parte 44: com os contratados ("com NPCs") quando há algum, senão a partida normal
      if (titulo === 'Caravana') {
        await aba.esperar(`['Caravana', 'Tipo de partida'].includes(document.querySelector('.tela .titulo')?.textContent)`, 'a Caravana ou o tipo de partida', ms)
        await aba.avaliar(`(() => {
          if (document.querySelector('.tela .titulo')?.textContent !== 'Tipo de partida') return
          const comNpcs = document.querySelector('[data-tipo="comNpcs"] button')
          ;(comNpcs && !comNpcs.disabled ? comNpcs : document.querySelector('[data-tipo="normal"] button'))?.click()
        })()`)
      }
      return aba.esperar(`document.querySelector('.tela .titulo')?.textContent === ${JSON.stringify(titulo)}`, `a tela ${titulo}`, ms)
    },
    async clicar(texto, exato = true) {
      const achou = await aba.avaliar(`(() => {
        const botoes = [...document.querySelectorAll('button')].filter(b => !b.disabled)
        const alvo = botoes.find(b => ${exato ? 'b.textContent.trim() === ' + JSON.stringify(texto) : 'b.textContent.trim().startsWith(' + JSON.stringify(texto) + ')'})
        if (!alvo) return false
        alvo.click()
        return true
      })()`)
      if (!achou) {
        // Parte 69: dentro de uma seção do Mercado, da Forja ou da Guilda, só há o "Voltar" (para o lugar); o "Voltar ao
        // Reino" aparece no lugar. Os roteiros que pedem "Voltar ao Reino" com uma seção aberta passam pelos dois
        if (texto === 'Voltar ao Reino' && (await aba.avaliar(`[...document.querySelectorAll('button.voltar-ao-lugar')].length > 0`))) {
          await aba.avaliar(`document.querySelector('button.voltar-ao-lugar').click()`)
          await pausa(250)
          return aba.clicar(texto, exato)
        }
        throw new Error(`(${nome}) não achei o botão "${texto}"`)
      }
      await pausa(180)
    },
    temBotao: (texto) => aba.avaliar(`[...document.querySelectorAll('button')].some(b => b.textContent.trim().startsWith(${JSON.stringify(texto)}))`),
    async abrir(endereco) {
      await cdp.enviar('Page.navigate', { url: 'about:blank' })
      await pausa(150)
      await cdp.enviar('Page.navigate', { url: endereco })
      await pausa(300)
      await aba.esperar(`document.readyState === 'complete' && !!document.querySelector('.moldura')`, 'a página abrir', 15000)
      await aba.avaliar(`(() => {
        if (window.__erros) return true
        window.__erros = []
        window.addEventListener('error', (e) => window.__erros.push(String(e.message)))
        const erro = console.error.bind(console)
        console.error = (...a) => { window.__erros.push(a.map(String).join(' ')); erro(...a) }
        return true
      })()`)
    },
    async tecla(nomeDaTecla, tipo) {
      const t = teclas[nomeDaTecla]
      // o Enter precisa do texto (o caractere 13) para o botão com foco receber o clique, como no teclado de verdade
      await cdp.enviar('Input.dispatchKeyEvent', { type: tipo, key: t.key, code: t.code, windowsVirtualKeyCode: t.vk, nativeVirtualKeyCode: t.vk, ...(t.texto && tipo === 'keyDown' ? { text: t.texto } : {}) })
    },
    async apertar(nomeDaTecla) {
      await aba.tecla(nomeDaTecla, 'keyDown')
      await pausa(40)
      await aba.tecla(nomeDaTecla, 'keyUp')
      await pausa(100)
    },
    async segurar(nomes, ms) {
      for (const nomeDaTecla of nomes) await aba.tecla(nomeDaTecla, 'keyDown')
      await pausa(ms)
      for (const nomeDaTecla of nomes) await aba.tecla(nomeDaTecla, 'keyUp')
      await pausa(80)
    },
    async moverMouse(x, y) {
      await cdp.enviar('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
      await pausa(50)
    },
    // botao: 'left' ou 'right' (o botão direito também dispara o "contextmenu", como no mouse de verdade)
    async clicarNaTela(x, y, botao = 'left') {
      await aba.moverMouse(x, y)
      await cdp.enviar('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: botao, buttons: botao === 'right' ? 2 : 1, clickCount: 1 })
      await pausa(30)
      await cdp.enviar('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: botao, buttons: 0, clickCount: 1 })
      await pausa(60)
    },
    // O meio de um elemento na tela (null se não existe); dentro de uma lista que rola, rola até ele aparecer
    centroDe: (seletor) =>
      aba.avaliar(`(() => {
        const e = document.querySelector(${JSON.stringify(seletor)})
        if (!e) return null
        e.scrollIntoView({ block: 'nearest', inline: 'nearest' })
        const r = e.getBoundingClientRect()
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
      })()`),
    // Clique de mouse de verdade no meio do elemento (o React recebe o mousemove, o clique e o botão direito)
    async clicarNoElemento(seletor, botao = 'left') {
      const centro = await aba.centroDe(seletor)
      if (!centro) throw new Error(`(${nome}) não achei ${seletor}`)
      await aba.clicarNaTela(centro.x, centro.y, botao)
    },
    async moverParaElemento(seletor) {
      const centro = await aba.centroDe(seletor)
      if (!centro) throw new Error(`(${nome}) não achei ${seletor}`)
      await aba.moverMouse(centro.x, centro.y)
    },
    // ---------- Celular (Parte 14): o aparelho emulado e o dedo ----------
    // Um celular deitado (paisagem) ou em pé: o tamanho da tela em px de CSS, a densidade, o toque ("pointer: coarse")
    async emularCelular({ largura, altura, densidade = 2, emPe = false }) {
      const [w, h] = emPe ? [Math.min(largura, altura), Math.max(largura, altura)] : [Math.max(largura, altura), Math.min(largura, altura)]
      await cdp.enviar('Emulation.setDeviceMetricsOverride', {
        width: w,
        height: h,
        deviceScaleFactor: densidade,
        mobile: true,
        screenWidth: w,
        screenHeight: h,
        screenOrientation: emPe ? { type: 'portraitPrimary', angle: 0 } : { type: 'landscapePrimary', angle: 90 },
      })
      await cdp.enviar('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
      await pausa(250)
    },
    // Fecha esta aba (Parte 14: a aba do celular em pé, depois de girar, não volta a desenhar)
    // (às vezes a aba travada não responde: o roteiro segue depois de 3 s)
    fechar: () => Promise.race([cdp.enviar('Page.close').catch(() => {}), pausa(3000)]),
    async voltarAoComputador() {
      await cdp.enviar('Emulation.setTouchEmulationEnabled', { enabled: false })
      await cdp.enviar('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false })
      await pausa(250)
    },
    // Dedos na tela: pontos = [{ x, y, id }]; tipo: touchStart, touchMove, touchEnd
    dedos: (tipo, pontos) => cdp.enviar('Input.dispatchTouchEvent', { type: tipo, touchPoints: pontos.map(({ x, y, id = 1 }) => ({ x, y, id, radiusX: 8, radiusY: 8, force: 1 })) }),
    // Um toque rápido (como o dedo de verdade: encosta, espera um pouco e solta)
    async tocar(x, y, ms = 60) {
      await aba.dedos('touchStart', [{ x, y }])
      await pausa(ms)
      await aba.dedos('touchEnd', [])
      await pausa(220)
    },
    async tocarNoElemento(seletor, ms = 60) {
      const centro = await aba.centroDe(seletor)
      if (!centro) throw new Error(`(${nome}) não achei ${seletor} para tocar`)
      await aba.tocar(centro.x, centro.y, ms)
    },
    // O botão pelo texto (o começo), tocado com o dedo no meio dele
    async tocarNoBotao(texto) {
      const centro = await aba.avaliar(`(() => {
        const alvo = [...document.querySelectorAll('button')].filter((b) => !b.disabled && b.offsetParent !== null).find((b) => b.textContent.trim().startsWith(${JSON.stringify(texto)}) || b.getAttribute('aria-label') === ${JSON.stringify(texto)})
        if (!alvo) return null
        alvo.scrollIntoView({ block: 'nearest', inline: 'nearest' })
        const r = alvo.getBoundingClientRect()
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
      })()`)
      if (!centro) {
        // Parte 69: o "Voltar ao Reino" com uma seção aberta passa antes pelo "Voltar" (ver clicar)
        if (texto === 'Voltar ao Reino' && (await aba.avaliar(`!!document.querySelector('button.voltar-ao-lugar')`))) {
          await aba.tocarNoElemento('button.voltar-ao-lugar')
          return aba.tocarNoBotao(texto)
        }
        throw new Error(`(${nome}) não achei o botão "${texto}" para tocar`)
      }
      await aba.tocar(centro.x, centro.y)
    },
    // Arrasta um dedo de (x0, y0) até (x1, y1) em "passos", segura "msParado" no fim e (soltar = true) solta
    async arrastarDedo(x0, y0, x1, y1, { passos = 8, msParado = 0, soltar = true, id = 1 } = {}) {
      await aba.dedos('touchStart', [{ x: x0, y: y0, id }])
      await pausa(40)
      for (let i = 1; i <= passos; i++) {
        await aba.dedos('touchMove', [{ x: x0 + ((x1 - x0) * i) / passos, y: y0 + ((y1 - y0) * i) / passos, id }])
        await pausa(25)
      }
      if (msParado) await pausa(msParado)
      if (soltar) {
        await aba.dedos('touchEnd', [])
        await pausa(150)
      }
    },
    // O que está cortado ou pequeno demais na tela agora: letras menores que 12 px, elementos com texto que saem da
    // moldura (sem uma lista que role) e textos cortados por dentro de uma caixa (sem as reticências de propósito)
    problemasNaTela: () =>
      aba.avaliar(`(() => {
        const moldura = document.querySelector('.moldura')
        if (!moldura) return { letraPequena: [], foraDaTela: [], cortados: [] }
        const caixa = moldura.getBoundingClientRect()
        const visivel = (e) => {
          const r = e.getBoundingClientRect()
          if (r.width < 1 || r.height < 1) return false
          for (let a = e; a && a !== document.body; a = a.parentElement) {
            const s = getComputedStyle(a)
            if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false
          }
          return true
        }
        const temTexto = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0)
        const rola = (e) => {
          for (let a = e.parentElement; a && a !== moldura; a = a.parentElement) {
            const s = getComputedStyle(a)
            if (/(auto|scroll)/.test(s.overflowY + s.overflowX)) return a
          }
          return null
        }
        const nomeDe = (e) => (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.') : e.tagName.toLowerCase()) + ' "' + (e.textContent || '').trim().slice(0, 30) + '"'
        const letraPequena = []
        const foraDaTela = []
        const cortados = []
        // (o desenho do mapa grande tem zoom e arrastar: o que fica fora da janela dele está fora de propósito)
        const ignorar = '.painel-dev, .painel-dev-mini, .barra-de-teste, .so-leitor, [aria-hidden="true"], .camada-do-mouse, .mapa-grande-janela'
        for (const e of moldura.querySelectorAll('*')) {
          if (e.closest(ignorar) || !temTexto(e) || !visivel(e)) continue
          const s = getComputedStyle(e)
          const tamanho = parseFloat(s.fontSize)
          if (tamanho < 11.9) letraPequena.push(nomeDe(e) + ' ' + tamanho.toFixed(1) + 'px')
          const r = e.getBoundingClientRect()
          const fora = r.left < caixa.left - 1 || r.right > caixa.right + 1 || r.top < caixa.top - 1 || r.bottom > caixa.bottom + 1
          if (fora && !rola(e)) foraDaTela.push(nomeDe(e))
          if (s.textOverflow !== 'ellipsis' && /(hidden|clip)/.test(s.overflowX + s.overflowY) && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 2)) cortados.push(nomeDe(e))
          // cortado por uma caixa em volta que esconde o que passa (e não rola)
          for (let a = e.parentElement; a && a !== moldura; a = a.parentElement) {
            const sa = getComputedStyle(a)
            if (/(auto|scroll)/.test(sa.overflowX + sa.overflowY)) break
            if (!/(hidden|clip)/.test(sa.overflowX + sa.overflowY)) continue
            const ra = a.getBoundingClientRect()
            if (r.left < ra.left - 2 || r.right > ra.right + 2 || r.top < ra.top - 2 || r.bottom > ra.bottom + 2) cortados.push(nomeDe(e) + ' (dentro de ' + nomeDe(a).split(' ')[0] + ')')
            break
          }
        }
        // encavalados: dois blocos posicionados da tela (botões, áreas, título, trilha) um em cima do outro
        const encavalados = []
        // (a dica da primeira visita fica por cima de propósito: fecha com "Entendi")
        const blocos = [...moldura.querySelectorAll('.tela > .posicionado, .tela > .area, .tela > * > .botao.posicionado')].filter((e) => !e.closest(ignorar) && !e.classList.contains('so-leitor') && !e.classList.contains('dica-da-tela') && visivel(e))
        for (let i = 0; i < blocos.length; i++) {
          for (let j = i + 1; j < blocos.length; j++) {
            const a = blocos[i]
            const b = blocos[j]
            if (a.contains(b) || b.contains(a)) continue
            const ra = a.getBoundingClientRect()
            const rb = b.getBoundingClientRect()
            const x = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left)
            const y = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top)
            if (x > 3 && y > 3) encavalados.push(nomeDe(a) + ' × ' + nomeDe(b))
          }
        }
        const unicos = (lista) => [...new Set(lista)].slice(0, 12)
        return { letraPequena: unicos(letraPequena), foraDaTela: unicos(foraDaTela), cortados: unicos(cortados), encavalados: unicos(encavalados) }
      })()`),
    async print(arquivo) {
      await aba.avaliar(`(() => { for (const p of document.querySelectorAll('.painel-dev, .painel-dev-mini')) p.style.visibility = 'hidden' })()`)
      const r = await cdp.enviar('Page.captureScreenshot', { format: 'png' })
      writeFileSync(join(pastaDosPrints, `${arquivo}.png`), Buffer.from(r.data, 'base64'))
      await aba.avaliar(`(() => { for (const p of document.querySelectorAll('.painel-dev, .painel-dev-mini')) p.style.visibility = '' })()`)
    },
  }
  return aba
}
