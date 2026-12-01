// Roteiro da partida online (Parte 45). Uso: npm run testar:rede
// Três navegadores escondidos separados (como três computadores na mesma casa), pelo Supabase Realtime de verdade:
// A = o dono (no modo dev: o save de verdade dele não muda), B = a conta TesteB, C = a conta TesteC.
// 1. A abre a partida; B procura e acha a partida na lista da rede (a Edge Function rede-local), pede para entrar;
//    A recusa; B pede de novo e A aceita.
// 2. C procura: a classe do A e a do B aparecem bloqueadas; C pede com outra e A aceita. A começa: os três na Floresta.
// 3. Combate: um mob perto dos convidados aparece na tela deles; B ataca e o mob perde vida no anfitrião; o mob morre e
//    some da tela de B; a vida do herói de B na tela de B é a que o anfitrião diz.
// 4. B cai (fecha o navegador): o herói de B sai da partida no anfitrião.
// 5. A termina a partida: C recebe a parte dele (o ouro dividido e o XP do herói dele) e o Resumo; o save de C no banco
//    muda; a partida não vai para o ranking.
// 6. Numa partida nova (A e C), A cai: C volta com o retorno forçado, sem perder nada.
// Mede a banda (bytes por segundo) de cada um. Precisa do .env.local com EQUIPE_DONO_*, TESTE_CONTA_B_* e TESTE_CONTA_C_*.
import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'
import { abrirNavegador, criarConferencias, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const env = Object.fromEntries(
  readFileSync('.env.local', 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
)
const contas = {
  A: { email: env.EQUIPE_DONO_EMAIL, senha: env.EQUIPE_DONO_SENHA, modo: 'dev' },
  B: { email: env.TESTE_CONTA_B_EMAIL, senha: env.TESTE_CONTA_B_SENHA, modo: null },
  C: { email: env.TESTE_CONTA_C_EMAIL, senha: env.TESTE_CONTA_C_SENHA, modo: null },
}
const pasta = 'testes-do-navegador/rede'
const vite = await ligarVite(5233)
const navegadores = {}
const fecharTudo = async () => {
  for (const n of Object.values(navegadores)) await n?.fechar().catch(() => {})
  await vite.fechar()
}
const { conferir, estado, parar } = criarConferencias(async () => {
  await fecharTudo()
  process.exit(1)
})
const CENA = `window.__jogoDaPartida?.scene?.getScene('arena')`
const abas = {}

// O save de uma conta no banco (para conferir o fim): o XP de cada classe e o ouro
async function saveNoBanco(conta) {
  const cliente = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } })
  const { error } = await cliente.auth.signInWithPassword({ email: conta.email, password: conta.senha })
  if (error) return null
  const { data } = await cliente.from('saves').select('progresso').maybeSingle()
  await cliente.auth.signOut({ scope: 'local' })
  const p = data?.progresso
  return p ? { ouro: p.ouro, xp: Object.fromEntries((p.personagens ?? []).map((x) => [x.classe, x.xp ?? 0])), nivel: Object.fromEntries((p.personagens ?? []).map((x) => [x.classe, x.nivel ?? 1])), classes: (p.personagens ?? []).map((x) => x.classe), lider: p.lider } : null
}

async function entrar(nome) {
  const conta = contas[nome]
  const aba = abas[nome]
  await aba.abrir(vite.site)
  await aba.clicar('Iniciar jogo')
  await aba.esperarTela('Login')
  const digitar = (rotulo, valor) =>
    aba.avaliar(`(() => { const l = [...document.querySelectorAll('label.campo')].find((x) => x.querySelector('span')?.textContent === ${JSON.stringify(rotulo)}); const i = l?.querySelector('input'); if (!i) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${JSON.stringify(valor)}); i.dispatchEvent(new Event('input', { bubbles: true })); return true })()`)
  await digitar('E-mail', conta.email)
  await digitar('Senha', conta.senha)
  await aba.clicar('Entrar')
  if (conta.modo) {
    await aba.esperarTela('Como entrar', 20000)
    await aba.clicar('Entrar como dev')
  }
  await aba.esperar(`!!document.querySelector('.tela-reino')`, `o Reino de ${nome}`, 25000)
  await aba.avaliar(`(() => { for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Entendi') b.click() })()`)
}

async function sairDaConta(nome) {
  const aba = abas[nome]
  if (!aba) return
  try {
    await aba.cdp.enviar('Page.navigate', { url: vite.site })
    await pausa(800)
    await aba.avaliar(`([...document.querySelectorAll('button')].find((b) => b.textContent.includes('Configurações'))?.click(), true)`)
    await pausa(400)
    await aba.avaliar(`([...document.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith('Sair da conta'))?.click(), true)`)
    await pausa(1200)
  } catch {
    // o navegador já foi fechado
  }
}

