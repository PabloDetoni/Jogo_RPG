// Roteiro das janelas (Parte 42: o "Como jogar" aparecia por baixo do nome do jogo e dos botões). Uso: npm run testar:janelas
// Abre cada janela em cada tela (no tema claro, no escuro e no celular deitado) e confere, pelo elementFromPoint, que
// nada da tela vaza por cima: os pontos de dentro da janela são da própria janela, e os de fora (o alto da tela, onde
// fica o nome do jogo; o meio da borda) são da camada das janelas (o fundo escurecido), nunca de um botão da tela.
// Telas: a inicial (e as propostas, onde existem), o Login, o Reino, o Mercado, o Mapa, a Caravana, a Preparação, a
// partida (a pausa, as Configurações e o Como jogar por cima da pausa, o mapa grande, a mochila, a fuga) e a
// Administração (no modo dev da equipe). Prints em testes-do-navegador/janelas/.
import { abrirNavegador, criarConferencias, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const pasta = 'testes-do-navegador/janelas'
const vite = await ligarVite(5238)
const navegador = await abrirNavegador('janelas', pasta)
const { conferir, estado, parar } = criarConferencias(async () => {
  await navegador.fechar()
  await vite.fechar()
  process.exit(1)
})
const CENA = `window.__jogoDaPartida?.scene?.getScene('arena')`

// A janela aberta por último: os pontos de dentro dela são dela; os de fora caem na camada das janelas
async function conferirJanela(aba, rotulo, { leve = false } = {}) {
  await pausa(250)
  const r = await aba.avaliar(`(() => {
    const dialogos = [...document.querySelectorAll('[role="dialog"]')].filter((d) => d.getBoundingClientRect().width > 0)
    const d = dialogos[dialogos.length - 1]
    if (!d) return { ok: false, motivo: 'nenhuma janela aberta' }
    const b = d.getBoundingClientRect()
    const descrever = (el) => el ? ((el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : el.tagName) + ' "' + (el.textContent ?? '').trim().slice(0, 24) + '"') : null
    const dentro = []
    for (const [fx, fy] of [[0.5, 0.5], [0.5, 0.12], [0.2, 0.3], [0.8, 0.3], [0.2, 0.75], [0.8, 0.75], [0.5, 0.9]]) {
      const el = document.elementFromPoint(b.left + b.width * fx, b.top + b.height * fy)
      if (!el || !d.contains(el)) dentro.push({ fx, fy, el: descrever(el) })
    }
    const fora = []
    if (!${leve}) {
      const m = document.querySelector('.moldura').getBoundingClientRect()
      for (const [fx, fy] of [[0.5, 0.06], [0.5, 0.3], [0.03, 0.5], [0.97, 0.5]]) {
        const x = m.left + m.width * fx
        const y = m.top + m.height * fy
        if (x >= b.left && x <= b.right && y >= b.top && y <= b.bottom) continue
        const el = document.elementFromPoint(x, y)
        if (!el || !el.closest('.camada-das-janelas')) fora.push({ fx, fy, el: descrever(el) })
      }
    }
    return { ok: dentro.length === 0 && fora.length === 0, janela: d.getAttribute('aria-label'), naCamada: !!d.closest('.camada-das-janelas'), dentro, fora }
  })()`)
  conferir(`${rotulo}: "${r.janela ?? '?'}" por cima de tudo (nada da tela vaza por cima, dentro nem em volta)`, r.ok && r.naCamada, r)
  return r
}

const fecharComEsc = async (aba) => {
  await aba.apertar('esc')
  await pausa(200)
}
const entendi = (aba) => aba.avaliar(`(() => { for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Entendi') b.click() })()`)

async function janelasDaTela(aba, nomeDaTela, { comoJogar = false } = {}) {
  await entendi(aba)
  if (comoJogar) {
    await aba.clicar('Como jogar')
    await conferirJanela(aba, `${nomeDaTela} · Como jogar`)
    await fecharComEsc(aba)
  }
  if (await aba.temBotao('Configurações')) {
    await aba.clicar('Configurações', false)
    await conferirJanela(aba, `${nomeDaTela} · Configurações`)
    await fecharComEsc(aba)
  }
  // o "?" reabre a dica da tela; o "Como funciona" dela abre a janela da ajuda
  if (await aba.avaliar(`!!document.querySelector('.botao-ajuda')`)) {
    await aba.avaliar(`document.querySelector('.botao-ajuda').click()`)
    await pausa(250)
    if (!(await aba.avaliar(`!!document.querySelector('[role="dialog"]')`)) && (await aba.temBotao('Como funciona'))) await aba.clicar('Como funciona')
    // (na tela inicial, no Login e na Administração o "?" só reabre a dica: não há janela para conferir)
    if (await aba.avaliar(`!!document.querySelector('[role="dialog"]')`)) {
      await conferirJanela(aba, `${nomeDaTela} · ajuda (? e Como funciona)`)
      await fecharComEsc(aba)
    }
    await entendi(aba)
  }
}

async function trocarTema(aba) {
  await aba.clicar('Configurações', false)
  await pausa(250)
  await aba.avaliar(`(() => { for (const b of document.querySelectorAll('.janela button, .janela [role=switch], .janela input')) if (/tema|escuro|claro/i.test(b.textContent + (b.getAttribute('aria-label') ?? ''))) { b.click(); return true } })()`)
  await pausa(250)
  await fecharComEsc(aba)
}

async function rodada(aba, rotulo, { completa }) {
  console.log(`${rotulo}`)
  await aba.abrir(vite.site)
  await aba.esperar(`!!document.querySelector('.tela')`, 'a tela inicial')
  await pausa(600)
  await janelasDaTela(aba, `${rotulo} · tela inicial`, { comoJogar: true })
  await aba.clicar('Como jogar')
  await aba.print(`${rotulo}-tela-inicial-como-jogar`)
  await fecharComEsc(aba)
  // as propostas de tela inicial (Parte 41), onde existem (no ramo extra, só no npm run dev)
  for (const n of [1, 2, 3]) {
    await aba.abrir(`${vite.site}?tela-inicial=${n}`)
    await pausa(900)
    if (!(await aba.avaliar(`!!document.querySelector('.tela-inicial-proposta')`))) break
    await janelasDaTela(aba, `${rotulo} · proposta ${n}`, { comoJogar: true })
    if (n === 1) {
      await aba.clicar('Como jogar')
      await aba.print(`${rotulo}-proposta-1-como-jogar`)
      await fecharComEsc(aba)
    }
  }
  await aba.abrir(vite.site)
  await pausa(500)
  await aba.clicar('Iniciar jogo')
  await aba.esperarTela('Login')
  await janelasDaTela(aba, `${rotulo} · Login`)
  await aba.clicar('Jogar como convidado')
  const noReino = `!!document.querySelector('.tela-reino')`
  await aba.esperar(`${noReino} || document.querySelector('.tela .titulo')?.textContent === 'Narrativa inicial'`, 'o Reino ou a narrativa', 15000)
  if (!(await aba.avaliar(noReino))) {
    await aba.clicar('Continuar')
    await pausa(300)
    await janelasDaTela(aba, `${rotulo} · Seleção de classe`)
    await aba.clicar('Guerreiro')
    await aba.clicar('Escolher Guerreiro')
  }
  await aba.esperar(noReino, 'o Reino', 15000)
  await janelasDaTela(aba, `${rotulo} · Reino`)
  if (!completa) return
  await aba.clicarNoElemento('[data-lugar="mercado"]')
  await pausa(400)
  await entendi(aba)
  await pausa(200)
  await janelasDaTela(aba, `${rotulo} · Mercado`)
  await fecharComEsc(aba)
  await aba.esperar(noReino, 'o Reino de volta', 8000)
  await aba.clicar('Jogar')
  await aba.esperarTela('Mapa')
  await janelasDaTela(aba, `${rotulo} · Mapa`)
  await aba.clicar('Floresta')
  await aba.esperarTela('Caravana')
  await janelasDaTela(aba, `${rotulo} · Caravana`)
  await aba.passarPelaCaravana()
  await janelasDaTela(aba, `${rotulo} · Preparação`)
  await aba.clicar('Começar partida')
  await aba.esperar(`!!document.querySelector('.arena canvas') && !!${CENA}?.lider && ${CENA}.relogio > 300`, 'a Floresta', 30000)
  await pausa(1200)
  await entendi(aba)
  await fecharComEsc(aba) // a pausa
  await conferirJanela(aba, `${rotulo} · partida · Pausa`)
  await aba.print(`${rotulo}-partida-pausa`)
  await aba.clicar('Configurações')
  await conferirJanela(aba, `${rotulo} · partida · Configurações por cima da pausa`)
  await fecharComEsc(aba)
  await aba.clicar('Como jogar')
  await conferirJanela(aba, `${rotulo} · partida · Como jogar por cima da pausa`)
  await fecharComEsc(aba)
  await fecharComEsc(aba) // fecha a pausa
  await aba.apertar('tab')
  await conferirJanela(aba, `${rotulo} · partida · mapa grande`, { leve: true })
  await aba.apertar('tab')
  await pausa(200)
  await aba.apertar('i')
  await conferirJanela(aba, `${rotulo} · partida · mochila`, { leve: true })
  await aba.print(`${rotulo}-partida-mochila`)
  await fecharComEsc(aba)
  await aba.apertar('f')
  await conferirJanela(aba, `${rotulo} · partida · confirmar a fuga`, { leve: true })
  await fecharComEsc(aba)
}

try {
  const aba = await navegador.novaAba('computador')
  await rodada(aba, 'claro', { completa: true })
  await trocarTema(aba)
  await rodada(aba, 'escuro', { completa: true })
  // a Administração (a equipe no modo dev, pelo painel DEV)
  console.log('Administração (modo dev)')
  await aba.avaliar(`(() => { const mini = document.querySelector('.painel-dev-mini'); if (mini) mini.click() })()`)
  await pausa(300)
  if (await aba.temBotao('Virar equipe')) {
    await aba.clicar('Virar equipe', false)
    await aba.esperar(`[...document.querySelectorAll('button')].some((b) => b.textContent.includes('Entrar como dev'))`, 'Escolher o modo', 8000)
    await aba.clicar('Entrar como dev', false)
    await aba.esperar(`[...document.querySelectorAll('button')].some((b) => b.textContent.includes('Administração'))`, 'o botão da Administração', 10000)
    await aba.clicar('⚙ Administração', false)
    await aba.esperar(`!!document.querySelector('.administracao, [class*="administracao"]')`, 'a Administração', 15000)
    await pausa(800)
    await janelasDaTela(aba, 'escuro · Administração')
  }
  await aba.fechar()

  const celular = await navegador.novaAba('celular')
  await celular.emularCelular({ largura: 915, altura: 412 })
  await rodada(celular, 'celular', { completa: false })
} catch (erro) {
  console.log(`  ERRO ${erro.message}`)
  estado.falhas++
} finally {
  parar()
  await navegador.fechar()
  await vite.fechar()
}
console.log(`${estado.total - estado.falhas} de ${estado.total} conferências passaram${estado.falhas ? `; ${estado.falhas} falharam` : ''}. Prints em ${pasta}`)
process.exit(estado.falhas ? 1 : 0)
