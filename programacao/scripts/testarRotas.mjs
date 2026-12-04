// Roteiro das rotas (Parte 43: as páginas da equipe em /dev). Uso: npm run testar:rotas
// Cada pessoa num navegador escondido separado (o jogo trava uma conta por aba e uma sessão por conta):
// 1. o convidado: /dev, /dev/painel, /dev/ideias/3, /dev/atelie/2 e /dev/equipe mostram "Página não permitida" e voltam
//    para "/" (com replace: o Voltar não volta para a página proibida); /admin e /qualquer-coisa mostram "Página não encontrada" (Parte 70);
// 2. o jogador comum (conta TesteB): o banco diz que não é da equipe, "Página não permitida";
// 3. a equipe em "Jogar normalmente" (Lucas): "Entre como dev para abrir esta página" e volta para "/";
// 4. a equipe no modo dev (o dono): o Reino abre /dev; as abas mudam o endereço; o Voltar do navegador; o F5 e o endereço
//    colado na mesma aba continuam abrindo; o Ateliê em tela inteira; com o desenho mexido, sair pergunta antes; o Ateliê
//    continua aberto entre as páginas da equipe.
// Cada conta sai no fim do caso dela, mesmo com erro (senão o jogo a deixa "em uso" por uns 3 minutos).
// Precisa do programacao/.env.local com TESTE_CONTA_B_*, EQUIPE_LUCAS_* e EQUIPE_DONO_*. Prints em testes-do-navegador/rotas/.
import { readFileSync } from 'node:fs'
import { abrirNavegador, criarConferencias, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const env = Object.fromEntries(
  readFileSync('.env.local', 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
)
const pasta = 'testes-do-navegador/rotas'
const vite = await ligarVite(5240)
let navegador = null
const { conferir, estado, parar } = criarConferencias(async () => {
  await navegador?.fechar()
  await vite.fechar()
  process.exit(1)
})
const site = vite.site.replace(/\/$/, '')
const caminho = (aba) => aba.avaliar('location.pathname')
const textoDaPagina = (aba) => aba.avaliar('document.body.innerText')
const naTelaDoJogo = `!!document.querySelector('.tela-reino') || document.querySelector('.tela .titulo')?.textContent === 'Narrativa inicial'`

// Navegar sem recarregar (como um link do próprio jogo) ou recarregando (como colar o endereço ou o F5)
const irSemRecarregar = (aba, para) => aba.avaliar(`(history.pushState({}, '', ${JSON.stringify(para)}), dispatchEvent(new PopStateEvent('popstate')), true)`)
const irRecarregando = async (aba, para) => {
  await aba.cdp.enviar('Page.navigate', { url: `${site}${para}` })
  await pausa(600)
}

async function conferirBloqueio(aba, rotulo, para, { recarregar = true, mensagem = 'Página não permitida' } = {}) {
  if (recarregar) await irRecarregando(aba, para)
  else await irSemRecarregar(aba, para)
  await aba.esperar(`document.body.innerText.includes(${JSON.stringify(mensagem)})`, `"${mensagem}" em ${para}`, 12000)
  const viuEm = await caminho(aba)
  await aba.esperar(`location.pathname === '/'`, 'a volta para "/"', 6000)
  await pausa(300)
  const equipeNaTela = await aba.avaliar(`!!document.querySelector('.administracao, .atelie-barra')`)
  conferir(`${rotulo}: ${para} mostra "${mensagem}" e volta para "/" (a página da equipe não aparece)`, viuEm === para && !equipeNaTela, { viuEm, equipeNaTela })
}

async function entrarComConta(aba, conta, modo) {
  await aba.abrir(vite.site)
  await aba.clicar('Iniciar jogo')
  await aba.esperarTela('Login')
  const digitar = (rotulo, valor) =>
    aba.avaliar(`(() => { const l = [...document.querySelectorAll('label.campo')].find((x) => x.querySelector('span')?.textContent === ${JSON.stringify(rotulo)}); const i = l?.querySelector('input'); if (!i) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${JSON.stringify(valor)}); i.dispatchEvent(new Event('input', { bubbles: true })); return true })()`)
  await digitar('E-mail', conta.email)
  await digitar('Senha', conta.senha)
  await aba.clicar('Entrar')
  if (modo) {
    await aba.esperarTela('Como entrar', 20000).catch(async (erro) => {
      console.log(`  (a tela: ${await aba.avaliar(`document.querySelector('.tela .titulo')?.textContent`)}; ${(await textoDaPagina(aba)).slice(0, 260).replace(/\s+/g, ' ')})`)
      await aba.print(`erro-como-entrar-${modo}`)
      throw erro
    })
    await aba.clicar(modo === 'dev' ? 'Entrar como dev' : 'Jogar normalmente')
  }
  // (a conta sem personagem ainda cai na Narrativa inicial: o roteiro não cria personagem no save de verdade dela)
  await aba.esperar(naTelaDoJogo, 'o Reino ou a narrativa', 20000)
  await pausa(800)
  await aba.avaliar(`(() => { for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Entendi') b.click() })()`)
}

async function sairDaConta(aba) {
  await irRecarregando(aba, '/')
  await aba.avaliar(`([...document.querySelectorAll('button')].find((b) => b.textContent.includes('Configurações'))?.click(), true)`)
  await pausa(400)
  await aba.avaliar(`([...document.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith('Sair da conta'))?.click(), true)`)
  await pausa(1200)
}

try {
  console.log('1. O convidado')
  navegador = await abrirNavegador('rotas-convidado', pasta)
  let aba = await navegador.novaAba('convidado')
  await aba.abrir(vite.site)
  await aba.clicar('Iniciar jogo')
  await aba.esperarTela('Login')
  await aba.clicar('Jogar como convidado')
  await aba.esperar(naTelaDoJogo, 'o Reino ou a narrativa', 15000)
  await conferirBloqueio(aba, 'convidado, por um link do jogo', '/dev', { recarregar: false })
  await irRecarregando(aba, '/dev/painel')
  await aba.esperar(`document.body.innerText.includes('Página não permitida')`, 'o aviso', 12000)
  await aba.print('01-pagina-nao-permitida')
  await aba.esperar(`location.pathname === '/'`, 'a volta', 6000)
  for (const para of ['/dev/ideias/3', '/dev/atelie/2', '/dev/equipe']) await conferirBloqueio(aba, 'convidado, com o endereço colado', para)
  // o Voltar não volta para a página proibida (o replace tirou ela do histórico)
  await aba.avaliar('history.back()')
  await pausa(1500)
  conferir('o Voltar do navegador depois do bloqueio não mostra a página da equipe', !(await aba.avaliar(`!!document.querySelector('.administracao, .atelie-barra')`)) && (await caminho(aba)) !== '/dev/equipe', await caminho(aba))
  for (const para of ['/admin', '/qualquer-coisa', '/dev-falso']) {
    await irRecarregando(aba, para)
    // Parte 70 (DW2): o endereço que não existe mostra "Página não encontrada" (não redireciona sozinho)
    await aba.esperar(`!!document.querySelector('.pagina-nao-encontrada')`, `a página 404 em ${para}`, 6000)
    conferir(`${para} não existe: "Página não encontrada" (sem o aviso da equipe)`, (await caminho(aba)) === para && !(await textoDaPagina(aba)).includes('Página não permitida'))
  }
  await navegador.fechar()

  console.log('2. O jogador comum (conta TesteB)')
  navegador = await abrirNavegador('rotas-comum', pasta)
  aba = await navegador.novaAba('comum')
  try {
    await entrarComConta(aba, { email: env.TESTE_CONTA_B_EMAIL, senha: env.TESTE_CONTA_B_SENHA }, null)
    await conferirBloqueio(aba, 'jogador comum, por um link do jogo', '/dev', { recarregar: false })
    await conferirBloqueio(aba, 'jogador comum, com o endereço colado (o banco confere)', '/dev/painel')
  } finally {
    await sairDaConta(aba)
  }
  await navegador.fechar()

  console.log('3. A equipe em "Jogar normalmente" (Lucas)')
  navegador = await abrirNavegador('rotas-normal', pasta)
  aba = await navegador.novaAba('normal')
  try {
    await entrarComConta(aba, { email: env.EQUIPE_LUCAS_EMAIL, senha: env.EQUIPE_LUCAS_SENHA }, 'normal')
    await conferirBloqueio(aba, 'ADM jogando normalmente, por um link do jogo', '/dev', { recarregar: false, mensagem: 'Entre como dev para abrir esta página' })
    conferir('depois do aviso, o ADM continua no jogo como estava (a mesma tela)', await aba.avaliar(naTelaDoJogo))
    await conferirBloqueio(aba, 'ADM jogando normalmente, com o endereço colado', '/dev/ideias', { mensagem: 'Entre como dev para abrir esta página' })
    await irSemRecarregar(aba, '/dev')
    await aba.esperar(`document.body.innerText.includes('Entre como dev')`, 'o aviso', 8000)
    await aba.print('02-entre-como-dev')
  } finally {
    await sairDaConta(aba)
  }
  await navegador.fechar()

  console.log('4. A equipe no modo dev (o dono)')
  navegador = await abrirNavegador('rotas-dev', pasta)
  aba = await navegador.novaAba('dev')
  try {
    await entrarComConta(aba, { email: env.EQUIPE_DONO_EMAIL, senha: env.EQUIPE_DONO_SENHA }, 'dev')
    await aba.clicar('⚙ Administração', false)
    await aba.esperar(`location.pathname === '/dev' && !!document.querySelector('.administracao [role=tab]')`, 'a Administração em /dev', 15000)
    conferir('o botão do Reino muda a página para /dev (a Administração)', true)
    await aba.print('03-dev-painel')
    const clicarAba = (nome) => aba.avaliar(`([...document.querySelectorAll('[role=tab]')].find((t) => t.textContent.trim() === ${JSON.stringify(nome)})?.click(), true)`)
    await clicarAba('Ideias')
    await aba.esperar(`location.pathname === '/dev/ideias'`, '/dev/ideias', 6000)
    await clicarAba('Equipe')
    await aba.esperar(`location.pathname === '/dev/equipe'`, '/dev/equipe', 6000)
    conferir('as abas mudam o endereço (/dev/ideias, /dev/equipe)', true)
    await aba.avaliar('history.back()')
    await aba.esperar(`location.pathname === '/dev/ideias' && document.querySelector('[role=tab][aria-selected=true]')?.textContent.trim() === 'Ideias'`, 'a aba anterior', 6000)
    conferir('o Voltar do navegador volta para a aba anterior', true)
    await aba.cdp.enviar('Page.reload', {})
    await aba.esperar(`!!document.querySelector('.administracao [role=tab]')`, 'a Administração depois do F5', 20000)
    conferir('o F5 em /dev/ideias continua na Administração (a conta e o modo dev desta aba valem)', (await caminho(aba)) === '/dev/ideias')
    await irRecarregando(aba, '/dev/registro')
    await aba.esperar(`!!document.querySelector('.administracao [role=tab]')`, 'a Administração pelo endereço colado', 20000)
    conferir('o endereço colado na mesma aba (/dev/registro) abre a aba Equipe, onde fica o registro', (await aba.avaliar(`document.querySelector('[role=tab][aria-selected=true]')?.textContent.trim()`)) === 'Equipe')
    await irRecarregando(aba, '/dev/aba-que-nao-existe')
    await aba.esperar(`location.pathname === '/dev'`, 'a volta para /dev', 10000)
    conferir('uma aba que não existe volta para /dev', true)
    // o Ateliê em tela inteira; mexer no desenho e sair pergunta antes
    await irSemRecarregar(aba, '/dev/atelie')
    await aba.esperar(`!!document.querySelector('.atelie-barra') && !!document.querySelector('iframe.atelie-moldura')?.contentDocument?.body?.innerText`, 'o Ateliê', 20000)
    const inteiro = await aba.avaliar(`(() => { const r = document.querySelector('.atelie-pagina').getBoundingClientRect(); return r.width >= innerWidth - 1 && r.height >= innerHeight - 1 })()`)
    conferir('/dev/atelie: o Ateliê ocupa a página toda, com "Voltar para a Administração" e "Voltar ao jogo"', inteiro && (await aba.temBotao('← Voltar para a Administração')) && (await aba.temBotao('Voltar ao jogo')))
    await aba.print('04-atelie-em-tela-inteira')
    await aba.avaliar(`document.querySelector('iframe.atelie-moldura').contentDocument.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))`)
    await aba.clicar('Voltar ao jogo')
    await aba.esperar(`document.body.innerText.includes('não foi salvo na ideia')`, 'o aviso do desenho não salvo', 6000)
    await aba.print('05-aviso-ao-sair')
    await aba.clicar('Ficar no Ateliê')
    await pausa(300)
    conferir('com o desenho mexido, "Voltar ao jogo" pergunta antes; "Ficar no Ateliê" fica', (await caminho(aba)) === '/dev/atelie')
    await aba.clicar('← Voltar para a Administração')
    await aba.esperar(`location.pathname === '/dev'`, '/dev', 6000)
    await aba.avaliar('history.back()')
    await aba.esperar(`location.pathname === '/dev/atelie' && !document.querySelector('.atelie-pagina').hidden`, 'o Ateliê de novo', 6000)
    conferir('entre as páginas da equipe, o Ateliê continua aberto (o mesmo, sem recarregar)', await aba.avaliar(`!!document.querySelector('iframe.atelie-moldura')?.contentDocument?.body?.innerText`))
    await aba.clicar('Voltar ao jogo')
    await aba.esperar(`document.body.innerText.includes('não foi salvo na ideia')`, 'o aviso de novo', 6000)
    await aba.clicar('Sair sem salvar')
    await aba.esperar(`location.pathname === '/' && !!document.querySelector('.tela')`, 'o jogo', 10000)
    conferir('"Sair sem salvar" volta para o jogo (depois do F5 nas páginas da equipe, o jogo abre na Tela inicial, como sempre)', true)
  } finally {
    await sairDaConta(aba)
  }
} catch (erro) {
  console.log(`  ERRO ${erro.message}`)
  estado.falhas++
} finally {
  parar()
  await navegador?.fechar()
  await vite.fechar()
}
console.log(`${estado.total - estado.falhas} de ${estado.total} conferências passaram${estado.falhas ? `; ${estado.falhas} falharam` : ''}. Prints em ${pasta}`)
process.exit(estado.falhas ? 1 : 0)