async function irParaAPartidaOnline(nome) {
  const aba = abas[nome]
  await aba.clicar('Jogar')
  await aba.esperarTela('Mapa')
  await aba.avaliar(`(() => { for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Entendi') b.click() })()`)
  await aba.clicar('Floresta')
  await aba.esperarTela('Tipo de partida')
  await aba.avaliar(`document.querySelector('[data-tipo="online"] button').click()`)
  await aba.esperarTela('Partida online')
  await aba.avaliar(`(() => { for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Entendi') b.click() })()`)
}

const esperarCena = (nome) => abas[nome].esperar(`!!(${CENA}?.rede && ${CENA}.lider && ${CENA}.relogio > 800)`, `a Floresta online de ${nome}`, 45000)

async function procurarEPedir(nome, classeQueNaoPode = null, jogadores = null) {
  const aba = abas[nome]
  await aba.clicar('Procurar partidas')
  // (a lista recomeça vazia a cada busca: espera a partida aparecer e continuar lá)
  await aba.esperar(`document.querySelectorAll('[data-sala]').length > 0`, `a partida na lista de ${nome}`, 20000)
  await pausa(1000)
  await aba.esperar(`document.querySelectorAll('[data-sala]').length > 0`, `a partida na lista de ${nome}`, 20000)
  // (o anúncio da partida leva um instante para chegar atualizado depois de alguém entrar)
  if (jogadores) await aba.esperar(`document.querySelector('[data-sala]')?.innerText.includes('${jogadores}/')`, `a lista com ${jogadores} jogadores`, 15000)
  await aba.avaliar(`document.querySelector('[data-sala]').click()`)
  await pausa(300)
  const textoDaSala = await aba.avaliar(`document.querySelector('[data-sala]').innerText`)
  const livres = await aba.avaliar(`[...document.querySelectorAll('[data-classe]')].filter((b) => !b.disabled).map((b) => b.dataset.classe)`)
  const bloqueadas = await aba.avaliar(`[...document.querySelectorAll('[data-classe]')].filter((b) => b.disabled).map((b) => b.dataset.classe)`)
  return { livres, bloqueadas, textoDaSala, bloqueouAQueNaoPode: classeQueNaoPode ? bloqueadas.includes(classeQueNaoPode) : null }
}

async function pedirCom(nome, classe) {
  const aba = abas[nome]
  await aba.avaliar(`document.querySelector('[data-classe="${classe}"]').click()`)
  await pausa(200)
  await aba.clicar('Pedir para entrar', false)
}

const pedidosDoAnfitriao = () => abas.A.avaliar(`[...document.querySelectorAll('[data-pedido]')].map((p) => p.innerText)`)
const responder = async (botao) => {
  await abas.A.esperar(`document.querySelectorAll('[data-pedido]').length > 0`, 'o pedido na tela do anfitrião', 15000)
  await abas.A.avaliar(`[...document.querySelector('[data-pedido]').querySelectorAll('button')].find((b) => b.textContent.trim() === ${JSON.stringify(botao)}).click()`)
  await pausa(600)
}

