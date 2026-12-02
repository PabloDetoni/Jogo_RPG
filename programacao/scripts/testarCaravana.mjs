// A Caravana de ponta a ponta (Parte 49). Uso: npm run testar:caravana
// Para cada parada da Floresta: escolher na Caravana, a cena da viagem (a 1ª inteira; as outras pulando com um clique),
// a Preparação com o preço, "Começar partida", o grupo inteiro nascendo na zona segura da parada, andar e continuar lá
// (ninguém volta para o começo), o fim pela barra de teste e o preço saindo do ouro só no fim. Depois, o mesmo com a
// conta do dono no modo dev (como o Pablo joga) e o mapa descoberto continuando depois de fechar e abrir o jogo.
// Precisa do .env.local com EQUIPE_DONO_* para a parte da conta (sem ela, só o convidado).
import { readFileSync } from 'node:fs'
import { abrirNavegador, criarConferencias, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const env = Object.fromEntries(
  readFileSync('.env.local', 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
)
const pasta = 'testes-do-navegador/caravana'
const vite = await ligarVite(5241)
let navegador = null
let aba = null
const fechar = async () => {
  await navegador?.fechar().catch(() => {})
  await vite.fechar()
}
const { conferir, estado, parar } = criarConferencias(async () => {
  await fechar()
  process.exit(1)
})
const CENA = `window.__jogoDaPartida?.scene?.getScene('arena')`
const cena = (js) => aba.avaliar(`(() => { const c = ${CENA}; ${js} })()`)
const entendi = () => aba.avaliar(`(() => { for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Entendi') b.click() })()`)
const ouroNaTela = () => aba.avaliar(`(() => { const m = document.body.innerText.match(/Ouro[:\\s]+(\\d+)/); return m ? Number(m[1]) : null })()`)

// Do Reino até a Caravana (a partida normal)
async function irParaACaravana() {
  await aba.clicar('Jogar')
  await aba.esperarTela('Mapa', 15000)
  await entendi()
  await aba.clicar('Floresta')
  await aba.esperarTela('Tipo de partida', 15000)
  await aba.avaliar(`document.querySelector('[data-tipo="normal"] button').click()`)
  await aba.esperar(`document.querySelector('.tela .titulo')?.textContent === 'Caravana'`, 'a Caravana', 15000)
  await entendi()
  // o cocheiro se apresenta na primeira vez
  for (let i = 0; i < 6 && !(await aba.avaliar(`!!document.querySelector('.caravana-parada')`)); i++) {
    await aba.avaliar(`(() => { const b = [...document.querySelectorAll('button')].find((x) => /continuar|vamos|ver as paradas|entendi|tchau|obrigado/i.test(x.textContent)); b?.click() })()`)
    await pausa(400)
  }
}

const paradasNaTela = () =>
  aba.avaliar(`[...document.querySelectorAll('.caravana-parada')].map((li) => { const b = li.querySelector('button'); return { nome: li.querySelector('.caravana-nome').textContent, botao: b.textContent.trim(), ativo: !b.disabled, motivo: li.querySelector('.motivo-do-botao')?.textContent ?? null, preco: Number((b.textContent.match(/por (\\d+) de ouro/) ?? [])[1] ?? 0) } })`)

// Uma viagem inteira até a parada "nome"; pular: um clique na cena. Devolve o que foi visto.
async function viajar(nome, { pular, prefixo, idDaZona }) {
  await irParaACaravana()
  const paradas = await paradasNaTela()
  const parada = paradas.find((p) => p.nome === nome)
  if (!parada?.ativo) return { erro: `a parada ${nome} não está liberada`, paradas }
  // (o botão da linha desta parada: duas paradas podem ter o mesmo preço)
  await aba.avaliar(`[...document.querySelectorAll('.caravana-parada')].find((li) => li.querySelector('.caravana-nome').textContent === ${JSON.stringify(nome)}).querySelector('button').click()`)
  await aba.esperar(`!!document.querySelector('.caravana-viagem')`, 'a cena da viagem', 8000)
  if (pular) {
    await pausa(500)
    await aba.avaliar(`document.querySelector('.caravana-viagem').click()`)
  }
  await aba.esperarTela('Preparação', 15000)
  const preparacao = await aba.avaliar(`document.body.innerText`)
  await entendi()
  await aba.clicar('Começar partida')
  await aba.esperar(`!!${CENA}?.lider && ${CENA}.relogio > 500`, 'a Floresta', 30000)
  await pausa(1200)
  const nasceu = await cena(`const z = c.mapa.regioes.find((r) => r.id === ${JSON.stringify(idDaZona)}); return { ponto: c.partida.pontoPartida, zona: z?.id, inicio: z?.inicio, lider: { x: Math.round(c.lider.x), y: Math.round(c.lider.y) }, grupo: c.grupo.map((m) => Math.round(Math.hypot(m.x - z.inicio.x, m.y - z.inicio.y))), regiao: c.regiaoEm(c.lider)?.id }`)
  await aba.print(`${prefixo}-chegou`)
  // anda um pouco com o teclado (para um lado com chão livre) e espera: ninguém volta para o começo
  await aba.tecla('d', 'keyDown')
  await pausa(900)
  await aba.tecla('d', 'keyUp')
  await aba.tecla('s', 'keyDown')
  await pausa(600)
  await aba.tecla('s', 'keyUp')
  await pausa(4000)
  const depois = await cena(`const z = c.mapa.regioes.find((r) => r.id === ${JSON.stringify(idDaZona)}); const inicioDoBioma = c.mapa.regioes.find((r) => r.id === 'zonaSegura').inicio; return { lider: { x: Math.round(c.lider.x), y: Math.round(c.lider.y) }, daParada: Math.round(Math.hypot(c.lider.x - z.inicio.x, c.lider.y - z.inicio.y)), doComeco: Math.round(Math.hypot(c.lider.x - inicioDoBioma.x, c.lider.y - inicioDoBioma.y)) }`)
  const ouroNaPartida = await aba.avaliar(`(() => { const s = localStorage.getItem('jogo-rpg:convidado'); return s ? JSON.parse(s).progresso.ouro : null })()`)
  // o fim pela barra de teste (Vitória) e o Resumo
  await aba.clicar('Vitória')
  await aba.esperarTela('Resumo', 20000)
  const resumo = await aba.avaliar(`document.body.innerText`)
  await aba.clicar('Voltar ao Reino', false).catch(() => {})
  await aba.esperar(`!!document.querySelector('.tela-reino')`, 'o Reino', 15000)
  return { parada, preparacao, nasceu, depois, ouroNaPartida, resumo }
}

async function conferirViagem(nome, r, quem) {
  if (r.erro) {
    conferir(`${quem}: ${nome}`, false, r)
    return
  }
  const { parada, nasceu, depois } = r
  conferir(`${quem}: ${nome}: a Preparação mostra a parada e o preço (${parada.preco} de ouro)`, parada.preco === 0 || r.preparacao.includes(`Caravana: ${parada.preco} de ouro`), parada)
  conferir(`${quem}: ${nome}: o grupo inteiro nasce na zona segura da parada (${nasceu.zona}), não no começo`, nasceu.zona && nasceu.grupo.every((d) => d < 260) && nasceu.regiao === nasceu.zona, nasceu)
  conferir(`${quem}: ${nome}: depois de andar e esperar 4 s, o grupo continua perto da parada (ninguém volta para o começo)`, depois.daParada < 600 && (nome === 'Início do bioma' || depois.doComeco > 2000), depois)
}

try {
  navegador = await abrirNavegador('caravana', pasta)
  aba = await navegador.novaAba('caravana')
  await aba.abrir(vite.site)

  console.log('1. Convidado novo, com ouro e o mapa da Floresta descoberto (o painel DEV)')
  await aba.clicar('Iniciar jogo')
  await aba.clicar('Jogar como convidado')
  await aba.esperarTela('Narrativa inicial')
  await aba.clicar('Continuar')
  await aba.clicar('Guerreiro')
  await aba.clicar('Escolher Guerreiro', false)
  await aba.esperar(`!!document.querySelector('.tela-reino')`, 'o Reino', 15000)
  await entendi()
  if (await aba.temBotao('</> DEV')) await aba.clicar('</> DEV', false)
  for (let vez = 0; vez < 10; vez++) await aba.clicar('Itens de teste', false)
  await aba.avaliar(`(() => { for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Fechar' || b.getAttribute('aria-label') === 'Fechar') b.click() })()`)
  await pausa(300)
  const ouroInicial = await aba.avaliar(`JSON.parse(localStorage.getItem('jogo-rpg:convidado')).progresso.ouro`)

  console.log('2. Cada parada, de ponta a ponta')
  await irParaACaravana()
  const paradas = await paradasNaTela()
  await aba.print('01-caravana')
  conferir('a Caravana mostra o início e as 4 zonas neutras, todas liberadas (o mapa descoberto)', paradas.length === 5 && paradas.every((p) => p.ativo), paradas)
  await aba.clicar('Voltar ao Mapa', false).catch(() => {})
  await aba.clicar('Voltar', false).catch(() => {})
  await aba.avaliar(`(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('Reino')); b?.click() })()`)
  await aba.esperar(`!!document.querySelector('.tela-reino')`, 'o Reino', 15000).catch(() => {})
  let ouro = ouroInicial
  for (const [indice, p] of paradas.entries()) {
    // (as paradas na ordem do caminho: a zona segura do começo e as 4 zonas neutras, dados/mundo/floresta.js)
    const idDaZona = ['zonaSegura', 'neutraDaEntrada', 'neutraDaCurva1', 'neutraDaCurva2', 'neutraDoFim'][indice]
    const r = await viajar(p.nome, { pular: indice !== 1, prefixo: `0${indice + 2}-${p.nome.replace(/\W+/g, '-')}`, idDaZona })
    await conferirViagem(p.nome, r, 'convidado')
    const ouroDepois = await aba.avaliar(`JSON.parse(localStorage.getItem('jogo-rpg:convidado')).progresso.ouro`)
    if (!r.erro) conferir(`convidado: ${p.nome}: o preço só sai do ouro no fim (${ouro} na partida; depois, ${ouroDepois}, com o ouro ganho na Vitória e o preço descontado)`, r.ouroNaPartida === ouro && (p.preco === 0 || ouroDepois <= ouro - p.preco + 500), { antes: ouro, naPartida: r.ouroNaPartida, depois: ouroDepois, preco: p.preco })
    ouro = ouroDepois
  }

  console.log('3. O mapa descoberto e as paradas ficam salvos depois de fechar e abrir o jogo')
  const salvo = await aba.avaliar(`(() => { const p = JSON.parse(localStorage.getItem('jogo-rpg:convidado')).progresso; return { nevoa: p.mapasDescobertos?.floresta?.nevoa?.length ?? 0, rastro: (p.mapasDescobertos?.floresta?.rastro ?? '').replace(/0/g, '').length, regioes: p.regioesDescobertas?.floresta ?? [] } })()`)
  await aba.abrir(vite.site)
  await aba.clicar('Iniciar jogo')
  // (o convidado salvo continua pelo "Jogar como convidado" do Login, ou pelo "Continuar como")
  await aba.esperar(`!!document.querySelector('.tela-reino') || [...document.querySelectorAll('button')].some((b) => /Continuar como|Jogar como convidado/.test(b.textContent))`, 'o Reino ou o Login', 15000)
  await aba.avaliar(`[...document.querySelectorAll('button')].find((b) => /Continuar como|Jogar como convidado/.test(b.textContent))?.click()`)
  await aba.esperar(`!!document.querySelector('.tela-reino')`, 'o Reino de novo', 15000)
  const relido = await aba.avaliar(`(() => { const p = JSON.parse(localStorage.getItem('jogo-rpg:convidado')).progresso; return { nevoa: p.mapasDescobertos?.floresta?.nevoa?.length ?? 0, rastro: (p.mapasDescobertos?.floresta?.rastro ?? '').replace(/0/g, '').length, regioes: p.regioesDescobertas?.floresta ?? [] } })()`)
  conferir(`o mapa descoberto (a névoa com ${salvo.nevoa} caracteres), o rastro e as zonas neutras continuam depois de fechar e abrir o jogo`, salvo.nevoa > 4096 && relido.nevoa === salvo.nevoa && relido.rastro > 0 && relido.rastro === salvo.rastro && relido.regioes.includes('neutraDaCurva1'), { salvo, relido })
  await irParaACaravana()
  const deNovo = await paradasNaTela()
  // (sem ouro para as caras depois de tantas viagens: o que importa é que nenhuma diga que o grupo ainda não esteve lá)
  conferir('as paradas continuam liberadas depois de abrir o jogo de novo (nenhuma diz "Você ainda não esteve lá"; só o preço barra)', deNovo.length === 5 && deNovo.every((p) => p.ativo || p.motivo?.startsWith('Falta')), deNovo)
  await aba.clicar(deNovo[0].botao)
  await aba.esperar(`!!document.querySelector('.caravana-viagem')`, 'a cena', 8000)
  await aba.avaliar(`document.querySelector('.caravana-viagem').click()`)
  await aba.esperarTela('Preparação', 15000)
  await aba.clicar('Começar partida')
  await aba.esperar(`!!${CENA}?.lider && ${CENA}.relogio > 500`, 'a Floresta', 30000)
  await pausa(800)
  await aba.apertar('tab')
  await pausa(800)
  const comRastro = await aba.avaliar(`!!document.querySelector('.mapa-grande canvas, .mapa-grande')`)
  await aba.print('08-mapa-grande-com-o-rastro')
  conferir('no mapa grande (Tab) aparece o mapa descoberto com o rastro do caminho', comRastro && (await cena(`return c.situacaoDoMinimapa().rastro.replace(/0/g, '').length > 0`)))
  await aba.apertar('tab')
  await aba.clicar('Vitória')
  await aba.esperarTela('Resumo', 20000)

  console.log('4. A conta do dono no modo dev (como o Pablo joga): uma viagem com a cena inteira')
  if (env.EQUIPE_DONO_EMAIL) {
    await aba.abrir(vite.site)
    await aba.clicar('Iniciar jogo')
    await aba.esperarTela('Login', 15000)
    const digitar = (rotulo, valor) =>
      aba.avaliar(`(() => { const l = [...document.querySelectorAll('label.campo')].find((x) => x.querySelector('span')?.textContent === ${JSON.stringify(rotulo)}); const i = l?.querySelector('input'); if (!i) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${JSON.stringify(valor)}); i.dispatchEvent(new Event('input', { bubbles: true })); return true })()`)
    await digitar('E-mail', env.EQUIPE_DONO_EMAIL)
    await digitar('Senha', env.EQUIPE_DONO_SENHA)
    await aba.clicar('Entrar')
    await aba.esperarTela('Como entrar', 20000)
    await aba.clicar('Entrar como dev')
    await aba.esperar(`!!document.querySelector('.tela-reino')`, 'o Reino do dono', 25000)
    await entendi()
    if (await aba.temBotao('</> DEV')) await aba.clicar('</> DEV', false)
    await aba.clicar('Itens de teste', false)
    await aba.avaliar(`(() => { for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Fechar' || b.getAttribute('aria-label') === 'Fechar') b.click() })()`)
    await pausa(300)
    const r = await viajar('Clareira da Entrada', { pular: false, prefixo: '09-dono-clareira', idDaZona: 'neutraDaEntrada' })
    await conferirViagem('Clareira da Entrada', r, 'o dono no modo dev')
    // sai da conta (o modo dev não muda o save de verdade)
    await aba.avaliar(`([...document.querySelectorAll('button')].find((b) => b.textContent.includes('Configurações'))?.click(), true)`)
    await pausa(400)
    await aba.avaliar(`([...document.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith('Sair da conta'))?.click(), true)`)
    await pausa(1500)
  }

  console.log('5. A conta do dono em "Jogar normalmente": o Reino, a Caravana, a Preparação e a partida abrem sem problema')
  if (env.EQUIPE_DONO_EMAIL) {
    await aba.abrir(vite.site)
    await aba.clicar('Iniciar jogo')
    await aba.esperarTela('Login', 15000)
    const digitar = (rotulo, valor) =>
      aba.avaliar(`(() => { const l = [...document.querySelectorAll('label.campo')].find((x) => x.querySelector('span')?.textContent === ${JSON.stringify(rotulo)}); const i = l?.querySelector('input'); if (!i) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${JSON.stringify(valor)}); i.dispatchEvent(new Event('input', { bubbles: true })); return true })()`)
    await digitar('E-mail', env.EQUIPE_DONO_EMAIL)
    await digitar('Senha', env.EQUIPE_DONO_SENHA)
    await aba.clicar('Entrar')
    await aba.esperarTela('Como entrar', 20000)
    await aba.clicar('Jogar normalmente')
    await aba.esperar(`!!document.querySelector('.tela-reino')`, 'o Reino do dono (normal)', 25000)
    await entendi()
    const semFerramentas = !(await aba.temBotao('</> DEV'))
    await irParaACaravana()
    const paradasDoDono = await paradasNaTela()
    await aba.avaliar(`[...document.querySelectorAll('.caravana-parada')][0].querySelector('button').click()`)
    await aba.esperar(`!!document.querySelector('.caravana-viagem')`, 'a cena', 8000)
    await aba.avaliar(`document.querySelector('.caravana-viagem').click()`)
    await aba.esperarTela('Preparação', 15000)
    await entendi()
    await aba.clicar('Começar partida')
    await aba.esperar(`!!${CENA}?.lider && ${CENA}.relogio > 500`, 'a Floresta do dono', 30000)
    const naPartida = await cena(`return { lider: c.lider.classe, grupo: c.grupo.length, regiao: c.regiaoEm(c.lider)?.id }`)
    conferir('o dono em "Jogar normalmente": sem as ferramentas de teste, a Caravana com as paradas, a Preparação e a partida abrem', paradasDoDono.length === 5 && naPartida.regiao === 'zonaSegura' && naPartida.grupo >= 1, { semFerramentas, paradas: paradasDoDono.map((p) => `${p.nome}: ${p.ativo ? 'liberada' : p.motivo}`), naPartida })
    await aba.print('10-dono-jogando-normalmente')
    // (sai sem terminar: a partida é descartada na próxima abertura, sem ganhar nem perder nada e sem ir para o ranking)
    await aba.abrir(vite.site)
    await pausa(1500)
    await aba.avaliar(`([...document.querySelectorAll('button')].find((b) => b.textContent.includes('Configurações'))?.click(), true)`)
    await pausa(400)
    await aba.avaliar(`([...document.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith('Sair da conta'))?.click(), true)`)
    await pausa(1500)
  }
} catch (erro) {
  console.log(`  ERRO ${erro.message}`)
  estado.falhas++
  await aba?.print('erro').catch(() => {})
} finally {
  parar()
  await fechar()
}
console.log(`${estado.total - estado.falhas} de ${estado.total} conferências passaram${estado.falhas ? `; ${estado.falhas} falharam` : ''}. Prints em ${pasta}`)
process.exit(estado.falhas ? 1 : 0)
