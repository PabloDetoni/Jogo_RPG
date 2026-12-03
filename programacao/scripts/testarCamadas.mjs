// Roteiro das telas ilustradas (Partes 60 a 64; antes, o Reino e o Mapa em camadas). Uso: npm run testar:camadas
// O clique pelo desenho: clicar no meio de cada área (o prédio, a placa, o objeto) abre o lugar certo; clicar fora
// das áreas (o castelo, a praça) não abre nada; o contorno dourado acende com o mouse em cima; o tema escuro troca
// para a imagem da noite; a imagem cobre a tela sem esticar em 1366×768 e em 1920×1080. Também a Preparação (o Líder
// no pedestal do meio, o "Vai / Fica"), o Salão (os pedestais), Mercado, Forja e Guilda (as placas abrem a ação) e a
// viagem da Caravana em camadas. Os prints vão para testes-do-navegador/camadas/.
import { resolve } from 'node:path'
import { abrirNavegador, criarConferencias, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const PASTA = resolve('testes-do-navegador', 'camadas')
const vite = await ligarVite(5201)
let navegador = null

async function desligar(codigo) {
  await navegador?.fechar()
  await vite.fechar()
  process.exit(codigo)
}
const { estado, conferir, parar } = criarConferencias(() => desligar(1))

// Pontos da imagem (1600 × 900) fora de todas as áreas: não abrem nada
const vaziosDoReino = { 'o castelo (sem clique)': [960, 200], 'a praça da fonte': [800, 560], 'o céu entre as placas': [700, 60] }
const vaziosDoMapa = { 'o mar': [40, 860] }

try {
  navegador = await abrirNavegador('camadas', PASTA)
  const aba = await navegador.novaAba('computador')
  await aba.simularTelaCheia()
  await aba.abrir(vite.site)
  await aba.esperar(`!!document.querySelector('.painel-dev select')`, 'o painel DEV', 20000)
  const irPara = (tela) =>
    aba.avaliar(`(() => {
      document.querySelectorAll('.painel-dev, .barra-de-teste, .painel-dev-mini').forEach((e) => (e.style.display = ''))
      const select = document.querySelector('.painel-dev select')
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(select, ${JSON.stringify(tela)})
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })()`)
  const pontoNaTela = (x, y) =>
    aba.avaliar(`(() => { const t = document.querySelector('.cena-ilustrada-palco').getBoundingClientRect(); return { x: t.left + t.width * ${x} / 1600, y: t.top + t.height * ${y} / 900 } })()`)
  const titulo = () => aba.titulo()
  const esconderDev = () => aba.avaliar(`document.querySelectorAll('.painel-dev, .barra-de-teste, .painel-dev-mini').forEach((e) => (e.style.display = 'none'))`)

  console.log('0. Entrar como convidado (Guerreiro)')
  await irPara('login')
  await pausa(300)
  await aba.clicar('Jogar como convidado')
  await aba.esperarTela('Narrativa inicial', 15000)
  await aba.clicar('Continuar')
  await aba.clicar('Guerreiro', false)
  await aba.clicar('Escolher Guerreiro')
  await aba.esperarTela('Reino', 15000)
  await esconderDev()

  for (const [largura, altura] of [
    [1366, 768],
    [1920, 1080],
  ]) {
    const tamanho = `${largura}×${altura}`
    console.log(`1. O Reino em ${tamanho}`)
    await aba.cdp.enviar('Emulation.setDeviceMetricsOverride', { width: largura, height: altura, deviceScaleFactor: 1, mobile: false })
    await irPara('reino')
    await pausa(900)
    const cobre = await aba.avaliar(`(() => {
      const m = document.querySelector('.moldura').getBoundingClientRect()
      const p = document.querySelector('.cena-ilustrada-palco').getBoundingClientRect()
      const img = document.querySelector('.cena-do-reino .cena-ilustrada-fundo')
      return { cobre: p.left <= m.left + 1 && p.top <= m.top + 1 && p.right >= m.right - 1 && p.bottom >= m.bottom - 1, proporcao: Math.round((p.width / p.height) * 100) / 100, carregou: img.complete && img.naturalWidth === 1600 }
    })()`)
    conferir(`${tamanho}: a imagem do Reino cobre a tela sem esticar (16:9) e carregou`, cobre.cobre && Math.abs(cobre.proporcao - 1.78) < 0.02 && cobre.carregou, cobre)
    const lugares = { guilda: 'Guilda', mercado: 'Mercado', forja: 'Forja', mochila: 'Mochila', arvores: 'Árvores de Habilidades', salaoGloria: 'Salão da Glória', jogar: 'Mapa' }
    const chegou = []
    for (const [id, tela] of Object.entries(lugares)) {
      // (o painel DEV, só do npm run dev, fica em cima da Mochila em 1920×1080: some antes de cada clique)
      await esconderDev()
      const centro = await aba.centroDe(`.area-da-cena[data-lugar="${id}"]`)
      await aba.clicarNaTela(centro.x, centro.y)
      await pausa(450)
      chegou.push(`${tela}: ${await titulo()}`)
      await aba.avaliar(`(document.fullscreenElement && document.exitFullscreen(), true)`)
      await irPara('reino')
      await pausa(500)
    }
    conferir(`${tamanho}: clicar no meio de cada área (pelo mouse, no desenho) abre o lugar certo`, chegou.every((l) => l.split(': ')[0] === l.split(': ')[1]), chegou)
    const vazios = []
    for (const [nome, [x, y]] of Object.entries(vaziosDoReino)) {
      const ponto = await pontoNaTela(x, y)
      await aba.clicarNaTela(ponto.x, ponto.y)
      await pausa(300)
      vazios.push(`${nome}: ${await titulo()}`)
    }
    conferir(`${tamanho}: clicar fora das áreas (o castelo, a praça, o céu) não abre nada`, vazios.every((l) => l.endsWith(': Reino')), vazios)
    await aba.moverParaElemento('.area-da-cena[data-lugar="mercado"]')
    await pausa(250)
    const aceso = await aba.avaliar(`({ contorno: document.querySelector('[data-contorno="mercado"]').classList.contains('contorno-aceso'), acesos: document.querySelectorAll('.contorno-aceso').length })`)
    conferir(`${tamanho}: o mouse em cima do Mercado acende só o contorno dourado dele`, aceso.contorno && aceso.acesos === 1, aceso)
    await aba.moverMouse(3, 3)
    if (largura === 1366) await aba.print('01-reino-dia')
  }

  console.log('2. O teclado: Tab passa pelas áreas e Enter abre')
  await aba.cdp.enviar('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false })
  await irPara('reino')
  await pausa(500)
  await aba.avaliar(`document.querySelector('.area-da-cena[data-lugar="guilda"]').focus()`)
  await pausa(150)
  const focado = await aba.avaliar(`({ contorno: document.querySelector('[data-contorno="guilda"]').classList.contains('contorno-aceso'), ativo: document.activeElement?.dataset.lugar })`)
  await aba.apertar('enter')
  await pausa(450)
  conferir('com o foco do teclado, o contorno acende e Enter abre a Guilda', focado.contorno && focado.ativo === 'guilda' && (await titulo()) === 'Guilda', focado)

  console.log('3. Mercado, Forja e Guilda como lugares: as placas abrem a ação; o NPC fala no balão')
  for (const [lugar, acao, aba_] of [
    ['mercado', 'vender', 'Vender'],
    ['forja', 'fabricar', 'Fabricar'],
    ['guilda', 'contratos', 'Contrato temporário'],
  ]) {
    await irPara(lugar)
    await pausa(700)
    const balao = await aba.avaliar(`!!document.querySelector('.balao-do-npc-no-lugar .npc-balao')`)
    const centro = await aba.centroDe(`.cena-do-lugar .area-da-cena[data-lugar="${acao}"]`)
    await aba.clicarNaTela(centro.x, centro.y)
    await pausa(500)
    const aberta = await aba.avaliar(`document.querySelector('[role="tab"][aria-selected="true"]')?.textContent.trim() ?? ''`)
    conferir(`${lugar}: o balão do NPC aparece no lugar e a placa ${acao.toUpperCase()} abre a aba "${aba_}"`, balao && aberta === aba_, { balao, aberta })
    if (lugar === 'mercado') await aba.print('02-mercado-aba')
  }

  console.log('4. O Mapa: os biomas e o Planalto')
  await irPara('mapa')
  await pausa(800)
  const pelaFloresta = await aba.centroDe('.area-da-cena[data-lugar="floresta"]')
  await aba.moverMouse(pelaFloresta.x, pelaFloresta.y)
  await pausa(250)
  const naFloresta = await aba.avaliar(`document.querySelector('[data-contorno="floresta"]').classList.contains('contorno-aceso')`)
  const vaziosNoMapa = []
  for (const [nome, [x, y]] of Object.entries(vaziosDoMapa)) {
    const ponto = await pontoNaTela(x, y)
    await aba.clicarNaTela(ponto.x, ponto.y)
    await pausa(300)
    vaziosNoMapa.push(`${nome}: ${await titulo()}`)
  }
  const tundra = await aba.centroDe('.area-da-cena[data-lugar="tundra"]')
  await aba.clicarNaTela(tundra.x, tundra.y)
  await pausa(300)
  const naTundra = await titulo()
  conferir('no Mapa, a Floresta acende com o mouse; o mar e a Tundra (bloqueada) não abrem nada', naFloresta && vaziosNoMapa.every((l) => l.endsWith(': Mapa')) && naTundra === 'Mapa', { naFloresta, vaziosNoMapa, naTundra })
  await aba.print('03-mapa')
  const arena = await aba.centroDe('.area-da-cena[data-lugar="arena"]')
  await aba.clicarNaTela(arena.x, arena.y)
  await pausa(300)
  const escolha = await aba.avaliar(`[...document.querySelectorAll('.escolha-da-arena button')].map((b) => b.textContent.trim())`)
  conferir('a arena do Planalto oferece a justa (2 jogadores aqui) e a partida online', escolha.includes('Justa: 2 jogadores aqui') && escolha.some((t) => t.startsWith('Partida online')), escolha)
  await aba.clicar('Fechar')

  console.log('5. O Salão: os pedestais e o pódio')
  await irPara('salaoGloria')
  await pausa(1500)
  const pedestal = await aba.centroDe('.area-da-cena[data-lugar="ouro"]')
  await aba.clicarNaTela(pedestal.x, pedestal.y)
  await pausa(600)
  const salao = await aba.avaliar(`({ pergaminho: document.querySelector('.pergaminho-do-salao h2')?.textContent ?? '', podio: document.querySelectorAll('.nome-no-podio').length })`)
  conferir('no Salão, o pedestal "Os mais ricos" abre a lista num pergaminho; o pódio tem os 3 lugares', salao.pergaminho.includes('Os mais ricos') && salao.podio === 3, salao)
  await aba.print('04-salao')
  await aba.clicar('Fechar')

  console.log('6. A Preparação no portão')
  await aba.avaliar(`[...document.querySelectorAll('.painel-dev button')].find((b) => /Contratar todas/.test(b.textContent))?.click()`)
  await pausa(300)
  await irPara('reino')
  await pausa(300)
  await aba.clicar('Jogar')
  await aba.avaliar(`(document.fullscreenElement && document.exitFullscreen(), true)`)
  await aba.clicar('Floresta')
  await aba.passarPelaCaravana()
  await pausa(600)
  const prep = await aba.avaliar(`({ herois: document.querySelectorAll('.heroi-no-pedestal').length, lider: document.querySelector('.heroi-no-pedestal.heroi-lider')?.dataset.classe, selos: document.querySelectorAll('.selo-vai').length })`)
  conferir('na Preparação, os heróis ficam nos pedestais, o Líder no do meio, e cada um dos outros tem o "Vai / Fica"', prep.herois >= 2 && prep.lider && prep.selos === prep.herois - 1, prep)
  const outro = await aba.avaliar(`[...document.querySelectorAll('.heroi-no-pedestal')].find((h) => !h.classList.contains('heroi-lider'))?.dataset.classe`)
  await aba.clicarNoElemento(`.heroi-no-pedestal[data-classe="${outro}"] .heroi-no-pedestal-botao`)
  await pausa(300)
  const novoLider = await aba.avaliar(`document.querySelector('.heroi-no-pedestal.heroi-lider')?.dataset.classe`)
  conferir('clicar noutro herói faz dele o Líder (ele vai para o pedestal do meio)', novoLider === outro, { outro, novoLider })
  await aba.print('05-preparacao')

  console.log('7. O tema escuro: a imagem da noite')
  await aba.clicar('Configurações')
  await pausa(300)
  await aba.avaliar(`[...document.querySelectorAll('[role=switch]')].find((b) => /Tema/.test(b.textContent))?.click()`)
  await pausa(200)
  await aba.apertar('esc')
  await irPara('reino')
  await pausa(900)
  const noite = await aba.avaliar(`document.querySelector('.cena-do-reino .cena-ilustrada-fundo')?.getAttribute('src') ?? ''`)
  conferir('no tema escuro, o Reino usa a imagem da noite', noite.includes('cena-reino-noite'), noite)
  await aba.print('06-reino-noite')
} catch (erro) {
  conferir(`o roteiro foi até o fim (${erro.message})`, false)
} finally {
  parar()
  console.log(`\n${estado.total - estado.falhas} de ${estado.total} conferências passaram. Prints em ${PASTA}`)
  await desligar(estado.falhas ? 1 : 0)
}