try {
  const antesDeC = await saveNoBanco(contas.C)
  const doB = await saveNoBanco(contas.B)
  console.log(`  (TesteB tem: ${doB?.classes.join(', ')}; TesteC tem: ${antesDeC?.classes.join(', ')})`)

  console.log('1. A abre a partida; B acha na lista da rede, pede, é recusado e depois aceito')
  for (const nome of ['A', 'B', 'C']) {
    navegadores[nome] = await abrirNavegador(`rede-${nome}`, pasta)
    abas[nome] = await navegadores[nome].novaAba(nome)
  }
  await Promise.all(['A', 'B', 'C'].map((n) => entrar(n)))
  // a TesteC só tem o Arqueiro (como a TesteB): no npm run dev, ela ganha as outras classes pelo painel DEV (só o save
  // desta conta de teste muda), para ter uma classe livre depois que a B pegar o Arqueiro
  await abas.C.avaliar(`([...document.querySelectorAll('button')].find((b) => b.textContent.startsWith('Contratar todas as classes'))?.click(), true)`)
  await pausa(1500)
  await Promise.all(['A', 'B', 'C'].map((n) => irParaAPartidaOnline(n)))
  conferir('as três contas chegam na Partida online, com o aviso "não vale para o ranking"', (await abas.B.avaliar(`document.body.innerText.includes('não vale para o ranking')`)) === true)
  const liderDoA = await abas.A.avaliar(`document.querySelector('[data-campo="lider-online"]').value`)
  await abas.A.clicar('Abrir partida')
  await abas.A.esperar(`!!document.querySelector('[data-codigo]')`, 'o código', 15000)
  const codigo = await abas.A.avaliar(`document.querySelector('[data-codigo]').dataset.codigo`)
  await abas.A.print('01-partida-aberta')
  const listaDeB = await procurarEPedir('B', liderDoA)
  conferir(`B acha a partida de A na lista das partidas da mesma rede (pela Edge Function), com o apelido, a Floresta, os jogadores e a classe ocupada (${liderDoA})`, /1\/5 jogadores/.test(listaDeB.textoDaSala) && listaDeB.textoDaSala.toLowerCase().includes(liderDoA), listaDeB)
  await abas.B.print('02-lista-de-salas')
  const classeDeB = listaDeB.livres[0]
  await pedirCom('B', classeDeB)
  await abas.A.esperar(`document.querySelectorAll('[data-pedido]').length > 0`, 'o pedido de B', 15000)
  conferir('o pedido de B aparece na tela de A, com o apelido e a classe', (await pedidosDoAnfitriao()).some((t) => t.includes('quer entrar')), await pedidosDoAnfitriao())
  await abas.A.print('03-pedido-para-entrar')
  await responder('Recusar')
  await abas.B.esperar(`document.body.innerText.includes('recusou')`, 'a recusa em B', 10000)
  conferir('A recusa: B vê "recusou" e não entra', true)
  await abas.B.clicar('Voltar às opções')
  await pausa(300)
  const denovo = await procurarEPedir('B')
  await pedirCom('B', denovo.livres.includes(classeDeB) ? classeDeB : denovo.livres[0])
  await responder('Aceitar')
  await abas.B.esperar(`document.body.innerText.includes('Esperando quem abriu a partida começar')`, 'B aceito', 10000)
  conferir('B pede de novo e A aceita: B está na partida, esperando começar', true)

  console.log('2. C vê as classes ocupadas, pede com outra e é aceito; A começa')
  const listaDeC = await procurarEPedir('C', classeDeB, 2)
  conferir(`C vê a classe de A e a de B (${classeDeB}) bloqueadas`, listaDeC.bloqueadas.includes(liderDoA) && listaDeC.bloqueadas.includes(classeDeB), listaDeC)
  const classeDeC = listaDeC.livres[0]
  if (!classeDeC) throw new Error(`a conta TesteC não tem uma classe livre (tem ${antesDeC?.classes.join(', ')})`)
  await pedirCom('C', classeDeC)
  await responder('Aceitar')
  await abas.C.esperar(`document.body.innerText.includes('Esperando quem abriu a partida começar')`, 'C aceito', 10000)
  await abas.A.esperar(`document.querySelectorAll('.sala-membros li').length === 3`, 'os três na sala', 8000)
  await abas.A.print('04-sala-com-tres')
  await abas.A.clicar('Começar', false)
  await Promise.all(['A', 'B', 'C'].map(esperarCena))
  const montagem = await Promise.all(['A', 'B', 'C'].map((n) => abas[n].avaliar(`(() => { const c = ${CENA}; return { lider: c.lider.classe, espelho: c.partida.espelho, grupo: c.grupo.length, mobs: c.inimigos.length } })()`)))
  conferir('os três na Floresta, cada um com o seu herói; só o anfitrião tem os mobs (os convidados são espelho)', montagem[0].lider === liderDoA && montagem[1].lider !== liderDoA && montagem[2].lider === classeDeC && !montagem[0].espelho && montagem[1].espelho && montagem[0].mobs > 0, montagem)

  console.log('3. Combate: o mob perto dos convidados, o ataque de B, a vida pelo anfitrião')
  await pausa(1500)
  // um lobo perto do herói de B (no mundo do anfitrião), parado para o roteiro (sem IA)
  const idDoMob = await abas.A.avaliar(`(() => {
    const c = ${CENA}
    const heroiDeB = c.grupo.find((m) => m.pelaRede && m.classe === ${JSON.stringify(montagem[1].lider)})
    const mob = c.criarMobDoMundo('lobo', 'facil', { x: heroiDeB.x + 70, y: heroiDeB.y })
    mob.atualizar = () => {}
    return mob.idNaRede
  })()`)
  await abas.B.esperar(`${CENA}.inimigos.some((i) => i.idNaRede === ${idDoMob})`, 'o lobo na tela de B', 8000)
  conferir('o mob criado perto de B aparece na tela de B (o estado do anfitrião leva só os mobs perto dos jogadores)', true)
  const vidaAntes = await abas.A.avaliar(`${CENA}.inimigos.find((i) => i.idNaRede === ${idDoMob}).vida`)
  for (let golpe = 0; golpe < 12; golpe++) {
    await abas.B.avaliar(`(() => { const c = ${CENA}; const mob = c.inimigos.find((i) => i.idNaRede === ${idDoMob}); if (!mob) return; const a = Math.atan2(mob.y - c.lider.y, mob.x - c.lider.x); c.lider.puxando = null; c.usarAtaque(c.lider, a) })()`)
    await pausa(700)
    if (!(await abas.A.avaliar(`${CENA}.inimigos.some((i) => i.idNaRede === ${idDoMob} && !i.morto)`))) break
  }
  const acoes = await abas.A.avaliar(`${CENA}.rede.situacao().contagem.acoes`)
  const vidaDepois = await abas.A.avaliar(`${CENA}.inimigos.find((i) => i.idNaRede === ${idDoMob})?.vida ?? 0`)
  conferir(`B ataca: o anfitrião recebe as ações (${acoes}) e o mob perde vida no anfitrião (${Math.round(vidaAntes)} → ${Math.round(vidaDepois)})`, acoes > 0 && vidaDepois < vidaAntes, { acoes, vidaAntes, vidaDepois })
  await abas.A.avaliar(`(() => { const c = ${CENA}; const mob = c.inimigos.find((i) => i.idNaRede === ${idDoMob}); if (mob) c.acertar(mob, 9999, c.lider, 0, c.lider) })()`)
  await abas.B.esperar(`!${CENA}.inimigos.some((i) => i.idNaRede === ${idDoMob} && !i.morto)`, 'o lobo morto na tela de B', 8000)
  conferir('o mob morre no anfitrião e some da tela de B', true)
  await abas.A.avaliar(`(() => { const c = ${CENA}; const b = c.grupo.find((m) => m.pelaRede && m.classe === ${JSON.stringify(montagem[1].lider)}); b.vida = Math.round(b.vidaMaxima * 0.4) })()`)
  await pausa(1500)
  // (o Sacerdote da IA do anfitrião pode curar B nesse meio tempo: vale a vida que o anfitrião tem agora)
  const [vidaDeB, vidaNoAnfitriao] = await Promise.all([
    abas.B.avaliar(`(() => { const l = ${CENA}.lider; return Math.round((l.vida / l.vidaMaxima) * 100) })()`),
    abas.A.avaliar(`(() => { const b = ${CENA}.grupo.find((m) => m.pelaRede && m.classe === ${JSON.stringify(montagem[1].lider)}); return Math.round((b.vida / b.vidaMaxima) * 100) })()`),
  ])
  conferir(`a vida do herói de B na tela de B vem do anfitrião (B vê ${vidaDeB}%; o anfitrião tem ${vidaNoAnfitriao}%; o Sacerdote da IA do anfitrião vai curando, e a tela de B mostra uns 150 ms atrás)`, vidaDeB < 100 && Math.abs(vidaDeB - vidaNoAnfitriao) <= 15, { vidaDeB, vidaNoAnfitriao })
  await Promise.all(['A', 'B'].map((n) => abas[n].print(`05-combate-${n}`)))
  const banda = await Promise.all(['A', 'B', 'C'].map((n) => abas[n].avaliar(`(() => { const s = ${CENA}.rede.situacao(); return { mensagens: s.contagem.enviadas, kb: Math.round(s.contagem.bytes / 102.4) / 10, segundos: Math.round(s.segundos), porSegundo: Math.round(s.contagem.bytes / Math.max(1, s.segundos)) } })()`)))
  console.log(`  (banda: anfitrião ${banda[0].porSegundo} B/s em ${banda[0].mensagens} mensagens; B ${banda[1].porSegundo} B/s; C ${banda[2].porSegundo} B/s, em uns ${banda[0].segundos} s)`)
  conferir('a banda fica pequena: menos de 5 KB por segundo de cada um (o limite de uma mensagem do Broadcast é 256 KB)', banda.every((b) => b.porSegundo < 5000), banda)

  console.log('4. B cai (fecha o navegador): o herói dele sai da partida')
  await navegadores.B.fechar()
  navegadores.B = null
  abas.B = null
  await abas.A.esperar(`!${CENA}.grupo.some((m) => m.classe === ${JSON.stringify(montagem[1].lider)})`, 'o herói de B fora da partida', 30000)
  conferir('o herói de B sai da partida no anfitrião (era do save de B)', true)

  console.log('5. A termina a partida: C recebe a parte dele no Resumo e no save')
  await abas.A.avaliar(`(() => { const c = ${CENA}; c.ganhos.ouro = 120; c.ganhos.monstros = 3; c.ganhos.xpPorClasse[${JSON.stringify(classeDeC)}] = 40; c.terminar({ como: 'retornoNormal' }) })()`)
  await abas.A.esperarTela('Resumo', 20000)
  await abas.C.esperarTela('Resumo', 20000)
  const resumoDeC = await abas.C.avaliar(`document.body.innerText`)
  conferir('C recebe o fim e vê o Resumo (com o ouro dividido: 120 / 2 jogadores = 60)', /60/.test(resumoDeC), resumoDeC.slice(0, 300))
  await abas.C.print('06-resumo-do-convidado')
  await pausa(4000)
  const depoisDeC = await saveNoBanco(contas.C)
  conferir(`o save de C no banco recebeu o XP do herói dele (${classeDeC}: nível ${antesDeC?.nivel?.[classeDeC]}, ${antesDeC?.xp[classeDeC]} de XP → nível ${depoisDeC?.nivel?.[classeDeC]}, ${depoisDeC?.xp[classeDeC]}) e o ouro`, depoisDeC && ((depoisDeC.nivel[classeDeC] ?? 1) > (antesDeC?.nivel?.[classeDeC] ?? 1) || depoisDeC.xp[classeDeC] > (antesDeC?.xp[classeDeC] ?? 0)) && depoisDeC.ouro > (antesDeC?.ouro ?? 0), { antesDeC, depoisDeC })

  console.log('6. Numa partida nova, A cai: C volta com o retorno forçado, sem perder nada')
  for (const nome of ['A', 'C']) {
    await abas[nome].clicar('Voltar ao Reino', false).catch(() => {})
    await abas[nome].esperar(`!!document.querySelector('.tela-reino')`, `o Reino de ${nome}`, 15000)
    await irParaAPartidaOnline(nome)
  }
  await abas.A.clicar('Abrir partida')
  await abas.A.esperar(`!!document.querySelector('[data-codigo]')`, 'o código novo', 15000)
  const lista2 = await procurarEPedir('C')
  await pedirCom('C', lista2.livres[0])
  await responder('Aceitar')
  await abas.C.esperar(`document.body.innerText.includes('Esperando quem abriu a partida começar')`, 'C aceito', 10000)
  await abas.A.clicar('Começar', false)
  await Promise.all(['A', 'C'].map(esperarCena))
  const ouroAntes = (await saveNoBanco(contas.C))?.ouro
  await navegadores.A.fechar()
  navegadores.A = null
  abas.A = null
  await abas.C.esperarTela('Resumo', 40000)
  const resumo2 = await abas.C.avaliar(`document.body.innerText`)
  conferir('A caiu: C volta com o retorno forçado (o Resumo)', /retorno forçado/i.test(resumo2), resumo2.slice(0, 200))
  await abas.C.print('07-anfitriao-caiu')
  await pausa(3000)
  const ouroDepois = (await saveNoBanco(contas.C))?.ouro
  conferir('sem perder nada: o ouro de C não diminuiu', ouroDepois >= ouroAntes, { ouroAntes, ouroDepois })
} catch (erro) {
  console.log(`  ERRO ${erro.message}`)
  estado.falhas++
  for (const [nome, aba] of Object.entries(abas)) {
    if (!aba) continue
    const visto = await aba.avaliar(`(() => { const s = window.__salaEmRede?.situacao ?? {}; return { tela: document.querySelector('.tela .titulo')?.textContent, fase: s.fase, papel: s.papel, procurando: s.procurando, rede: s.rede, salas: s.salas?.length, erro: s.erro, aviso: s.aviso, canais: window.__supabaseCanais?.(), presenca: JSON.stringify(window.__presencaDasSalas ?? null).slice(0, 400) } })()`).catch(() => null)
    console.log(`  (${nome} via: ${JSON.stringify(visto)})`)
  }
} finally {
  parar()
  for (const nome of ['A', 'B', 'C']) await sairDaConta(nome)
  await fecharTudo()
}
console.log(`${estado.total - estado.falhas} de ${estado.total} conferências passaram${estado.falhas ? `; ${estado.falhas} falharam` : ''}. Prints em ${pasta}`)
process.exit(estado.falhas ? 1 : 0)
