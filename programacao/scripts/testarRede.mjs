// Roteiro da partida online (Partes 45 e 47). Uso: npm run testar:rede
// Três navegadores escondidos separados (como três computadores na mesma casa), pelo Supabase Realtime de verdade:
// A = o dono (no modo dev: o save de verdade dele não muda), B = a conta TesteB num CELULAR emulado (Pixel 7 deitado,
// com os controles de toque), C = a conta TesteC.
// 1. A abre a partida; B procura e acha a partida na lista da rede (a Edge Function rede-local), pede para entrar;
//    A recusa; B pede de novo e A aceita.
// 2. C procura: a classe do A e a do B aparecem bloqueadas; C pede com outra e A aceita. A começa: os três na Floresta.
// 3. O celular (Parte 47): B anda com o joystick e ataca com o botão de toque; o anfitrião vê e executa.
// 4. Combate: um mob perto dos convidados aparece na tela deles; B ataca e o mob perde vida no anfitrião; o mob morre e
//    some da tela de B; a vida do herói de B na tela de B é a que o anfitrião diz. A banda de cada um.
// 5. Os golpes dos mobs animados na tela do convidado (Parte 47): o aviso e o bote do lobo, a mira e o tiro da aranha.
// 6. Os itens do chão (Parte 47): B pega um item (vai para a mochila da partida dele); B e C pedem o mesmo item juntos e
//    só um leva.
// 7. Desmaio (Parte 47): B desmaia, vê a contagem e é levantado; B desmaia de novo, assiste e troca de jogador com o Tab;
//    B sai com a parte dele (a prévia com a taxa; o save dele no banco com o ouro, o XP e o item; o save de C não muda;
//    C vê o aviso; a partida continua).
// 8. C desmaia, assiste, a Pedra leva o herói dele e ele escolhe "Assistir até o fim". O anfitrião desmaia, assiste e
//    sai (o aviso de que a partida acaba para todos): C, que assistia, recebe o Resumo e a parte dele no save.
// 9. Numa partida nova (A, B e C): B cai (fecha o navegador) e o herói dele sai; depois A cai: C volta com o retorno
//    forçado, sem perder nada.
// Precisa do .env.local com EQUIPE_DONO_*, TESTE_CONTA_B_* e TESTE_CONTA_C_*.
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
  B: { email: env.TESTE_CONTA_B_EMAIL, senha: env.TESTE_CONTA_B_SENHA, modo: null, celular: { largura: 915, altura: 412, densidade: 2 } },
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

// O save de uma conta no banco (para conferir o fim): o XP e o nível de cada classe, o ouro e a Mochila do Reino
async function saveNoBanco(conta) {
  const cliente = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } })
  const { error } = await cliente.auth.signInWithPassword({ email: conta.email, password: conta.senha })
  if (error) return null
  const { data } = await cliente.from('saves').select('progresso').maybeSingle()
  await cliente.auth.signOut({ scope: 'local' })
  const p = data?.progresso
  if (!p) return null
  return {
    ouro: p.ouro,
    xp: Object.fromEntries((p.personagens ?? []).map((x) => [x.classe, x.xp ?? 0])),
    nivel: Object.fromEntries((p.personagens ?? []).map((x) => [x.classe, x.nivel ?? 1])),
    classes: (p.personagens ?? []).map((x) => x.classe),
    mochila: Object.fromEntries((p.mochila ?? []).map((i) => [i.id, i.quantidade])),
  }
}
// o XP total de uma classe (o nível também conta: subir de nível zera o XP do nível)
const subiu = (antes, depois, classe) => (depois?.nivel?.[classe] ?? 1) > (antes?.nivel?.[classe] ?? 1) || (depois?.xp?.[classe] ?? 0) > (antes?.xp?.[classe] ?? 0)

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

async function voltarAoReino(nome) {
  await abas[nome].clicar('Voltar ao Reino', false).catch(() => {})
  await abas[nome].esperar(`!!document.querySelector('.tela-reino')`, `o Reino de ${nome}`, 15000)
}

const esperarCena = (nome) => abas[nome].esperar(`!!(${CENA}?.rede && ${CENA}.lider && ${CENA}.relogio > 800)`, `a Floresta online de ${nome}`, 45000)
const naCena = (nome, js) => abas[nome].avaliar(`(() => { const c = ${CENA}; ${js} })()`)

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
const clicarEm = (nome, seletor) => abas[nome].avaliar(`(() => { const b = document.querySelector(${JSON.stringify(seletor)}); if (!b || b.disabled) return false; b.click(); return true })()`)

async function abrirOsNavegadores(nomes) {
  for (const nome of nomes) {
    navegadores[nome] = await abrirNavegador(`rede-${nome}`, pasta)
    abas[nome] = await navegadores[nome].novaAba(nome)
    // (o celular é emulado antes de abrir a página: o Edge escondido trava o print com a emulação trocada depois)
    if (contas[nome].celular) {
      await abas[nome].simularTelaCheia()
      await abas[nome].emularCelular(contas[nome].celular)
    }
  }
}

