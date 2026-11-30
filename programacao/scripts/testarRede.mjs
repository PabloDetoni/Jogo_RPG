// Roteiro do multiplayer em rede (Parte 40, protótipo). Uso: npm run testar:rede
// Liga o Vite e DOIS navegadores escondidos separados (como dois computadores; cada um com o seu save de convidado) e
// confere, pelo Supabase Realtime de verdade: A abre a sala e o código aparece; B entra com o código e os dois veem os
// dois na lista; A começa e os dois carregam a Floresta (sem mobs), cada um com o seu herói; B anda e A vê o herói de B
// andando (e vice-versa), suave (sem pulos) e chegando no mesmo lugar; um "eu" de trapaça (teletransporte, mexer no
// herói do outro) não passa; B sai e a IA volta para o herói dele; numa sala nova, A sai e o passeio acaba para B.
// Precisa do .env.local com o Supabase. Prints em testes-do-navegador/rede/.
import { abrirNavegador, criarConferencias, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const vite = await ligarVite(5233)
const pasta = 'testes-do-navegador/rede'
const navegadorA = await abrirNavegador('rede-a', pasta)
const navegadorB = await abrirNavegador('rede-b', pasta)
const fecharTudo = async () => {
  await navegadorA.fechar()
  await navegadorB.fechar()
  await vite.fechar()
}
const { conferir, estado, parar } = criarConferencias(async () => {
  await fecharTudo()
  process.exit(1)
})
const CENA = `window.__jogoDaPartida?.scene?.getScene('arena')`

async function naSala(aba, classe) {
  await aba.abrir(vite.site)
  await aba.clicar('Iniciar jogo')
  await aba.esperarTela('Login')
  await aba.clicar('Jogar como convidado')
  const noReino = `!!document.querySelector('.tela-reino')`
  await aba.esperar(`${noReino} || document.querySelector('.tela .titulo')?.textContent === 'Narrativa inicial'`, 'o Reino ou a narrativa', 15000)
  if (!(await aba.avaliar(noReino))) {
    await aba.clicar('Continuar')
    await pausa(300)
    await aba.clicar(classe)
    await aba.clicar(`Escolher ${classe}`)
  }
  await aba.esperar(noReino, 'o Reino', 15000)
  await aba.clicar('Jogar')
  await aba.esperarTela('Mapa')
  await aba.avaliar(`(() => { for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Entendi') b.click() })()`)
  await aba.clicarNoElemento('[data-lugar="salaEmRede"]')
  await aba.esperarTela('Sala em rede')
  await aba.avaliar(`(() => { for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Entendi') b.click() })()`)
}

async function abrirSala(aba) {
  await aba.clicar('Abrir sala')
  await aba.esperar(`!!document.querySelector('[data-codigo]')`, 'o código da sala', 15000)
  return aba.avaliar(`document.querySelector('[data-codigo]').dataset.codigo`)
}

async function entrar(aba, codigo) {
  await aba.avaliar(`(() => {
    const campo = document.querySelector('[data-campo="codigo-da-sala"]')
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(campo, ${JSON.stringify(codigo.toLowerCase())})
    campo.dispatchEvent(new Event('input', { bubbles: true }))
  })()`)
  await pausa(100)
  await aba.clicar('Entrar na sala')
}

const membrosNaLista = (aba) => aba.avaliar(`document.querySelectorAll('.sala-membros li').length`)
const esperarCena = (aba) => aba.esperar(`!!(${CENA}?.rede && ${CENA}.lider && ${CENA}.relogio > 500)`, 'a Floresta em rede', 40000)
// onde está o herói de número i (na sala) na tela desta aba
const heroiNaTela = (aba, i) => aba.avaliar(`(() => { const m = ${CENA}.grupo.find((m) => m.idNaRede === ${i}); return m ? { x: m.x, y: m.y, pelaRede: m.pelaRede } : null })()`)

let a = null
let b = null
try {
  console.log('1. A abre a sala e B entra com o código')
  ;[a, b] = await Promise.all([navegadorA.novaAba('anfitriao'), navegadorB.novaAba('convidado')])
  await Promise.all([naSala(a, 'Guerreiro'), naSala(b, 'Mago')])
  const codigo = await abrirSala(a)
  conferir(`A abriu a sala: o código tem 5 letras sem as que se confundem (${codigo})`, /^[A-HJ-NP-Z2-9]{5}$/.test(codigo ?? ''), codigo)
  await a.print('01-sala-aberta')
  await entrar(b, codigo)
  await a.esperar(`document.querySelectorAll('.sala-membros li').length === 2`, 'B na lista de A', 15000)
  await b.esperar(`document.querySelectorAll('.sala-membros li').length === 2`, 'os dois na lista de B', 15000)
  conferir('B entrou com o código (digitado em minúsculas): os dois veem os dois na lista', (await membrosNaLista(a)) === 2 && (await membrosNaLista(b)) === 2)
  await b.print('02-convidado-na-sala')

  console.log('2. A começa o passeio: os dois na Floresta, cada um com o seu herói')
  await a.clicar('Começar o passeio', false)
  await Promise.all([esperarCena(a), esperarCena(b)])
  const montagem = await Promise.all(
    [a, b].map((aba) =>
      aba.avaliar(`(() => { const c = ${CENA}; return { lider: c.lider.classe, meu: c.lider.idNaRede, grupo: c.grupo.map((m) => [m.idNaRede, m.classe, m.pelaRede]), mobs: c.inimigos.length } })()`),
    ),
  )
  const [naA, naB] = montagem
  conferir('A controla o Guerreiro (o herói 0) e B o Mago; a Floresta sem mobs nas duas telas', naA.lider === 'guerreiro' && naA.meu === 0 && naB.lider === 'mago' && naB.meu > 0 && naA.mobs === 0 && naB.mobs === 0, montagem)
  const iDeB = naB.meu
  conferir('na tela de A, o Mago de B vem pela rede; na tela de B, o Guerreiro de A também', naA.grupo.find((m) => m[0] === iDeB)?.[2] === true && naB.grupo.find((m) => m[0] === 0)?.[2] === true, montagem)
  await pausa(1500)

  console.log('3. B anda: A vê o Mago andando, suave, e no mesmo lugar')
  const antesEmA = await heroiNaTela(a, iDeB)
  const antesEmB = await heroiNaTela(b, iDeB)
  // amostras da tela de A enquanto B anda (a cada 50 ms), para ver se anda sem pulos
  const amostrar = a.avaliar(`new Promise((pronto) => { const lista = []; const t = setInterval(() => { const m = ${CENA}.grupo.find((m) => m.idNaRede === ${iDeB}); lista.push(m.x) }, 50); setTimeout(() => { clearInterval(t); pronto(lista) }, 2600) })`)
  await b.segurar(['d'], 1500)
  const amostras = await amostrar
  await pausa(700)
  const depoisEmA = await heroiNaTela(a, iDeB)
  const depoisEmB = await heroiNaTela(b, iDeB)
  const andouEmB = depoisEmB.x - antesEmB.x
  const andouEmA = depoisEmA.x - antesEmA.x
  conferir(`B segurou D: o Mago andou ${Math.round(andouEmB)} px na tela de B e ${Math.round(andouEmA)} px na tela de A`, andouEmB > 80 && andouEmA > 80, { antesEmA, depoisEmA, antesEmB, depoisEmB })
  conferir(`parado, o Mago está no mesmo lugar nas duas telas (diferença de ${Math.round(Math.hypot(depoisEmA.x - depoisEmB.x, depoisEmA.y - depoisEmB.y))} px)`, Math.hypot(depoisEmA.x - depoisEmB.x, depoisEmA.y - depoisEmB.y) < 12, { depoisEmA, depoisEmB })
  const passos = amostras.slice(1).map((x, k) => x - amostras[k])
  const maiorPasso = Math.max(...passos.map(Math.abs))
  const velocidadeDoMago = await b.avaliar(`${CENA}.lider.velocidade`)
  conferir(`na tela de A, o Mago anda suave: o maior passo em 50 ms foi ${maiorPasso.toFixed(1)} px (andando a ${Math.round(velocidadeDoMago)} px/s, uns ${(velocidadeDoMago * 0.05).toFixed(1)} px a cada 50 ms) e nunca para trás`, maiorPasso < velocidadeDoMago * 0.05 * 2 && passos.every((p) => p > -0.5), passos.map((p) => Math.round(p * 10) / 10))
  await Promise.all([a.print('03-anfitriao-ve-o-mago'), b.print('04-convidado-andou')])

  console.log('4. A anda: B vê o Guerreiro andando')
  const guerreiroAntes = await heroiNaTela(b, 0)
  await a.segurar(['s'], 1200)
  await pausa(700)
  const guerreiroDepois = await heroiNaTela(b, 0)
  const guerreiroEmA = await heroiNaTela(a, 0)
  conferir(`A segurou S: na tela de B, o Guerreiro desceu ${Math.round(guerreiroDepois.y - guerreiroAntes.y)} px e parou onde A está (diferença de ${Math.round(Math.hypot(guerreiroDepois.x - guerreiroEmA.x, guerreiroDepois.y - guerreiroEmA.y))} px)`, guerreiroDepois.y - guerreiroAntes.y > 60 && Math.hypot(guerreiroDepois.x - guerreiroEmA.x, guerreiroDepois.y - guerreiroEmA.y) < 12, { guerreiroAntes, guerreiroDepois, guerreiroEmA })

  console.log('5. Trapaça: um passo grande demais e mexer no herói dos outros não passam')
  const antesDaTrapaca = await heroiNaTela(a, iDeB)
  const cortadosAntes = await a.avaliar(`${CENA}.rede.contagem.cortados`)
  await b.avaliar(`(() => { const c = ${CENA}; window.__salaEmRede.enviar({ tipo: 'eu', i: ${iDeB}, x: c.lider.x + 900, y: c.lider.y, mira: 0, andando: true }); window.__salaEmRede.enviar({ tipo: 'eu', i: 0, x: 10, y: 10, mira: 0, andando: true }); window.__salaEmRede.enviar({ tipo: 'ganhei', ouro: 1000 }) })()`)
  await pausa(600)
  const depoisDaTrapaca = await heroiNaTela(a, iDeB)
  const guerreiroDeA = await heroiNaTela(a, 0)
  const cortados = (await a.avaliar(`${CENA}.rede.contagem.cortados`)) - cortadosAntes
  conferir(`o teletransporte de 900 px foi cortado (andou ${Math.round(depoisDaTrapaca.x - antesDaTrapaca.x)} px na tela de A); o "eu" para o herói de A e a mensagem inventada foram ignorados`, cortados >= 1 && depoisDaTrapaca.x - antesDaTrapaca.x < 80 && Math.hypot(guerreiroDeA.x - 10, guerreiroDeA.y - 10) > 100, { cortados, antesDaTrapaca, depoisDaTrapaca, guerreiroDeA })
  // B volta para onde o anfitrião diz (o passo cortado)
  await pausa(800)

  const trafego = await Promise.all([a, b].map((aba) => aba.avaliar(`(() => { const r = ${CENA}.rede.contagem; return { ...r, segundos: Math.round(${CENA}.relogio / 1000) } })()`)))
  console.log(`  (mensagens: A mandou ${trafego[0].enviadas} e recebeu ${trafego[0].recebidas}; B mandou ${trafego[1].enviadas} e recebeu ${trafego[1].recebidas}, em uns ${trafego[0].segundos} s)`)
  conferir('parados, quase não há mensagens: em média menos de 15 por segundo de cada lado (o limite do plano grátis é 100 no projeto inteiro)', trafego.every((t) => t.enviadas / Math.max(1, t.segundos) < 15), trafego)

  console.log('6. B sai: a IA volta para o Mago na tela de A')
  await b.clicar('Sair da sala')
  await b.esperarTela('Sala em rede')
  await a.esperar(`${CENA}.grupo.find((m) => m.idNaRede === ${iDeB})?.pelaRede === false`, 'a IA no herói de B', 8000)
  conferir('B saiu: na tela de A, o Mago voltou para a IA (não vem mais pela rede) e B voltou para a sala', true)
  await a.print('05-ia-voltou')

  console.log('7. Numa sala nova, A sai: o passeio acaba para B, sem perder nada')
  await a.clicar('Sair da sala')
  await a.esperarTela('Sala em rede')
  const codigo2 = await abrirSala(a)
  await entrar(b, codigo2)
  await a.esperar(`document.querySelectorAll('.sala-membros li').length === 2`, 'B na sala nova', 15000)
  await a.clicar('Começar o passeio', false)
  await Promise.all([esperarCena(a), esperarCena(b)])
  await pausa(800)
  await a.clicar('Sair da sala')
  await b.esperar(`document.querySelector('.tela .titulo')?.textContent === 'Sala em rede' && !!document.querySelector('.sala-aviso')`, 'B de volta à sala com o aviso', 12000)
  const aviso = await b.avaliar(`document.querySelector('.sala-aviso')?.textContent`)
  conferir('A saiu: B voltou para a sala com o aviso (retorno forçado, sem perder nada)', /saiu/.test(aviso ?? '') && /sem perder nada/.test(aviso ?? ''), aviso)
  await b.print('06-anfitriao-saiu')
} catch (erro) {
  console.log(`  ERRO ${erro.message}`)
  estado.falhas++
  // o que cada um via quando deu errado
  for (const [nome, aba] of [['A', a], ['B', b]]) {
    if (!aba) continue
    const visto = await aba.avaliar(`({ tela: document.querySelector('.tela .titulo')?.textContent, sala: (({ fase, papel, codigo, meuIndice, erro, aviso, membros }) => ({ fase, papel, codigo, meuIndice, erro, aviso, membros: membros.length }))(window.__salaEmRede?.situacao ?? {}), cena: !!window.__jogoDaPartida })`).catch(() => null)
    console.log(`  (${nome} via: ${JSON.stringify(visto)})`)
  }
} finally {
  parar()
  await fecharTudo()
}
console.log(`${estado.total - estado.falhas} de ${estado.total} conferências passaram${estado.falhas ? `; ${estado.falhas} falharam` : ''}. Prints em ${pasta}`)
process.exit(estado.falhas ? 1 : 0)
