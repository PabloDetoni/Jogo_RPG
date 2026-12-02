// A partida online NO SITE PUBLICADO (Parte 48). Uso: npm run testar:rede:publicado
// Dois navegadores escondidos separados (como dois computadores), no endereço principal da Vercel, sem o Vite: no site o
// jogo não fica exposto para o roteiro (isso é só no npm run dev), então tudo passa pela tela, como o jogador faz.
// C (a conta TesteC) abre a partida; B (a conta TesteB) procura, acha a partida na lista da mesma rede (a Edge Function
// rede-local publicada) e pede para entrar; C aceita e começa; os dois chegam na Floresta e cada um vê o herói do outro
// no grupo; C volta com Q e os dois veem o Resumo. Por último, as páginas /dev abertas direto pelo endereço (como o F5)
// chegam no jogo (a Vercel manda tudo para o index.html) e a guarda manda o convidado de volta para "/".
// Precisa do .env.local com TESTE_CONTA_B_* e TESTE_CONTA_C_*.
import { readFileSync } from 'node:fs'
import { abrirNavegador, criarConferencias, pausa } from './ferramentasDoNavegador.mjs'

const env = Object.fromEntries(
  readFileSync('.env.local', 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
)
const SITE = `${(process.env.ENDERECO_DA_VERCEL || env.ENDERECO_DA_VERCEL || 'https://jogo-rpg-six.vercel.app').replace(/\/+$/, '')}/`
const contas = {
  B: { email: env.TESTE_CONTA_B_EMAIL, senha: env.TESTE_CONTA_B_SENHA },
  C: { email: env.TESTE_CONTA_C_EMAIL, senha: env.TESTE_CONTA_C_SENHA },
}
const pasta = 'testes-do-navegador/rede-publicado'
const navegadores = {}
const abas = {}
const fecharTudo = async () => {
  for (const n of Object.values(navegadores)) await n?.fechar().catch(() => {})
}
const { conferir, estado, parar } = criarConferencias(async () => {
  await fecharTudo()
  process.exit(1)
})
const entendi = (aba) => aba.avaliar(`(() => { for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Entendi') b.click() })()`)

async function entrar(nome) {
  const aba = abas[nome]
  await aba.abrir(SITE)
  await aba.clicar('Iniciar jogo')
  await aba.esperarTela('Login', 15000)
  const digitar = (rotulo, valor) =>
    aba.avaliar(`(() => { const l = [...document.querySelectorAll('label.campo')].find((x) => x.querySelector('span')?.textContent === ${JSON.stringify(rotulo)}); const i = l?.querySelector('input'); if (!i) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${JSON.stringify(valor)}); i.dispatchEvent(new Event('input', { bubbles: true })); return true })()`)
  await digitar('E-mail', contas[nome].email)
  await digitar('Senha', contas[nome].senha)
  await aba.clicar('Entrar')
  await aba.esperar(`!!document.querySelector('.tela-reino')`, `o Reino de ${nome}`, 30000)
  await entendi(aba)
}

async function sairDaConta(nome) {
  const aba = abas[nome]
  if (!aba) return
  try {
    await aba.cdp.enviar('Page.navigate', { url: SITE })
    await pausa(1500)
    await aba.avaliar(`([...document.querySelectorAll('button')].find((b) => b.textContent.includes('Configurações'))?.click(), true)`)
    await pausa(500)
    await aba.avaliar(`([...document.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith('Sair da conta'))?.click(), true)`)
    await pausa(1500)
  } catch {
    // o navegador já foi fechado
  }
}

async function irParaAPartidaOnline(nome) {
  const aba = abas[nome]
  await aba.clicar('Jogar')
  await aba.esperarTela('Mapa', 40000)
  await entendi(aba)
  await aba.clicar('Floresta')
  await aba.esperarTela('Tipo de partida', 40000)
  await aba.avaliar(`document.querySelector('[data-tipo="online"] button').click()`)
  await aba.esperarTela('Partida online', 40000)
  await entendi(aba)
}

const naPartida = (nome) => abas[nome].esperar(`!!document.querySelector('.tela-partida canvas') && !document.querySelector('.carregando-a-partida') && !!document.querySelector('.hud')`, `a Floresta online de ${nome}`, 60000)

try {
  console.log('1. As duas contas entram no site e vão para a Partida online')
  for (const nome of ['B', 'C']) {
    navegadores[nome] = await abrirNavegador(`rede-publicado-${nome}`, pasta)
    abas[nome] = await navegadores[nome].novaAba(nome)
  }
  await Promise.all(['B', 'C'].map(entrar))
  await Promise.all(['B', 'C'].map(irParaAPartidaOnline))
  const cartaoBeta = true
  conferir('no site, as duas contas chegam na Partida online (o cartão do tipo de partida)', cartaoBeta)

  console.log('2. C abre a partida; B acha na lista da rede do site, pede e entra')
  // (C joga com outra classe que não a do B, que só tem o Arqueiro)
  await abas.C.avaliar(`(() => { const s = document.querySelector('[data-campo="lider-online"]'); const opcao = [...s.options].find((o) => o.value !== 'arqueiro'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, opcao.value); s.dispatchEvent(new Event('change', { bubbles: true })); return opcao.value })()`)
  await pausa(300)
  await abas.C.clicar('Abrir partida')
  await abas.C.esperar(`!!document.querySelector('[data-codigo]')`, 'o código da partida', 20000)
  const codigo = await abas.C.avaliar(`document.querySelector('[data-codigo]').dataset.codigo`)
  await abas.B.clicar('Procurar partidas')
  await abas.B.esperar(`document.querySelectorAll('[data-sala]').length > 0`, 'a partida na lista da rede de B', 30000)
  const textoDaSala = await abas.B.avaliar(`document.querySelector('[data-sala]').innerText`)
  conferir(`B acha a partida de C na lista da mesma rede, no site (a Edge Function rede-local e o Realtime publicados; código ${codigo})`, /1\/3 jogadores/.test(textoDaSala), textoDaSala)
  await abas.B.print('01-lista-da-rede-no-site')
  await abas.B.avaliar(`document.querySelector('[data-sala]').click()`)
  await pausa(400)
  await abas.B.avaliar(`document.querySelector('[data-classe="arqueiro"]').click()`)
  await pausa(200)
  await abas.B.clicar('Pedir para entrar', false)
  await abas.C.esperar(`document.querySelectorAll('[data-pedido]').length > 0`, 'o pedido de B na tela de C', 20000)
  await abas.C.avaliar(`[...document.querySelector('[data-pedido]').querySelectorAll('button')].find((b) => b.textContent.trim().toLowerCase() === 'aceitar').click()`)
  await abas.B.esperar(`document.body.innerText.includes('Esperando quem abriu a partida começar')`, 'B aceito', 20000)
  conferir('C aceita o pedido: B entra na sala', true)
  await abas.C.esperar(`document.querySelectorAll('.sala-membros li').length === 2`, 'os dois na sala', 15000)
  await abas.C.clicar('Começar', false)

  console.log('3. Os dois na Floresta, cada um vendo o herói do outro')
  await Promise.all(['B', 'C'].map(naPartida))
  await pausa(4000)
  await Promise.all(['B', 'C'].map((n) => entendi(abas[n])))
  const grupos = await Promise.all(['B', 'C'].map((n) => abas[n].avaliar(`[...document.querySelectorAll('.hud-aliado .hud-aliado-nome')].map((s) => s.textContent.trim())`)))
  conferir('no site, os dois chegam na partida online; B vê o herói de C no grupo e C vê o Arqueiro de B', grupos[0].length > 0 && grupos[1].includes('Arqueiro'), grupos)
  await Promise.all(['B', 'C'].map((n) => abas[n].print(`02-partida-online-no-site-${n}`)))

  console.log('4. C volta com Q: os dois veem o Resumo')
  await abas.C.apertar('q')
  await Promise.all(['B', 'C'].map((n) => abas[n].esperarTela('Resumo', 60000)))
  const resumoDeB = await abas.B.avaliar(`document.body.innerText`)
  conferir('C volta ao Reino com Q: os dois recebem o Resumo da partida online (cada um a sua parte)', /resumo/i.test(resumoDeB), resumoDeB.slice(0, 200))
  await abas.B.print('03-resumo-no-site')

  console.log('5. As páginas /dev abertas direto pelo endereço (o mesmo que o F5)')
  await sairDaConta('B')
  for (const caminho of ['dev', 'dev/ideias/12', 'dev/atelie']) {
    await abas.B.cdp.enviar('Page.navigate', { url: `${SITE}${caminho}` })
    await pausa(1500)
    const visto = await abas.B.avaliar(`({ caminho: location.pathname, moldura: !!document.querySelector('.moldura'), texto: document.body.innerText.slice(0, 120) })`)
    await abas.B.esperar(`location.pathname === '/'`, `a volta para "/" de /${caminho}`, 8000).catch(() => {})
    const depois = await abas.B.avaliar(`location.pathname`)
    conferir(`/${caminho} aberto direto no site: o jogo abre (não dá "404"): "Página não permitida" e volta para "/"`, (visto.moldura || visto.texto.includes('Página não permitida')) && depois === '/', { visto, depois })
  }
} catch (erro) {
  console.log(`  ERRO ${erro.message}`)
  estado.falhas++
  for (const [nome, aba] of Object.entries(abas)) {
    const visto = await aba?.avaliar(`({ tela: document.querySelector('.tela .titulo')?.textContent ?? null, erros: (window.__erros ?? []).slice(-5), texto: document.body.innerText.slice(0, 200) })`).catch(() => null)
    console.log(`  (${nome} via: ${JSON.stringify(visto)})`)
    await aba?.print(`erro-${nome}`).catch(() => {})
  }
} finally {
  parar()
  for (const nome of ['B', 'C']) await sairDaConta(nome)
  await fecharTudo()
}
console.log(`${estado.total - estado.falhas} de ${estado.total} conferências passaram${estado.falhas ? `; ${estado.falhas} falharam` : ''}. Prints em ${pasta}`)
process.exit(estado.falhas ? 1 : 0)