// a sala com os três e a partida começada; devolve as classes
async function montarASala({ primeira }) {
  const liderDoA = await abas.A.avaliar(`document.querySelector('[data-campo="lider-online"]').value`)
  await abas.A.clicar('Abrir partida')
  await abas.A.esperar(`!!document.querySelector('[data-codigo]')`, 'o código', 15000)
  await abas.A.print('01-partida-aberta')
  const listaDeB = await procurarEPedir('B', liderDoA)
  if (primeira) {
    conferir(`B (no celular) acha a partida de A na lista das partidas da mesma rede (pela Edge Function), com o apelido, a Floresta, os jogadores (1/3: no máximo 3 por sala) e a classe ocupada (${liderDoA})`, /1\/3 jogadores/.test(listaDeB.textoDaSala) && listaDeB.textoDaSala.toLowerCase().includes(liderDoA), listaDeB)
    await abas.B.print('02-lista-de-salas-no-celular')
  }
  const classeDeB = listaDeB.livres[0]
  await pedirCom('B', classeDeB)
  await abas.A.esperar(`document.querySelectorAll('[data-pedido]').length > 0`, 'o pedido de B', 15000)
  if (primeira) {
    conferir('o pedido de B aparece na tela de A, com o apelido e a classe', (await pedidosDoAnfitriao()).some((t) => t.includes('quer entrar')), await pedidosDoAnfitriao())
    await abas.A.print('03-pedido-para-entrar')
    await responder('Recusar')
    await abas.B.esperar(`document.body.innerText.includes('recusou')`, 'a recusa em B', 10000)
    conferir('A recusa: B vê "recusou" e não entra', true)
    await abas.B.clicar('Voltar às opções')
    await pausa(300)
    const denovo = await procurarEPedir('B')
    await pedirCom('B', denovo.livres.includes(classeDeB) ? classeDeB : denovo.livres[0])
  }
  await responder('Aceitar')
  await abas.B.esperar(`document.body.innerText.includes('Esperando quem abriu a partida começar')`, 'B aceito', 10000)
  if (primeira) conferir('B pede de novo e A aceita: B está na partida, esperando começar', true)
  const listaDeC = await procurarEPedir('C', classeDeB, 2)
  if (primeira) conferir(`C vê a classe de A e a de B (${classeDeB}) bloqueadas`, listaDeC.bloqueadas.includes(liderDoA) && listaDeC.bloqueadas.includes(classeDeB), listaDeC)
  const classeDeC = listaDeC.livres[0]
  if (!classeDeC) throw new Error('a conta TesteC não tem uma classe livre')
  await pedirCom('C', classeDeC)
  await responder('Aceitar')
  await abas.C.esperar(`document.body.innerText.includes('Esperando quem abriu a partida começar')`, 'C aceito', 10000)
  await abas.A.esperar(`document.querySelectorAll('.sala-membros li').length === 3`, 'os três na sala', 8000)
  if (primeira) await abas.A.print('04-sala-com-tres')
  await abas.A.clicar('Começar', false)
  await Promise.all(['A', 'B', 'C'].map(esperarCena))
  return { liderDoA, classeDeB, classeDeC }
}

// o herói de uma classe no anfitrião
const heroiNoA = (classe) => `c.grupo.find((m) => m.classe === ${JSON.stringify(classe)})`

try {
  const antesDeC = await saveNoBanco(contas.C)
  const antesDeB = await saveNoBanco(contas.B)
  console.log(`  (TesteB tem: ${antesDeB?.classes.join(', ')}; TesteC tem: ${antesDeC?.classes.join(', ')})`)

  console.log('1 e 2. A abre a partida; B (no celular) acha na lista da rede, é recusado e aceito; C vê as classes ocupadas; A começa')
  await abrirOsNavegadores(['A', 'B', 'C'])
  await Promise.all(['A', 'B', 'C'].map((n) => entrar(n)))
  // a TesteC só tem o Arqueiro (como a TesteB): no npm run dev, ela ganha as outras classes pelo painel DEV (só o save
  // desta conta de teste muda), para ter uma classe livre depois que a B pegar o Arqueiro
  await abas.C.avaliar(`([...document.querySelectorAll('button')].find((b) => b.textContent.startsWith('Contratar todas as classes'))?.click(), true)`)
  await pausa(1500)
  await Promise.all(['A', 'B', 'C'].map((n) => irParaAPartidaOnline(n)))
  const cartao = await abas.B.avaliar(`document.body.innerText.includes('não vale para o ranking')`)
  conferir('as três contas chegam na Partida online, com o aviso "não vale para o ranking"', cartao === true)
  const { liderDoA, classeDeB, classeDeC } = await montarASala({ primeira: true })
  const montagem = await Promise.all(['A', 'B', 'C'].map((n) => naCena(n, `return { lider: c.lider.classe, espelho: c.partida.espelho, grupo: c.grupo.length, mobs: c.inimigos.length }`)))
  conferir('os três na Floresta, cada um com o seu herói; só o anfitrião tem os mobs (os convidados são espelho)', montagem[0].lider === liderDoA && montagem[1].lider === classeDeB && montagem[2].lider === classeDeC && !montagem[0].espelho && montagem[1].espelho && montagem[0].mobs > 0, montagem)

  console.log('3. O celular: B anda com o joystick e ataca com o botão de toque')
  await pausa(1500)
  const controles = await abas.B.avaliar(`({ toque: document.documentElement.dataset.toque ?? document.querySelector('.moldura')?.dataset.toque ?? null, joystick: !!document.querySelector('.toque-joystick-zona'), ataque: !!document.querySelector('.toque-ataque') })`)
  conferir('no celular, a partida online tem os controles de toque (o joystick e o ataque)', controles.joystick && controles.ataque, controles)
  const antesDoJoystick = await naCena('A', `const b = ${heroiNoA(classeDeB)}; return { x: b.x, y: b.y }`)
  const zona = await abas.B.avaliar(`(() => { const r = document.querySelector('.toque-joystick-zona').getBoundingClientRect(); return { x: r.x + r.width * 0.4, y: r.y + r.height * 0.6 } })()`)
  await abas.B.arrastarDedo(zona.x, zona.y, zona.x + 70, zona.y, { msParado: 1200, soltar: false })
  await abas.B.print('05-celular-joystick')
  await abas.B.dedos('touchEnd', [])
  await pausa(800)
  const depoisDoJoystick = await naCena('A', `const b = ${heroiNoA(classeDeB)}; return { x: b.x, y: b.y }`)
  conferir(`B arrasta o joystick para a direita: o anfitrião vê o herói de B andar (${Math.round(antesDoJoystick.x)} → ${Math.round(depoisDoJoystick.x)})`, depoisDoJoystick.x - antesDoJoystick.x > 40, { antesDoJoystick, depoisDoJoystick })
  const acoesAntes = await naCena('A', `return c.rede.situacao().contagem.acoes`)
  // (o Arqueiro: segurar puxa e soltar atira; as outras classes atacam no toque)
  const centro = await abas.B.centroDe('.toque-ataque')
  await abas.B.dedos('touchStart', [{ x: centro.x, y: centro.y, id: 2 }])
  await pausa(600)
  await abas.B.dedos('touchEnd', [])
  await abas.A.esperar(`${CENA}.rede.situacao().contagem.acoes > ${acoesAntes}`, 'o ataque de toque de B no anfitrião', 5000).catch(() => {})
  const acoesDepois = await naCena('A', `return c.rede.situacao().contagem.acoes`)
  conferir('B ataca pelo botão de toque: o anfitrião recebe e executa a ação', acoesDepois > acoesAntes, { acoesAntes, acoesDepois })

  console.log('4. Combate: o mob perto dos convidados, o ataque de B, a vida pelo anfitrião')
  // um lobo perto do herói de B (no mundo do anfitrião), parado para o roteiro (sem IA)
  const idDoMob = await naCena('A', `const b = ${heroiNoA(classeDeB)}; const mob = c.criarMobDoMundo('lobo', 'facil', { x: b.x + 70, y: b.y }); mob.atualizar = () => {}; return mob.idNaRede`)
  await abas.B.esperar(`${CENA}.inimigos.some((i) => i.idNaRede === ${idDoMob})`, 'o lobo na tela de B', 8000)
  conferir('o mob criado perto de B aparece na tela de B (o estado do anfitrião leva só os mobs perto dos jogadores)', true)
  const vidaAntes = await naCena('A', `return c.inimigos.find((i) => i.idNaRede === ${idDoMob}).vida`)
  for (let golpe = 0; golpe < 12; golpe++) {
    await naCena('B', `const mob = c.inimigos.find((i) => i.idNaRede === ${idDoMob}); if (!mob) return; const a = Math.atan2(mob.y - c.lider.y, mob.x - c.lider.x); c.lider.puxando = null; c.usarAtaque(c.lider, a)`)
    await pausa(700)
    if (!(await naCena('A', `return c.inimigos.some((i) => i.idNaRede === ${idDoMob} && !i.morto)`))) break
  }
  const acoes = await naCena('A', `return c.rede.situacao().contagem.acoes`)
  const vidaDepois = await naCena('A', `return c.inimigos.find((i) => i.idNaRede === ${idDoMob})?.vida ?? 0`)
  conferir(`B ataca: o anfitrião recebe as ações (${acoes}) e o mob perde vida no anfitrião (${Math.round(vidaAntes)} → ${Math.round(vidaDepois)})`, acoes > 0 && vidaDepois < vidaAntes, { acoes, vidaAntes, vidaDepois })
  await naCena('A', `const mob = c.inimigos.find((i) => i.idNaRede === ${idDoMob}); if (mob) c.acertar(mob, 9999, c.lider, 0, c.lider)`)
  await abas.B.esperar(`!${CENA}.inimigos.some((i) => i.idNaRede === ${idDoMob} && !i.morto)`, 'o lobo morto na tela de B', 8000)
  conferir('o mob morre no anfitrião e some da tela de B', true)
  await naCena('A', `const b = ${heroiNoA(classeDeB)}; b.vida = Math.round(b.vidaMaxima * 0.4)`)
  await pausa(1500)
  // (o Sacerdote da IA do anfitrião pode curar B nesse meio tempo: vale a vida que o anfitrião tem agora)
  const [vidaDeB, vidaNoAnfitriao] = await Promise.all([naCena('B', `return Math.round((c.lider.vida / c.lider.vidaMaxima) * 100)`), naCena('A', `const b = ${heroiNoA(classeDeB)}; return Math.round((b.vida / b.vidaMaxima) * 100)`)])
  conferir(`a vida do herói de B na tela de B vem do anfitrião (B vê ${vidaDeB}%; o anfitrião tem ${vidaNoAnfitriao}%)`, vidaDeB < 100 && Math.abs(vidaDeB - vidaNoAnfitriao) <= 15, { vidaDeB, vidaNoAnfitriao })
  await Promise.all(['A', 'B'].map((n) => abas[n].print(`06-combate-${n}`)))
  const banda = await Promise.all(['A', 'B', 'C'].map((n) => naCena(n, `const s = c.rede.situacao(); return { mensagens: s.contagem.enviadas, porSegundo: Math.round(s.contagem.bytes / Math.max(1, s.segundos)), mensagensPorSegundo: Math.round((s.contagem.enviadas / Math.max(1, s.segundos)) * 10) / 10 }`)))
  const contadas = Math.round(banda.reduce((soma, b) => soma + b.mensagensPorSegundo, 0) * 3 * 10) / 10
  console.log(`  (banda: anfitrião ${banda[0].porSegundo} B/s e ${banda[0].mensagensPorSegundo} mensagens/s; B ${banda[1].porSegundo} B/s e ${banda[1].mensagensPorSegundo}/s; C ${banda[2].porSegundo} B/s e ${banda[2].mensagensPorSegundo}/s → o projeto conta ~${contadas} mensagens/s (cada envio conta 1 + 2 recebidas))`)
  conferir(`a banda com 3 jogadores cabe no plano grátis: ~${contadas} mensagens por segundo contadas (o limite é 100) e menos de 5 KB/s de cada um`, contadas < 100 && banda.every((b) => b.porSegundo < 5000), banda)

  console.log('5. Os golpes dos mobs animados na tela de B')
  const idDoLobo = await naCena('A', `const b = ${heroiNoA(classeDeB)}; const mob = c.criarMobDoMundo('lobo', 'facil', { x: b.x + 90, y: b.y + 20 }); mob.atualizar = () => {}; mob.config = { ...mob.config, dano: 1 }; return mob.idNaRede`)
  await abas.B.esperar(`${CENA}.inimigos.some((i) => i.idNaRede === ${idDoLobo})`, 'o lobo dos golpes na tela de B', 8000)
  const golpesAntes = await naCena('B', `return c.rede.situacao().contagem.golpesVistos`)
  await naCena('A', `const mob = c.inimigos.find((i) => i.idNaRede === ${idDoLobo}); mob.alvo = ${heroiNoA(classeDeB)}; mob.avisar(c.agora)`)
  await abas.B.esperar(`${CENA}.inimigos.find((i) => i.idNaRede === ${idDoLobo})?.estado === 'avisando'`, 'o aviso do lobo na tela de B', 5000)
  await abas.B.print('07-golpe-aviso-no-convidado')
  conferir('o lobo avisa o golpe no anfitrião: na tela de B ele pisca e encolhe (o aviso), olhando para o herói de B', true)
  await naCena('A', `const mob = c.inimigos.find((i) => i.idNaRede === ${idDoLobo}); mob.darBote(c.agora)`)
  await abas.B.esperar(`${CENA}.inimigos.find((i) => i.idNaRede === ${idDoLobo})?.estado === 'bote'`, 'o bote do lobo na tela de B', 5000)
  conferir('o bote do lobo também aparece animado na tela de B', true)
  const idDaAranha = await naCena('A', `const b = ${heroiNoA(classeDeB)}; const mob = c.criarMobDoMundo('aranha', 'facil', { x: b.x - 160, y: b.y }); mob.atualizar = () => {}; mob.config = { ...mob.config, dano: 1 }; return mob.idNaRede`)
  await abas.B.esperar(`${CENA}.inimigos.some((i) => i.idNaRede === ${idDaAranha})`, 'a aranha na tela de B', 8000)
  await naCena('A', `const mob = c.inimigos.find((i) => i.idNaRede === ${idDaAranha}); mob.alvo = ${heroiNoA(classeDeB)}; mob.mirar(c.agora)`)
  await abas.B.esperar(`${CENA}.inimigos.find((i) => i.idNaRede === ${idDaAranha})?.estado === 'mirando'`, 'a mira da aranha na tela de B', 5000)
  const tirosAntes = await naCena('B', `return c.rede.situacao().contagem.tirosNaTela`)
  await naCena('A', `const mob = c.inimigos.find((i) => i.idNaRede === ${idDaAranha}); mob.atirar(c.agora)`)
  await abas.B.esperar(`${CENA}.rede.situacao().contagem.golpesVistos >= ${golpesAntes + 4}`, 'os quatro golpes na tela de B', 5000).catch(() => {})
  const tiroNaTela = await naCena('B', `return { projeteis: c.rede.situacao().contagem.tirosNaTela, golpes: c.rede.situacao().contagem.golpesVistos }`)
  await abas.B.print('08-tiro-da-aranha-no-convidado')
  conferir(`a aranha mira e atira: na tela de B aparece o tiro (${tirosAntes} → ${tiroNaTela.projeteis} tiros; ${tiroNaTela.golpes - golpesAntes} golpes repetidos)`, tiroNaTela.golpes - golpesAntes >= 4 && tiroNaTela.projeteis > tirosAntes, tiroNaTela)
  await naCena('A', `for (const id of [${idDoLobo}, ${idDaAranha}]) { const mob = c.inimigos.find((i) => i.idNaRede === id); if (mob) c.acertar(mob, 9999, c.lider, 0, c.lider) }`)
  await pausa(800)

  console.log('6. Os itens do chão: B pega; B e C pedem o mesmo item e só um leva')
  // (um item do mapa, colocado no pé do herói de B no anfitrião)
  const itemDoTeste = await naCena('A', `const b = ${heroiNoA(classeDeB)}; const modelo = c.itensNoChao.find((i) => i.item?.tipo === 'recurso')?.item ?? c.itensNoChao[0]?.item; if (!modelo) return null; c.soltarItem(modelo, 1, { x: b.x + 10, y: b.y }); return { id: modelo.id, nome: modelo.nome }`)
  if (!itemDoTeste) throw new Error('o anfitrião não tem nenhum item no chão para copiar')
  await abas.B.esperar(`${CENA}.itensNoChao.some((i) => i.pelaRede && i.item.id === ${JSON.stringify(itemDoTeste.id)} && Math.hypot(i.x - ${CENA}.lider.x, i.y - ${CENA}.lider.y) < 80)`, 'o item no chão na tela de B', 8000)
  const naMochilaAntes = await naCena('B', `return c.mochila.itens.filter((i) => i.id === ${JSON.stringify(itemDoTeste.id)}).reduce((s, i) => s + i.quantidade, 0)`)
  await naCena('B', `c.coletar(c.agora)`)
  await abas.B.esperar(`${CENA}.rede.situacao().contagem.pegos > 0`, 'o item na mochila de B', 6000).catch(() => {})
  const pegoPorB = await naCena('B', `return { pegos: c.rede.situacao().contagem.pegos, naMochila: c.mochila.itens.filter((i) => i.id === ${JSON.stringify(itemDoTeste.id)}).reduce((s, i) => s + i.quantidade, 0), coletados: { ...c.ganhos.coletados } }`)
  conferir(`B aperta E perto do item: o anfitrião confere e o item (${itemDoTeste.nome}) vai para a mochila da partida de B (${naMochilaAntes} → ${pegoPorB.naMochila})`, pegoPorB.pegos >= 1 && pegoPorB.naMochila === naMochilaAntes + 1, pegoPorB)
  // C chega perto de B (aos poucos: o anfitrião confere cada passo) e os dois pedem o mesmo item ao mesmo tempo
  for (let passo = 0; passo < 60; passo++) {
    const longe = await naCena('C', `const b = c.grupo.find((m) => m.classe === ${JSON.stringify(classeDeB)}); if (!b) return 0; const d = Math.hypot(b.x - c.lider.x, b.y - c.lider.y); if (d < 70) return d; c.lider.colocarEm(c.lider.x + ((b.x - c.lider.x) / d) * Math.min(25, d - 60), c.lider.y + ((b.y - c.lider.y) / d) * Math.min(25, d - 60)); return d`)
    if (longe < 70) break
    await pausa(120)
  }
  await pausa(1200)
  const meio = await naCena('A', `const b = ${heroiNoA(classeDeB)}; const cc = ${heroiNoA(classeDeC)}; const modelo = c.itensNoChao.find((i) => i.item?.tipo === 'recurso')?.item ?? c.itensNoChao[0]?.item; const ponto = { x: (b.x + cc.x) / 2, y: (b.y + cc.y) / 2 }; const antes = c.itensNoChao.length; c.soltarItem(modelo, 1, ponto); const novo = c.itensNoChao[c.itensNoChao.length - 1]; return { distancia: Math.hypot(b.x - cc.x, b.y - cc.y), id: modelo.id, x: novo.x, y: novo.y, antes }`)
  const perto = (nome) => abas[nome].esperar(`${CENA}.itensNoChao.some((i) => i.pelaRede && Math.hypot(i.x - ${meio.x}, i.y - ${meio.y}) < 4 && Math.hypot(i.x - ${CENA}.lider.x, i.y - ${CENA}.lider.y) < 80)`, `o item do meio perto de ${nome}`, 8000)
  await Promise.all([perto('B'), perto('C')])
  const [pegosB, pegosC] = await Promise.all(['B', 'C'].map((n) => naCena(n, `return c.rede.situacao().contagem.pegos`)))
  // (os dois pedem este item, mesmo com outro do mapa mais perto: é o E de cada um no mesmo instante)
  await Promise.all(['B', 'C'].map((n) => naCena(n, `const item = c.itensNoChao.find((i) => i.pelaRede && Math.hypot(i.x - ${meio.x}, i.y - ${meio.y}) < 4); c.rede.pedirParaPegar(item, c.agora)`)))
  await pausa(2500)
  const corrida = await Promise.all(['B', 'C'].map((n) => naCena(n, `const s = c.rede.situacao().contagem; return { pegos: s.pegos, recusados: s.recusados }`)))
  const levaram = (corrida[0].pegos > pegosB ? 1 : 0) + (corrida[1].pegos > pegosC ? 1 : 0)
  const noChaoDoA = await naCena('A', `return c.itensNoChao.some((i) => Math.abs(i.x - ${meio.x}) < 2 && Math.abs(i.y - ${meio.y}) < 2)`)
  conferir(`B e C pedem o mesmo item juntos: só um leva (o anfitrião confere quem pediu primeiro; o outro ouve "Outro jogador pegou primeiro") e o item sai do chão`, levaram === 1 && !noChaoDoA, { meio, corrida, levaram, noChaoDoA })

  console.log('7. B desmaia e é levantado; desmaia de novo, assiste e troca; sai com a parte dele')
  // (os mobs perto do grupo dormem: a área fica limpa para levantar)
  await naCena('A', `for (const i of c.inimigos) if (Math.hypot(i.x - c.lider.x, i.y - c.lider.y) < 900) c.matarInimigo(i)`)
  await naCena('A', `c.derrubar(${heroiNoA(classeDeB)})`)
  await abas.B.esperar(`!!document.querySelector('[data-desmaio="esperando"]')`, 'a contagem na tela de B', 6000)
  const contagemDeB = await abas.B.avaliar(`document.querySelector('[data-desmaio="esperando"]').innerText`)
  conferir('B desmaia: vê a contagem grande ("Esperando alguém te levantar: N s"), "Assistir" e "Sair com a minha parte"', /Esperando alguém te levantar: \d+ s/.test(contagemDeB) && /assistir/i.test(contagemDeB) && /sair com a minha parte/i.test(contagemDeB), contagemDeB)
  await abas.B.print('09-desmaio-no-celular')
  // A vai até B e fica parado do lado: levanta em 5 s (a regra de sempre)
  await naCena('A', `const b = ${heroiNoA(classeDeB)}; c.lider.colocarEm(b.x + 34, b.y); c.lider.parar()`)
  await abas.B.esperar(`!${CENA}.lider.caido && !document.querySelector('[data-desmaio]')`, 'B levantado', 15000).catch(() => {})
  const levantado = await naCena('B', `return { caido: c.lider.caido, painel: !!document.querySelector('[data-desmaio]') }`)
  conferir('A fica do lado de B por 5 s: B é levantado e volta a jogar normal (a contagem some)', !levantado.caido && !levantado.painel, levantado)
  // de novo, sem ninguém para levantar (o anfitrião longe; os aliados da IA não ajudam nem usam habilidades, como a
  // Ressurreição do Sacerdote)
  await naCena('A', `c.aliadosAjudam = false; for (const a of c.aliados) a.ultimoUsoDaHabilidade = a.ultimoUsoDaHabilidade.map(() => c.agora + 1e9); c.lider.colocarEm(c.lider.x + 400, c.lider.y); c.derrubar(${heroiNoA(classeDeB)})`)
  await abas.B.esperar(`!!document.querySelector('[data-acao="assistir"]:not([disabled])')`, 'o botão Assistir em B', 6000)
  await clicarEm('B', '[data-acao="assistir"]')
  await abas.B.esperar(`!!document.querySelector('[data-assistindo]')`, 'B assistindo', 4000)
  const primeiro = await naCena('B', `return { classe: c.assistindo?.classe, segue: c.cameras.main._follow === c.assistindo?.corpo }`)
  await abas.B.avaliar(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', bubbles: true }))`)
  await pausa(400)
  const segundo = await naCena('B', `return { classe: c.assistindo?.classe, segue: c.cameras.main._follow === c.assistindo?.corpo, texto: document.querySelector('[data-assistindo]')?.innerText }`)
  await abas.B.print('10-assistindo-no-celular')
  conferir(`B assiste: a câmera segue outro jogador (${primeiro.classe}) e o Tab troca de jogador (${segundo.classe})`, primeiro.segue && segundo.segue && primeiro.classe && segundo.classe && primeiro.classe !== segundo.classe && [liderDoA, classeDeC].includes(primeiro.classe), { primeiro, segundo })
  // a parte de B: o ouro do grupo agora (90 / 3 jogadores = 30) e o XP do herói dele (25)
  await naCena('A', `c.ganhos.ouro = 90; c.ganhos.xpPorClasse[${JSON.stringify(classeDeB)}] = 25`)
  await pausa(1500)
  await clicarEm('B', '[data-desmaio] [data-acao="sairComAParte"]')
  await abas.B.esperar(`!!document.querySelector('[data-janela="sairComAParte"]')`, 'a prévia da parte de B', 4000)
  const previa = await abas.B.avaliar(`(() => { const j = document.querySelector('[data-janela="sairComAParte"]'); const [ouro, xp, taxa] = j.querySelector('[data-previa]').dataset.previa.split('|').map(Number); return { ouro, xp, taxa, texto: j.innerText } })()`)
  await abas.B.print('11-sair-com-a-parte-no-celular')
  conferir(`antes de confirmar, B vê o que leva: ${previa.ouro} de ouro (30 menos a taxa de ${previa.taxa}% de personagem perdido), ${previa.xp} de XP e o item que pegou`, previa.xp === 25 && previa.taxa >= 1 && previa.ouro === 30 - Math.floor((30 * previa.taxa) / 100) && previa.texto.includes(itemDoTeste.nome) && previa.texto.includes('Taxa'), previa)
  const salvoDeC = await saveNoBanco(contas.C) // (o save de C antes de B sair: não pode mudar)
  await clicarEm('B', '[data-acao="confirmarSaida"]')
  await abas.B.esperarTela('Resumo', 15000)
  const resumoDeB = await abas.B.avaliar(`document.body.innerText`)
  conferir('B confirma: a partida acaba só para ele, com o Resumo (retorno forçado, a taxa de perdido)', /retorno forçado/i.test(resumoDeB), resumoDeB.slice(0, 300))
  await abas.B.print('12-resumo-de-quem-saiu')
  await abas.C.esperar(`${CENA}.rede.situacao().contagem.avisosDeSaida > 0`, 'o aviso em C', 6000).catch(() => {})
  const depoisDaSaida = await Promise.all([
    naCena('A', `return { ouro: c.ganhos.ouro, temB: c.grupo.some((m) => m.classe === ${JSON.stringify(classeDeB)}), terminou: c.terminou }`),
    naCena('C', `return { temB: c.grupo.some((m) => m.classe === ${JSON.stringify(classeDeB)}), aviso: c.rede.situacao().contagem.avisosDeSaida > 0, terminou: c.terminou }`),
  ])
  conferir('para os outros: o herói de B some, C vê "… saiu da partida com a parte dele", a partida continua e o ouro do grupo fica sem a parte de B (90 → 60)', depoisDaSaida[0].ouro === 60 && !depoisDaSaida[0].temB && !depoisDaSaida[0].terminou && !depoisDaSaida[1].temB && depoisDaSaida[1].aviso && !depoisDaSaida[1].terminou, depoisDaSaida)
  await abas.C.print('13-aviso-de-quem-saiu')
  await pausa(4000)
  const [depoisDeB, cNoMeio] = await Promise.all([saveNoBanco(contas.B), saveNoBanco(contas.C)])
  conferir(`o save de B no banco: +${previa.ouro} de ouro (${antesDeB?.ouro} → ${depoisDeB?.ouro}), o XP do ${classeDeB} e o item na Mochila do Reino`, depoisDeB && depoisDeB.ouro === (antesDeB?.ouro ?? 0) + previa.ouro && subiu(antesDeB, depoisDeB, classeDeB) && (depoisDeB.mochila[itemDoTeste.id] ?? 0) > (antesDeB?.mochila?.[itemDoTeste.id] ?? 0), { antesDeB, depoisDeB })
  conferir('o save de C não mudou com a saída de B', cNoMeio && cNoMeio.ouro === salvoDeC?.ouro && JSON.stringify(cNoMeio.xp) === JSON.stringify(salvoDeC?.xp), { salvoDeC, cNoMeio })

  console.log('8. C desmaia, assiste e a Pedra leva; o anfitrião desmaia, assiste e sai: C recebe o Resumo')
  await naCena('A', `c.derrubar(${heroiNoA(classeDeC)})`)
  await abas.C.esperar(`!!document.querySelector('[data-acao="assistir"]:not([disabled])')`, 'o botão Assistir em C', 6000)
  await clicarEm('C', '[data-acao="assistir"]')
  await abas.C.esperar(`!!document.querySelector('[data-assistindo]')`, 'C assistindo', 4000)
  // (a Pedra de Retorno: os 30 s passam num instante no anfitrião)
  await naCena('A', `const cc = ${heroiNoA(classeDeC)}; cc.caidoDesde = c.agora - 29700`)
  await abas.C.esperar(`!!document.querySelector('[data-janela="pedraDeRetorno"]')`, 'a janela da Pedra em C', 8000)
  await abas.C.print('14-levado-pela-pedra')
  await clicarEm('C', '[data-acao="assistirAteOFim"]')
  await pausa(600)
  const cAssistindo = await naCena('C', `return { janela: !!document.querySelector('[data-janela="pedraDeRetorno"]'), assistindo: c.assistindo?.classe ?? null, perdido: !!c.lider.perdidoNaRede, terminou: c.terminou }`)
  const aSemC = await naCena('A', `return { temC: c.grupo.some((m) => m.classe === ${JSON.stringify(classeDeC)}), terminou: c.terminou }`)
  conferir('a Pedra leva o herói de C: C vê "Você foi levado pela Pedra de Retorno", escolhe "Assistir até o fim" e continua vendo a partida; no anfitrião o herói some e a partida continua', !cAssistindo.janela && cAssistindo.perdido && cAssistindo.assistindo && !cAssistindo.terminou && !aSemC.temC && !aSemC.terminou, { cAssistindo, aSemC })
  await naCena('A', `c.derrubar(c.lider)`)
  await abas.A.esperar(`!!document.querySelector('[data-desmaio="esperando"]')`, 'a contagem no anfitrião', 6000)
  const avisoDoA = await abas.A.avaliar(`document.querySelector('[data-desmaio]').innerText`)
  await clicarEm('A', '[data-acao="assistir"]')
  await abas.A.esperar(`!!document.querySelector('[data-assistindo]')`, 'o anfitrião assistindo', 4000).catch(() => {})
  const aAssiste = await naCena('A', `return { assistindo: c.assistindo?.classe ?? null, segue: c.cameras.main._follow === c.assistindo?.corpo, terminou: c.terminou }`)
  await abas.A.print('15-anfitriao-assistindo')
  conferir('o anfitrião desmaia: também assiste (a câmera segue outro herói) e vê o aviso de que, se sair, a partida acaba para todos', aAssiste.assistindo && aAssiste.segue && !aAssiste.terminou && avisoDoA.includes('a partida acaba para todos'), { aAssiste, avisoDoA })
  await clicarEm('A', '[data-desmaio] [data-acao="sairComAParte"]')
  await abas.A.esperar(`!!document.querySelector('[data-janela="sairComAParte"] [data-aviso="anfitriao"]')`, 'o aviso do anfitrião antes de sair', 4000)
  await abas.A.print('16-anfitriao-sai')
  await clicarEm('A', '[data-acao="confirmarSaida"]')
  await Promise.all([abas.A.esperarTela('Resumo', 20000), abas.C.esperarTela('Resumo', 20000)])
  const resumoDeC = await abas.C.avaliar(`document.body.innerText`)
  conferir('o anfitrião sai: a partida acaba para todos; C, que assistia, recebe o Resumo (retorno forçado, como quem foi perdido)', /retorno forçado/i.test(resumoDeC), resumoDeC.slice(0, 300))
  await abas.C.print('17-resumo-de-quem-assistia')
  await pausa(4000)
  const depoisDeC = await saveNoBanco(contas.C)
  conferir(`o save de C recebe a parte dele: o ouro (60 / 2 jogadores = 30, menos a taxa de perdido: ${salvoDeC?.ouro} → ${depoisDeC?.ouro})`, depoisDeC && depoisDeC.ouro > (salvoDeC?.ouro ?? 0) && depoisDeC.ouro <= (salvoDeC?.ouro ?? 0) + 30, { salvoDeC, depoisDeC })

  console.log('9. Numa partida nova: B cai (fecha o navegador) e o herói dele sai; A cai: C volta sem perder nada')
  await Promise.all(['A', 'B', 'C'].map(voltarAoReino))
  await Promise.all(['A', 'B', 'C'].map((n) => irParaAPartidaOnline(n)))
  const segunda = await montarASala({ primeira: false })
  await navegadores.B.fechar()
  navegadores.B = null
  abas.B = null
  await abas.A.esperar(`!${CENA}.grupo.some((m) => m.classe === ${JSON.stringify(segunda.classeDeB)})`, 'o herói de B fora da partida', 30000)
  conferir('B cai (fecha o navegador): o herói dele sai da partida no anfitrião (era do save de B)', true)
  const ouroAntes = (await saveNoBanco(contas.C))?.ouro
  await navegadores.A.fechar()
  navegadores.A = null
  abas.A = null
  await abas.C.esperarTela('Resumo', 40000)
  const resumo2 = await abas.C.avaliar(`document.body.innerText`)
  conferir('A caiu: C volta com o retorno forçado (o Resumo)', /retorno forçado/i.test(resumo2), resumo2.slice(0, 200))
  await abas.C.print('18-anfitriao-caiu')
  await pausa(3000)
  const ouroDepois = (await saveNoBanco(contas.C))?.ouro
  conferir('sem perder nada: o ouro de C não diminuiu', ouroDepois >= ouroAntes, { ouroAntes, ouroDepois })
} catch (erro) {
  console.log(`  ERRO ${erro.message}`)
  estado.falhas++
  for (const [nome, aba] of Object.entries(abas)) {
    if (!aba) continue
    const visto = await aba.avaliar(`(() => { const s = window.__salaEmRede?.situacao ?? {}; const c = ${CENA}; return { tela: document.querySelector('.tela .titulo')?.textContent, fase: s.fase, papel: s.papel, erro: s.erro, aviso: s.aviso, rede: c?.rede?.situacao?.(), desmaio: document.querySelector('[data-desmaio]')?.innerText ?? null } })()`).catch(() => null)
    console.log(`  (${nome} via: ${JSON.stringify(visto)})`)
    await aba.print(`erro-${nome}`).catch(() => {})
  }
} finally {
  parar()
  for (const nome of ['A', 'B', 'C']) await sairDaConta(nome)
  await fecharTudo()
}
console.log(`${estado.total - estado.falhas} de ${estado.total} conferências passaram${estado.falhas ? `; ${estado.falhas} falharam` : ''}. Prints em ${pasta}`)
process.exit(estado.falhas ? 1 : 0)
