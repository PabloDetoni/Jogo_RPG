// Roteiro do Reino no navegador (Fase 4: TEST-006 e as partes novas). Uso: npm run testar:reino
// Liga o Vite e um Edge escondido, joga como convidado e confere os 7 casos do TEST-006 (comprar sem ouro, vender e
// recomprar, entrega depois de vender, abandonar sem ouro para a multa, arma de outra classe, permanente com temporário
// ativo, recarregar e conferir), a Mochila, a Forja, as Árvores, a mochila da partida (Tab, E), missões, conquistas e um
// minijogo. Prints em testes-do-navegador/reino/.
import { writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { abrirNavegador, criarConferencias, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const PASTA = resolve('testes-do-navegador', 'reino')
const vite = await ligarVite(5195)
let navegador = null

async function desligar(codigo) {
  await navegador?.fechar()
  await vite.fechar()
  process.exit(codigo)
}
const { estado, conferir, parar } = criarConferencias(() => desligar(1))

const CENA = `window.__jogoDaPartida?.scene?.getScene('arena')`
let aba = null
const cena = (expr) => aba.avaliar(`(() => { const c = ${CENA}; return ${expr} })()`)
// Clica num botão pelo texto (exato, ou só o começo); devolve se achou
const clicar = (texto, comeco = false) =>
  aba.avaliar(`(() => {
    const botoes = [...document.querySelectorAll('button')].filter((b) => !b.disabled)
    const alvo = botoes.find((b) => ${comeco ? `b.textContent.trim().startsWith(${JSON.stringify(texto)})` : `b.textContent.trim() === ${JSON.stringify(texto)}`})
    if (!alvo) return false
    alvo.click()
    return true
  })()`)
// O Mercado, a Forja e a Guilda começam pela conversa com o NPC (Parte 9): o roteiro escolhe a primeira opção do menu
const passarPeloNpc = async () => {
  await pausa(120)
  if (await aba.avaliar(`(() => { const b = document.querySelector('.npc-menu .botao-de-acao, .cena-do-lugar .area-da-cena'); b?.click(); return !!b })()`)) await pausa(220)
}
const passo = async (texto, comeco = false) => {
  if (!(await clicar(texto, comeco))) throw new Error(`não achei o botão "${texto}"`)
  await pausa(220)
  if (['Mercado', 'Forja', 'Guilda'].includes(texto)) await passarPeloNpc()
}
// Clique de verdade (mouse do navegador, não o click() do JavaScript): a tela cheia só entra assim
const clicarDeVerdade = async (seletorOuTexto) => {
  const centro = await aba.avaliar(`(() => {
    const alvo = document.querySelector(${JSON.stringify(seletorOuTexto)}) ?? [...document.querySelectorAll('button')].find((b) => !b.disabled && b.textContent.trim().startsWith(${JSON.stringify(seletorOuTexto)}))
    if (!alvo) return null
    const r = alvo.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  })()`).catch(() => null)
  if (!centro) throw new Error(`não achei "${seletorOuTexto}" para clicar de verdade`)
  await aba.clicarNaTela(centro.x, centro.y)
  await pausa(500)
}
const emTelaCheia = () => aba.avaliar(`!!document.fullscreenElement`)
// Grade com o item na mão (ajustes da partida, 14/10): o mouse de verdade num quadradinho pelo começo do nome
// (botao 'right' = botão direito); os nomes dos quadradinhos com item; e a quantidade na mão
const celula = (nome) => `.celula-da-grade[aria-label^=${JSON.stringify(nome)}]`
const naGrade = async (nome, botao = 'left') => {
  await aba.clicarNoElemento(celula(nome), botao)
  await pausa(200)
}
const nomesNaGrade = (seletor = '') =>
  aba.avaliar(`[...document.querySelectorAll(${JSON.stringify(`${seletor} .celula-da-grade`)})].map((b) => b.getAttribute('aria-label')).filter((t) => t !== 'Quadradinho vazio')`)
// O painel </> DEV fica no canto de baixo e cobre a lixeira e o mapa à esquerda da mochila: minimizado enquanto o
// mouse de verdade mexe nas grades (só existe no npm run dev; o jogador nunca o vê)
const minimizarPainelDev = async () => {
  await aba.avaliar(`(document.querySelector('[aria-label="Minimizar o painel"]')?.click(), true)`)
  await pausa(150)
}
const abrirPainelDev = async () => {
  await aba.avaliar(`(document.querySelector('.painel-dev-mini')?.click(), true)`)
  await pausa(150)
}
// O lugar (0, 1, 2...) do quadradinho do item e o clique de verdade num lugar
const posicaoNaGrade = (nome) =>
  aba.avaliar(`[...document.querySelectorAll('.celula-da-grade')].findIndex((b) => (b.getAttribute('aria-label') ?? '').startsWith(${JSON.stringify(nome)}))`)
const naPosicao = async (indice, botao = 'left') => {
  await aba.clicarNoElemento(`.celula-da-grade:nth-child(${indice + 1})`, botao)
  await pausa(200)
}
const quantoNaGrade = async (nome) => {
  const rotulo = (await nomesNaGrade()).find((t) => t.startsWith(nome))
  if (!rotulo) return 0
  return Number(rotulo.match(/×(\d+)/)?.[1] ?? 1)
}
// Clica num botão de dentro de uma parte da tela (quando o mesmo texto aparece também numa aba)
const clicarDentro = async (seletor, texto) => {
  const achou = await aba.avaliar(`(() => {
    const alvo = [...document.querySelectorAll(${JSON.stringify(seletor)} + ' button')].find((b) => !b.disabled && b.textContent.trim().startsWith(${JSON.stringify(texto)}))
    if (!alvo) return false
    alvo.click()
    return true
  })()`)
  if (!achou) throw new Error(`não achei o botão "${texto}" em ${seletor}`)
  await pausa(220)
}
const mensagem = () => aba.avaliar(`document.querySelector('.mensagem-do-reino')?.textContent ?? ''`)
// Fase 4.5: os itens são quadradinhos (o nome fica no aria-label) e os botões apagados dizem o motivo embaixo
const clicarItem = async (nome, seletor = '') => {
  const achou = await aba.avaliar(`(() => {
    const alvo = [...document.querySelectorAll(${JSON.stringify(`${seletor} button.slot`)})].find((b) => (b.getAttribute('aria-label') ?? '').startsWith(${JSON.stringify(nome)}))
    if (!alvo) return false
    alvo.click()
    return true
  })()`)
  if (!achou) throw new Error(`não achei o item "${nome}"`)
  await pausa(220)
}
const motivo = (seletor = '') => aba.avaliar(`document.querySelector(${JSON.stringify(`${seletor} .motivo-do-botao`)})?.textContent ?? ''`)
const desativado = (texto) =>
  aba.avaliar(`(() => { const b = [...document.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith(${JSON.stringify(texto)})); return b ? b.disabled : null })()`)
// Contratar pela carta da classe e assinar o contrato
const contratar = async (classe) => {
  const achou = await aba.avaliar(`(() => { const b = document.querySelector('[aria-label^=${JSON.stringify(`${classe}:`)}] .botao-de-acao'); if (!b || b.disabled) return false; b.click(); return true })()`)
  if (!achou) throw new Error(`não achei o Contratar de ${classe}`)
  await pausa(220)
  await passo('Assinar o contrato')
}
// Aceitar a missão pelo cartaz dela no quadro
const aceitarMissao = async (titulo) => {
  const achou = await aba.avaliar(`(() => { const b = document.querySelector('[aria-label=${JSON.stringify(titulo)}] .botao-de-acao'); if (!b || b.disabled) return false; b.click(); return true })()`)
  if (!achou) throw new Error(`não achei o Aceitar da missão "${titulo}"`)
  await pausa(250)
}
const salvo = () => aba.avaliar(`JSON.parse(localStorage.getItem('jogo-rpg:convidado') ?? 'null')?.progresso ?? null`)
const quantos = (progresso, id) => (progresso?.mochila ?? []).filter((item) => item.id === id).reduce((soma, item) => soma + item.quantidade, 0)
const irAoReino = async () => {
  // da Caravana (Parte 7) e da escolha do tipo de partida (Parte 44), primeiro de volta ao Mapa
  if (['Caravana', 'Tipo de partida'].includes(await aba.titulo()) && (await clicar('Voltar ao Mapa'))) await pausa(200)
  // Parte 69: dentro de uma seção do lugar, o "Voltar" leva ao lugar; de lá, o "Voltar ao Reino"
  for (let i = 0; i < 3 && (await aba.titulo()) !== 'Reino'; i++) {
    if (await clicar('Voltar ao Reino')) await pausa(200)
    else if (await clicar('Voltar')) await pausa(250)
  }
  await aba.esperarTela('Reino')
}

try {
  navegador = await abrirNavegador('reino', PASTA)
  aba = await navegador.novaAba('aba1')
  // a tela cheia de mentira (o Edge escondido não entra na de verdade): ver simularTelaCheia
  await aba.simularTelaCheia()
  console.log(`Site: ${vite.site}`)
  await aba.abrir(vite.site)

  console.log('1. Convidado novo e itens de teste (painel DEV)')
  await passo('Iniciar jogo')
  await passo('Jogar como convidado')
  await aba.esperarTela('Narrativa inicial')
  await passo('Continuar')
  await passo('Arqueiro')
  await passo('Escolher Arqueiro')
  await aba.esperarTela('Reino')

  console.log('1b. Visual novo (20/10): o Reino e o Mapa ilustrados, com clique de verdade em 1366×768 e em 1920×1080')
  await minimizarPainelDev()
  // Um ponto da tela pela posição em % da imagem (a tela tem a proporção dela)
  const pontoNaTela = (x, y) =>
    aba.avaliar(`(() => { const t = document.querySelector('.tela').getBoundingClientRect(); return { x: t.left + t.width * ${x} / 100, y: t.top + t.height * ${y} / 100 } })()`)
  // As dicas da primeira visita ficam abertas (a seção 7 confere a da Forja na primeira visita); elas não cobrem as
  // áreas clicadas aqui
  const sairDaTelaCheia = () => aba.avaliar(`(document.fullscreenElement && document.exitFullscreen(), true)`)
  const destinos = [
    ['guilda', 'Guilda'],
    ['mercado', 'Mercado'],
    ['forja', 'Forja'],
    ['mochila', 'Mochila'],
    ['arvores', 'Árvores de Habilidades'],
    ['salaoGloria', 'Salão da Glória'],
  ]
  for (const [largura, altura] of [
    [1366, 768],
    [1920, 1080],
  ]) {
    const tamanho = `${largura}×${altura}`
    await aba.cdp.enviar('Emulation.setDeviceMetricsOverride', { width: largura, height: altura, deviceScaleFactor: 1, mobile: false })
    await pausa(500)
    await irAoReino()
    // Partes 60 e 61: o Reino é a imagem nova (dia), com as placas desenhadas; cada uma é um botão no formato do desenho
    const reino = await aba.avaliar(`({
      fundo: document.querySelector('.cena-do-reino .cena-ilustrada-fundo')?.getAttribute('src') ?? '',
      botoesAntigos: [...document.querySelectorAll('.botao')].filter((b) => ['Guilda', 'Mercado', 'Forja', 'Mochila', 'Jogar'].includes(b.textContent.trim())).length,
      areas: [...document.querySelectorAll('.cena-do-reino button.area-da-cena')].map((b) => b.textContent.trim()),
    })`)
    conferir(
      `${tamanho}: o Reino tem a imagem nova e as 8 áreas de clique no desenho (botões com nome), sem os botões antigos`,
      reino.fundo.includes('cena-reino-dia') && reino.botoesAntigos === 0 && reino.areas.length === 8 && reino.areas.includes('Jogar') && reino.areas.includes('Configurações'),
      reino,
    )
    const naImagem = await aba.avaliar(`(() => {
      const t = document.querySelector('.tela').getBoundingClientRect()
      const r = document.querySelector('.area-da-cena[data-lugar="guilda"]').getBoundingClientRect()
      return { x: Math.round(((r.left - t.left) / t.width) * 1000) / 10, y: Math.round(((r.top - t.top) / t.height) * 1000) / 10 }
    })()`)
    conferir(`${tamanho}: a área cai no mesmo lugar da imagem (a da Guilda em 43,8% × 32,4%)`, Math.abs(naImagem.x - 43.8) < 0.4 && Math.abs(naImagem.y - 32.4) < 0.4, naImagem)
    const chegou = []
    for (const [id, nome] of destinos) {
      await aba.clicarNoElemento(`.area-da-cena[data-lugar="${id}"]`)
      await pausa(450)
      chegou.push(`${nome}: ${await aba.titulo()}`)
      await irAoReino()
    }
    conferir(`${tamanho}: clicar em cada placa desenhada leva ao lugar dela`, chegou.every((linha) => linha.split(': ')[0] === linha.split(': ')[1]), chegou)
    const coroa = await pontoNaTela((130 / 1600) * 100, (30 / 900) * 100)
    await aba.clicarNaTela(coroa.x, coroa.y)
    await pausa(450)
    const pelaCoroa = await aba.titulo()
    await irAoReino()
    await aba.clicarNoElemento('.area-da-cena[data-lugar="configuracoes"]')
    await pausa(300)
    const configuracoes = await aba.avaliar(`!!document.querySelector('[role="dialog"][aria-label="Configurações"]')`)
    await aba.apertar('esc')
    await pausa(250)
    conferir(`${tamanho}: o desenho em cima da placa também clica (a coroa leva ao Salão), e Configurações abre a janela`, pelaCoroa === 'Salão da Glória' && configuracoes, { pelaCoroa, configuracoes })
    // (depois de fechar uma janela, o Edge escondido só avisa o "mouse entrou" se o mouse sair e voltar)
    await aba.moverMouse(3, 3)
    await pausa(100)
    await aba.moverParaElemento('.area-da-cena[data-lugar="forja"]')
    await pausa(300)
    const emCima = await aba.avaliar(`(() => {
      const area = document.querySelector('.area-da-cena[data-lugar="forja"]')
      return { aceso: document.querySelector('[data-contorno="forja"]').classList.contains('contorno-aceso'), cursor: getComputedStyle(area).cursor }
    })()`)
    conferir(`${tamanho}: passar o mouse clareia a Forja (Parte 67.1: só um clareado fraco) e mostra o cursor de clique`, emCima.aceso && emCima.cursor === 'pointer', emCima)
    await aba.moverMouse(5, 5)

    // Mapa, pela placa JOGAR (a tela cheia entra nesse clique; aqui sai, para o tamanho ficar o da conferência)
    await aba.clicarNoElemento('.area-da-cena[data-lugar="jogar"]')
    await pausa(600)
    await sairDaTelaCheia()
    await pausa(400)
    const mapa = await aba.avaliar(`({ tela: document.querySelector('.tela .titulo')?.textContent, fundo: document.querySelector('.cena-do-mapa .cena-ilustrada-fundo')?.getAttribute('src') ?? '', cadeados: document.querySelectorAll('.placa-da-area-bloqueada .cadeado').length })`)
    conferir(`${tamanho}: JOGAR abre o Mapa com a imagem nova; Tundra, Vulcânico e Deserto com cadeado e "Em breve"`, mapa.tela === 'Mapa' && mapa.fundo.includes('cena-mapa') && mapa.cadeados === 3, mapa)
    const floresta = await pontoNaTela(27, 71)
    await aba.moverMouse(floresta.x, floresta.y)
    await aba.esperar(`getComputedStyle([...document.querySelectorAll('.placa-da-area')].find((p) => p.textContent.includes('Floresta')) ?? document.body).opacity === '1'`, 'a placa da Floresta acender', 2000).catch(() => {})
    const acesa = await aba.avaliar(`({ contorno: document.querySelector('[data-contorno="floresta"]').classList.contains('contorno-aceso'), acesos: document.querySelectorAll('.contorno-aceso').length, placa: getComputedStyle([...document.querySelectorAll('.placa-da-area')].find((p) => p.textContent.includes('Floresta'))).opacity })`)
    conferir(`${tamanho}: passar o mouse na Floresta acende o contorno dela e mostra o nome`, acesa.contorno && acesa.acesos === 1 && acesa.placa === '1', acesa)
    const tundra = await pontoNaTela(20.6, 28.9)
    await aba.clicarNaTela(tundra.x, tundra.y)
    await pausa(400)
    const naTundra = await aba.titulo()
    const castelo = await pontoNaTela(50.3, 44.4)
    await aba.clicarNaTela(castelo.x, castelo.y)
    await pausa(500)
    const peloCastelo = await aba.titulo()
    await aba.clicarNoElemento('.area-da-cena[data-lugar="jogar"]')
    await pausa(600)
    await sairDaTelaCheia()
    await pausa(300)
    const fazenda = await pontoNaTela(41.25, 45.5)
    await aba.clicarNaTela(fazenda.x, fazenda.y)
    await pausa(500)
    const pelaFazenda = await aba.titulo()
    await passo('Voltar ao Mapa')
    await pausa(300)
    // Parte 31 e 61: a arena do Planalto abre a escolha; a justa para 2 jogadores; Enter começa, e o atacar e o
    // defender de cada jogador contam no mesmo teclado (E do Jogador 1, Shift direito do Jogador 2)
    await aba.clicarNoElemento('.area-da-cena[data-lugar="arena"]')
    await pausa(300)
    await aba.clicar('Justa: 2 jogadores aqui')
    await pausa(800)
    const naJusta = await aba.titulo()
    const tecla = (code) => aba.avaliar(`(window.dispatchEvent(new KeyboardEvent('keydown', { code: '${code}', bubbles: true })), true)`)
    const teclasNaTela = await aba.avaliar(`document.querySelector('.justa-instrucoes')?.innerText.includes('W A S D') ?? false`)
    await tecla('Enter')
    await pausa(200)
    await tecla('KeyE')
    await tecla('ShiftRight')
    await pausa(100)
    const escolhas = await aba.avaliar(`window.__justa?.estado().jogadores.map((j) => j.escolha) ?? null`)
    conferir(
      `${tamanho}: a arena do Mapa abre a justa com as teclas na tela; E escolhe pelo Jogador 1 e o Shift direito pelo Jogador 2 (o mesmo teclado)`,
      naJusta === 'Justa' && teclasNaTela && escolhas?.join() === 'atacar,defender',
      { naJusta, teclasNaTela, escolhas },
    )
    await passo('Voltar ao Mapa')
    await pausa(300)
    const pelaFloresta = await pontoNaTela(27, 71)
    await aba.clicarNaTela(pelaFloresta.x, pelaFloresta.y)
    await pausa(500)
    const naFloresta = await aba.titulo()
    conferir(
      `${tamanho}: no Mapa, a Tundra (bloqueada) não abre; o castelo volta ao Reino; a Fazenda abre o minijogo; a Floresta abre a escolha do tipo de partida (Parte 44; depois vem a Caravana)`,
      naTundra === 'Mapa' && peloCastelo === 'Reino' && pelaFazenda === 'Minijogo da Fazenda' && naFloresta === 'Tipo de partida',
      { naTundra, peloCastelo, pelaFazenda, naFloresta },
    )
    await irAoReino()
    // Em JPG: o print do Reino em PNG passa de 4 MB em 1920×1080 e trava a conversa com o navegador
    const foto = await aba.cdp.enviar('Page.captureScreenshot', { format: 'jpeg', quality: 88 })
    writeFileSync(join(PASTA, `00-reino-${largura}.jpg`), Buffer.from(foto.data, 'base64'))
  }
  await aba.cdp.enviar('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false })
  await pausa(400)
  await abrirPainelDev()

  console.log('2. TEST-006, caso 1: comprar sem ouro')
  await passo('Mercado')
  await clicarItem('Pergaminho de redefinição')
  conferir(
    'comprar sem ouro: o botão fica apagado e diz o motivo (nada é comprado)',
    (await desativado('Comprar por 300')) === true && (await motivo()).startsWith('Ouro insuficiente: custa 300 e você tem 0'),
    await motivo(),
  )
  conferir('na grade, a oferta que o ouro não paga fica apagada', await aba.avaliar(`!!document.querySelector('button.slot.slot-apagado[aria-label^="Pergaminho de redefinição"]')`))
  // Catálogo de quem acabou de começar: tudo do beta, quase tudo ainda em silhueta (nunca encontrado)
  await passo('Catálogo')
  const catalogoNovo = await aba.avaliar(`({ total: document.querySelectorAll('.balcao-grade button.slot').length, silhuetas: document.querySelectorAll('.balcao-grade button.slot-silhueta').length })`)
  conferir('Catálogo no começo: tudo do beta, e o que nunca foi encontrado em silhueta', catalogoNovo.total >= 40 && catalogoNovo.silhuetas === catalogoNovo.total, catalogoNovo)
  await irAoReino()
  await passo('Itens de teste', true)
  await passo('Itens de teste', true) // duas vezes: ouro para os contratos
  await pausa(300)
  const comItens = await salvo()
  conferir('itens de teste na Mochila e ouro (só no npm run dev)', comItens?.ouro === 2000 && quantos(comItens, 'pocaoDeVida') === 6, { ouro: comItens?.ouro })

  console.log('3. TEST-006, caso 6: contrato permanente com o temporário da mesma classe ativo')
  await passo('Guilda')
  await passo('Contrato temporário')
  await contratar('Guerreiro')
  await passo('Contrato permanente')
  conferir(
    'a carta do Guerreiro avisa que encerra o temporário',
    (await aba.avaliar(`document.querySelector('[aria-label="Guerreiro: Contrato permanente"]')?.textContent ?? ''`)).includes('encerra o contrato temporário'),
  )
  await contratar('Guerreiro')
  await pausa(150)
  const contratado = await salvo()
  conferir('o permanente entra e o temporário da mesma classe vai embora', contratado.personagens.some((p) => p.classe === 'guerreiro') && !contratado.contratosTemporarios.some((c) => c.classe === 'guerreiro'), {
    personagens: contratado.personagens.map((p) => p.classe),
    temporarios: contratado.contratosTemporarios,
  })

  console.log('4. TEST-006, caso 2: vender e recomprar')
  await irAoReino()
  await passo('Mercado')
  await passo('Vender')
  await clicarItem('Poção de vida')
  const antesDeVender = await salvo()
  await passo('Vender 1 por', true)
  const vendeu = await salvo()
  conferir('vender soma metade do preço ao ouro e tira 1 da Mochila', vendeu.ouro === antesDeVender.ouro + 12 && quantos(vendeu, 'pocaoDeVida') === quantos(antesDeVender, 'pocaoDeVida') - 1, {
    ouro: [antesDeVender.ouro, vendeu.ouro],
  })
  await passo('Comprar')
  await clicarItem('Poção de vida')
  await passo('Comprar por 25', true)
  const recomprou = await salvo()
  conferir('recomprar desconta o preço cheio e a poção volta', recomprou.ouro === vendeu.ouro - 25 && quantos(recomprou, 'pocaoDeVida') === quantos(antesDeVender, 'pocaoDeVida'), { ouro: recomprou.ouro })
  conferir('a compra confirma o que aconteceu ("Você comprou 1 Poção de vida · −25 de ouro")', await mensagem().then((texto) => texto.includes('Você comprou 1 Poção de vida · −25 de ouro')), await mensagem())
  await aba.print('01-mercado')

  console.log('5. TEST-006, caso 3: missão de entrega depois de vender os itens')
  await irAoReino()
  await passo('Guilda')
  await passo('Missões')
  await aceitarMissao('Peles para o curtidor')
  conferir('aceitou a missão de entrega e ela já conta as peles da Mochila', (await aba.texto()).includes('Entregar 4 Pele de lobo (4/4)'))
  await irAoReino()
  await passo('Mercado')
  await passo('Vender')
  await clicarItem('Pele de lobo')
  await passo('Vender todos', true)
  await irAoReino()
  await passo('Guilda')
  conferir('vendidas as peles, a entrega fica incompleta de novo', (await aba.texto()).includes('Entregar 4 Pele de lobo (0/4)'))
  conferir(
    'entregar sem os itens: o botão fica apagado e explica (a recompensa não entra)',
    (await desativado('Entregar:')) === true && (await motivo('.missao-ativa')).includes('ainda não foi cumprida'),
    await motivo('.missao-ativa'),
  )

  console.log('6. Mochila: a grade com o item na mão, a lixeira e descartar com confirmação')
  await irAoReino()
  await passo('Mochila')
  await minimizarPainelDev()
  const tonicos = await quantoNaGrade('Tônico ligeiro')
  // Botão direito pega a metade (a maior); a lixeira pede confirmação; Cancelar devolve para a grade
  await naGrade('Tônico ligeiro', 'right')
  const metade = Math.ceil(tonicos / 2)
  conferir('Reino: o botão direito pega a metade (a maior) e deixa o resto no quadradinho', (await quantoNaGrade('Tônico ligeiro')) === tonicos - metade, { tonicos, ficou: await quantoNaGrade('Tônico ligeiro') })
  await aba.clicarNoElemento('.lixeira')
  await pausa(250)
  conferir(
    'Reino: soltar na lixeira pede confirmação, com o item, quantos e que some para sempre',
    (await aba.avaliar(`document.querySelector('.confirmacao-lixeira')?.textContent ?? ''`)).includes(`Descartar ${metade} Tônico ligeiro?`),
    await aba.avaliar(`document.querySelector('.confirmacao-lixeira')?.textContent ?? ''`),
  )
  await passo('Cancelar (volta para a grade)')
  conferir('Reino: Cancelar devolve para a grade (nada some do save)', (await quantoNaGrade('Tônico ligeiro')) === tonicos && quantos(await salvo(), 'tonicoLigeiro') === tonicos)
  // Clique pega a pilha inteira; clique no último quadradinho vazio põe lá (troca de lugar só na tela)
  const deOnde = await posicaoNaGrade('Tônico ligeiro')
  await naGrade('Tônico ligeiro')
  const ultimoLugar = (await aba.avaliar(`document.querySelectorAll('.celula-da-grade').length`)) - 1
  await naPosicao(ultimoLugar)
  conferir('Reino: clique pega a pilha e clique noutro quadradinho põe lá', (await posicaoNaGrade('Tônico ligeiro')) === ultimoLugar && ultimoLugar !== deOnde, { deOnde, ultimoLugar })
  await naGrade('Tônico ligeiro', 'right')
  await aba.clicarNoElemento('.lixeira')
  await pausa(250)
  await passo(`Sim, descartar ${metade}`)
  conferir('Reino: confirmado na lixeira, a metade sai do save, com a mensagem', quantos(await salvo(), 'tonicoLigeiro') === tonicos - metade && (await mensagem()).startsWith(`Você descartou ${metade} Tônico ligeiro`), await mensagem())
  // O Descartar… do detalhe continua (para quem usa o teclado): o último clicado aparece no detalhe (pegar e pôr de volta)
  const elixir = await posicaoNaGrade('Elixir do foco')
  await naPosicao(elixir)
  await naPosicao(elixir)
  await passo('Descartar…')
  conferir('descartar pede a quantidade e confirma o item, quantos e o que acontece', (await aba.texto()).includes('Quantos?') && (await aba.avaliar(`document.querySelector('.descartar-confirmacao')?.textContent ?? ''`)).includes('Descartar 1 Elixir do foco? Ele some para sempre'))
  const antesDeDescartar = quantos(await salvo(), 'elixirDoFoco')
  await passo('Sim, descartar 1')
  conferir('confirmado, o item sai da Mochila, com a confirmação do que aconteceu', quantos(await salvo(), 'elixirDoFoco') === antesDeDescartar - 1 && (await mensagem()).startsWith('Você descartou 1 Elixir do foco'))
  await abrirPainelDev()

  console.log('7. TEST-006, caso 5: arma de outra classe; Forja comprar e fabricar')
  await irAoReino()
  await passo('Forja')
  conferir('no alto, a trilha mostra onde se está ("Reino › Forja › Equipar")', (await aba.avaliar(`document.querySelector('.trilha')?.innerText.split(String.fromCharCode(10)).map((parte) => parte.trim()).filter(Boolean).join(' ') ?? ''`)) === 'Reino › Forja › Equipar', await aba.avaliar(`document.querySelector('.trilha')?.innerText ?? ''`))
  // Parte 11: a Forja não tem a dica da primeira visita (quem explica é o ferreiro); o "?" abre o "Como funciona"
  conferir('na primeira visita da Forja não aparece a dica (o NPC já explicou)', !(await aba.avaliar(`!!document.querySelector('.dica-da-tela')`)))
  await passo('?')
  conferir('o "?" abre o "Como funciona" da Forja', (await aba.texto()).includes('Como funciona: Forja'))
  await aba.apertar('esc')
  conferir('Esc fecha a janela e fica na Forja', !(await aba.texto()).includes('Como funciona: Forja') && (await aba.titulo()) === 'Forja')
  const arcosAntes = quantos(await salvo(), 'arcoDeCaca')
  await aba.avaliar(`(() => { document.querySelector('button[aria-label^="Arma:"]').click(); return true })()`)
  await pausa(200)
  conferir('o boneco mostra os 7 espaços em volta', (await aba.avaliar(`document.querySelectorAll('.boneco-da-forja .espaco-do-boneco').length`)) === 7)
  await clicarItem('Espada curta', '.forja-equipar')
  conferir(
    'equipar arma de outra classe: apagada na grade, e o botão apagado explica',
    (await desativado('Equipar Espada curta')) === true && (await motivo('.forja-equipar')) === 'Espada curta é só para Guerreiro.',
    await motivo('.forja-equipar'),
  )
  await clicarItem('Arco de caça', '.forja-equipar')
  conferir(
    'antes de equipar, a comparação mostra a Agilidade subindo (em verde)',
    await aba.avaliar(`[...document.querySelectorAll('.comparacao .mudanca-boa')].some((m) => m.textContent.startsWith('Agilidade'))`),
  )
  await passo('Equipar Arco de caça')
  const equipou = await salvo()
  conferir('a arma da própria classe é equipada e sai da Mochila', equipou.personagens.find((p) => p.classe === 'arqueiro').equipamento.arma === 'arcoDeCaca' && quantos(equipou, 'arcoDeCaca') === arcosAntes - 1)
  await passo('Fabricar')
  // As peles foram vendidas no caso 3: o Elmo de ferro (que pede 1) diz o que falta; as Manoplas de ferro saem
  await clicarItem('Elmo de ferro', '.balcao')
  conferir(
    'fabricar sem os materiais: o botão fica apagado, diz o que falta e nada é gasto',
    (await desativado('Fabricar Elmo de ferro')) === true && (await motivo('.balcao')) === 'Falta 1 Pele de lobo.' && (await salvo()).ouro === equipou.ouro,
    await motivo('.balcao'),
  )
  conferir('a receita mostra os materiais com o que tem (em vermelho o que falta)', await aba.avaliar(`!!document.querySelector('.receita .troca-item-falta')`))
  await clicarItem('Manoplas de ferro', '.balcao')
  await passo('Fabricar Manoplas de ferro')
  const fabricou = await salvo()
  conferir(
    'com os materiais, fabricar consome materiais e ouro e o equipamento aparece',
    quantos(fabricou, 'manoplasDeFerro') === quantos(equipou, 'manoplasDeFerro') + 1 &&
      quantos(fabricou, 'minerioDeFerro') === quantos(equipou, 'minerioDeFerro') - 3 &&
      quantos(fabricou, 'presaDeJavali') === quantos(equipou, 'presaDeJavali') - 1 &&
      fabricou.ouro === equipou.ouro - 80,
    { mensagem: await mensagem() },
  )
  await aba.print('02-forja')
  await aba.apertar('esc')
  await pausa(200)
  conferir('Esc faz o mesmo que o Voltar: da Forja ao Reino', (await aba.titulo()) === 'Reino')

  console.log('8. Árvores: atributos e habilidades')
  await irAoReino()
  await passo('Árvores', true)
  await passo('Arqueiro') // a primeira aba é a do Guerreiro, contratado agora (sem pontos livres)
  await aba.avaliar(`(() => { const li = [...document.querySelectorAll('.atributos-da-arvore li')].find((l) => l.textContent.startsWith('Força')); const mais = [...li.querySelectorAll('button')].at(-1); mais.click(); mais.click(); return true })()`)
  await pausa(150)
  await passo('Aplicar', true)
  const aplicou = await salvo()
  const arqueiro = aplicou.personagens.find((p) => p.classe === 'arqueiro')
  conferir('aplicar fixa os pontos (Força +2, 2 pontos a menos)', arqueiro.atributos.forca === 12 && arqueiro.pontosDeAtributo === 18, { forca: arqueiro.atributos.forca, livres: arqueiro.pontosDeAtributo })
  await passo('Habilidades')
  for (let i = 0; i < 4; i++) await passo('Evoluir', true)
  await passo('Chuva de flechas', true)
  await passo('Aprender', true)
  await passo('Pôr numa tecla')
  const habilidades = (await salvo()).personagens.find((p) => p.classe === 'arqueiro')
  conferir('a raiz no nível 5 libera o ramo; a nova vai para a tecla 2', habilidades.habilidades.tiroPerfurante === 5 && habilidades.ativas.join() === 'tiroPerfurante,chuvaDeFlechas', habilidades.ativas)
  await aba.print('03-arvore')

  console.log('9. Mochila da partida: Preparação, Tab e E; missão de matar; conquista')
  await irAoReino()
  await passo('Guilda')
  await passo('Abandonar', true)
  await passo('Sim, abandonar')
  await aceitarMissao('Caçar lobos')
  await irAoReino()
  await passo('Jogar')
  await passo('Floresta')
  await aba.passarPelaCaravana()
  // Parte 63: a mochila da partida abre pela carroça "MOCHILA DA PARTIDA"
  await aba.clicar('Mochila da partida')
  await pausa(300)
  await clicarItem('Poção de vida', '.mochila-da-preparacao')
  await clicarItem('Poção de vida', '.mochila-da-preparacao')
  conferir(
    'Preparação: clicar à esquerda leva para a mochila da partida, e a barra mostra o peso',
    (await aba.avaliar(`!!document.querySelector('.mochila-da-preparacao button.slot[aria-label^="Poção de vida: levando 2"]')`)) &&
      (await aba.avaliar(`document.querySelector('.mochila-da-preparacao .barra-texto')?.textContent ?? ''`)).startsWith('Peso 2 de'),
  )
  const pocoesAntes = quantos(await salvo(), 'pocaoDeVida')
  await aba.clicar('Pronto')
  await pausa(200)
  await clicarDeVerdade('Começar partida')
  await aba.esperar(`!!${CENA}?.lider`, 'a partida', 20000)
  await pausa(800)
  conferir('a partida começa com as 2 poções na mochila da partida', await cena(`c.mochila.itens.some((i) => i.id === 'pocaoDeVida' && i.quantidade === 2)`))
  // Tela cheia (ajustes de 14/10): entra no clique de Começar partida, com o X discreto no canto
  conferir('o clique em Começar partida pede a tela cheia dentro do clique (no Edge escondido, a de mentira) e mostra o X para sair', (await emTelaCheia()) && (await aba.avaliar(`!!document.querySelector('.sair-da-tela-cheia') && window.__telaCheia.noClique > 0`)), await aba.avaliar(`window.__telaCheia`))
  // (no início do bioma não há mob por perto: fora de combate, o Esc pausa)
  await aba.esperar(`!${CENA}.emCombate`, 'estar fora de combate', 9000)
  await aba.avaliar(`(document.exitFullscreen(), true)`)
  await pausa(600)
  conferir('saiu da tela cheia sem pedir (o Esc do navegador): vale como Esc, pausa e aparece "Voltar à tela cheia"', (await aba.texto()).includes('Continuar') && (await aba.avaliar(`!!document.querySelector('[aria-label="Pausa"]')`)) && (await aba.avaliar(`!!document.querySelector('.voltar-a-tela-cheia')`)))
  await passo('Continuar')
  await clicarDeVerdade('.voltar-a-tela-cheia')
  conferir('"Voltar à tela cheia" volta', await emTelaCheia())
  // De 1366×768 a 1920×1080: o jogo ocupa a tela inteira, sem cortar, e a mira cai no ponto certo
  await aba.cdp.enviar('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await pausa(700)
  const grande = await aba.avaliar(`(() => { const m = document.querySelector('.moldura').getBoundingClientRect(); const t = document.querySelector('.arena canvas').getBoundingClientRect(); return { moldura: [Math.round(m.width), Math.round(m.height)], canvas: [Math.round(t.left), Math.round(t.top), Math.round(t.width), Math.round(t.height)] } })()`)
  await aba.moverMouse(grande.canvas[0] + (400 / 1600) * grande.canvas[2], grande.canvas[1] + (300 / 900) * grande.canvas[3])
  await pausa(200)
  const ponteiro = await cena(`({ x: Math.round(c.input.activePointer.x), y: Math.round(c.input.activePointer.y) })`)
  conferir('em 1920×1080 o jogo ocupa a tela inteira e a mira cai no ponto certo', grande.moldura[0] === 1920 && grande.moldura[1] === 1080 && grande.canvas[2] === 1920 && Math.abs(ponteiro.x - 400) <= 2 && Math.abs(ponteiro.y - 300) <= 2, { ...grande, ponteiro })
  await aba.cdp.enviar('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false })
  await pausa(500)
  await clicarDeVerdade('.sair-da-tela-cheia')
  conferir('o X sai da tela cheia (sem pausar e sem o "Voltar à tela cheia")', !(await emTelaCheia()) && !(await aba.avaliar(`!!document.querySelector('.voltar-a-tela-cheia, [aria-label="Pausa"]')`)))
  await cena(`(c.lider.vida = 10, true)`)
  await minimizarPainelDev()
  await aba.apertar('i')
  await pausa(300)
  const mochilaAberta = () => aba.avaliar(`!!document.querySelector('[role="dialog"][aria-label="Mochila"]')`)
  conferir(
    'Tab abre a "MOCHILA" no meio da tela, com o peso, sem pausar',
    (await mochilaAberta()) &&
      !(await aba.avaliar(`document.body.innerText.includes('Continuar partida')`)) &&
      (await aba.avaliar(`document.querySelector('.janela-mochila .barra-texto')?.textContent ?? ''`)).startsWith('Peso 2 /') &&
      (await aba.avaliar(`(() => { const r = document.querySelector('.janela-mochila').getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - innerWidth / 2) < 40 && Math.abs(r.top + r.height / 2 - innerHeight / 2) < 80 })()`)),
  )
  // Com a mochila aberta o Líder não anda (o jogo continua rodando)
  const antesDeAndar = await cena(`({ x: Math.round(c.lider.x), y: Math.round(c.lider.y), tempo: c.agora })`)
  await aba.segurar(['d'], 500)
  const depoisDeAndar = await cena(`({ x: Math.round(c.lider.x), y: Math.round(c.lider.y), tempo: c.agora })`)
  conferir('com a mochila aberta o Líder não anda, e o jogo não pausa', depoisDeAndar.x === antesDeAndar.x && depoisDeAndar.y === antesDeAndar.y && depoisDeAndar.tempo - antesDeAndar.tempo > 300, { antesDeAndar, depoisDeAndar })
  // Passar o mouse mostra o nome e o efeito; com o mouse em cima, E usa no Líder
  await aba.moverParaElemento(celula('Poção de vida'))
  await pausa(250)
  conferir('passar o mouse num item mostra o nome e o que ele faz', (await aba.avaliar(`document.querySelector('.caixinha-do-item')?.textContent ?? ''`)).includes('Recupera 40% da vida'))
  await aba.apertar('e')
  await pausa(300)
  const usou = await cena(`({ vida: c.lider.vida, pocoes: c.mochila.itens.find((i) => i.id === 'pocaoDeVida')?.quantidade ?? 0, noChao: c.itensNoChao.length })`)
  conferir('com o mouse na poção, E usa no Líder: a vida sobe e sobra 1 (e não pega nada do chão)', usou.vida > 10 && usou.pocoes === 1, usou)
  // Jogar no chão (ajustes da partida, 14/10): DADO 3 poções QUANDO pego a metade (2) e clico fora ENTÃO fica 1 e 2 caem com 30 s
  await cena(`(() => { c.mochila.itens.find((i) => i.id === 'pocaoDeVida').quantidade += 2; return true })()`)
  await pausa(400)
  await naGrade('Poção de vida', 'right')
  conferir('botão direito pega a metade (2 de 3) e deixa 1 no quadradinho', (await quantoNaGrade('Poção de vida')) === 1 && (await aba.avaliar(`!!document.querySelector('.item-na-mao')`)))
  const fora = await aba.avaliar(`(() => { const r = document.querySelector('.janela-mochila').getBoundingClientRect(); return { x: Math.max(20, r.left - 120), y: r.top + r.height / 2 } })()`)
  await aba.clicarNaTela(fora.x, fora.y)
  await pausa(300)
  const descartou = await cena(`({ naMochila: c.mochila.itens.find((i) => i.id === 'pocaoDeVida')?.quantidade ?? 0, noChao: c.itensNoChao.filter((i) => i.item.id === 'pocaoDeVida').map((i) => ({ q: i.quantidade, falta: i.expiraEm - c.agora, perto: Math.hypot(i.x - c.lider.x, i.y - c.lider.y) < 80 })) })`)
  conferir('clique fora da janela com 2 na mão: fica 1 na mochila e 2 caem perto do Líder, com o tempo de 30 s (sem confirmação)', descartou.naMochila === 1 && descartou.noChao.length === 1 && descartou.noChao[0].q === 2 && descartou.noChao[0].falta > 28000 && descartou.noChao[0].falta <= 30000 && descartou.noChao[0].perto && (await mochilaAberta()), descartou)
  // Fechar com item na mão devolve
  await naGrade('Poção de vida')
  await aba.apertar('esc')
  await pausa(300)
  conferir('Esc fecha a mochila (sem pausar)', !(await mochilaAberta()) && !(await aba.avaliar(`document.body.innerText.includes('Continuar partida')`)))
  const depoisDeFechar = await cena(`c.mochila.itens.find((i) => i.id === 'pocaoDeVida')?.quantidade ?? 0`)
  await aba.apertar('i')
  await pausa(300)
  conferir('fechar com item na mão devolve para a mochila (nada cai no chão)', depoisDeFechar === 1 && (await quantoNaGrade('Poção de vida')) === 1 && !(await aba.avaliar(`!!document.querySelector('.item-na-mao')`)))
  await aba.apertar('i')
  await pausa(300)
  await abrirPainelDev()
  await cena(`(() => { c.invencivel = true; for (const l of c.inimigos.filter((i) => i.tipo === 'lobo').slice(0, 2)) c.acertar(l, 99999, c.lider, 0, c.lider); return true })()`)
  await pausa(300)
  conferir('derrotar lobos avisa a missão no HUD', (await aba.texto()).includes('Missão: 2/8 lobo'))
  await aba.print('04-partida')
  await passo('Vitória')
  await aba.esperarTela('Resumo', 8000)
  await pausa(400)
  const depoisDaPartida = await salvo()
  conferir('no fim, sai do Reino só a poção usada', quantos(depoisDaPartida, 'pocaoDeVida') === pocoesAntes - 1, { antes: pocoesAntes, depois: quantos(depoisDaPartida, 'pocaoDeVida') })
  conferir('a missão de matar avançou (2/8)', depoisDaPartida.missaoAtiva?.progresso === 2, depoisDaPartida.missaoAtiva)
  conferir('a primeira partida conclui a conquista "Primeiros passos", com aviso', depoisDaPartida.conquistas?.primeirosPassos === true && (await aba.texto()).includes('Conquista: Primeiros passos'))

  console.log('10. Minijogo do Lago (uma rodada de 30 s)')
  await passo('Jogar novamente')
  await passo('Lago')
  await passo('Começar rodada', true)
  const pescou = await aba.avaliar(`(async () => {
    const fim = Date.now() + 31500
    while (Date.now() < fim) {
      const boia = document.querySelector('.boia-fisgando')
      if (boia) boia.click()
      await new Promise((r) => setTimeout(r, 120))
    }
    return document.querySelector('.minijogo')?.innerText ?? ''
  })()`)
  await pausa(400)
  const aposLago = await salvo()
  conferir('a rodada acaba e o peixe vai para a Mochila, sem contar como partida', pescou.includes('Fim da rodada') && quantos(aposLago, 'peixe') > 0 && aposLago.estatisticas.partidasJogadas === depoisDaPartida.estatisticas.partidasJogadas, {
    peixes: quantos(aposLago, 'peixe'),
  })
  await aba.print('05-lago')
  // Minijogos diários (ajustes de 14/10): 3 rodadas por dia; a rodada conta ao começar, mesmo saindo no meio
  conferir('a rodada contou no dia de Brasília, e a tela mostra "Rodadas hoje: 2 de 3 · renova em ..."', aposLago.minijogosDoDia?.rodadas?.lago === 1 && /Rodadas hoje: 2 de 3 · renova em \d\d:\d\d/.test(await aba.texto()), aposLago.minijogosDoDia)
  for (let i = 0; i < 2; i++) {
    await passo(i === 0 ? 'Jogar de novo' : 'Começar rodada', i > 0)
    await pausa(300)
    await clicar('Entendi') // a dica da primeira visita, se ainda estiver aberta (o Esc fecharia ela primeiro)
    await aba.apertar('esc')
    await aba.esperarTela('Mapa')
    if (i === 0) await passo('Lago')
  }
  // (Parte 61: o Lago é uma área do Mapa ilustrado; as rodadas ficam na placa dele)
  const semRodadas = await aba.avaliar(`(() => { const placa = [...document.querySelectorAll('.placa-da-area')].find((p) => p.querySelector('strong')?.textContent === 'Lago'); return { apagado: document.querySelector('.area-da-cena[data-lugar="lago"]')?.getAttribute('aria-disabled') === 'true', texto: placa?.querySelector('span')?.textContent ?? '' } })()`)
  conferir('sair no meio também gasta; depois das 3 do dia, o Lago fica apagado no Mapa ("0 de 3"), e a Mina continua com 3', semRodadas.apagado === true && semRodadas.texto.startsWith('Rodadas hoje: 0 de 3') && (await aba.texto()).includes('Rodadas hoje: 3 de 3'), semRodadas)

  console.log('10b. A Fazenda e a Mina desenhadas (Parte 11b)')
  const pontosDoPlacar = () => aba.avaliar(`Number(document.querySelector('.minijogo-placar strong')?.textContent ?? -1)`)
  await passo('Fazenda')
  await passo('Começar rodada', true)
  await clicar('Entendi')
  await aba.esperar(`!!document.querySelector('.canteiro-madura')`, 'um canteiro madurar', 9000)
  const fazendaDesenhada = await aba.avaliar(`(() => { const campo = document.querySelector('.minijogo-campo'); const botao = campo.querySelector('.canteiro'); return { canvas: !!campo.querySelector('canvas.cena-do-minijogo'), canteiros: campo.querySelectorAll('.canteiro').length, semCor: getComputedStyle(botao).backgroundColor === 'rgba(0, 0, 0, 0)', dentro: botao.getBoundingClientRect().right <= campo.getBoundingClientRect().right + 1 } })()`)
  await aba.avaliar(`(document.querySelector('.canteiro-madura').click(), true)`)
  await pausa(250)
  conferir('a Fazenda é um desenho (canvas) com os 9 canteiros clicáveis por cima, sem cor; colher a planta madura dá 1 ponto', fazendaDesenhada.canvas && fazendaDesenhada.canteiros === 9 && fazendaDesenhada.semCor && fazendaDesenhada.dentro && (await pontosDoPlacar()) === 1, fazendaDesenhada)
  await aba.print('05b-fazenda')
  await aba.apertar('esc')
  await aba.esperarTela('Mapa')
  await passo('Mina')
  await passo('Começar rodada', true)
  await clicar('Entendi')
  const pedraAntes = await aba.avaliar(`document.querySelector('.pedra-da-mina').style.left + ',' + document.querySelector('.pedra-da-mina').style.top`)
  for (let i = 0; i < 3; i++) {
    await aba.avaliar(`(document.querySelector('.pedra-da-mina').click(), true)`)
    await pausa(150)
  }
  const mina = await aba.avaliar(`(() => { const campo = document.querySelector('.minijogo-campo'); const pedra = campo.querySelector('.pedra-da-mina'); return { canvas: !!campo.querySelector('canvas.cena-do-minijogo'), rotulo: pedra.getAttribute('aria-label'), lugar: pedra.style.left + ',' + pedra.style.top } })()`)
  conferir('a Mina é um desenho (canvas); 3 golpes quebram a pedra (1 ponto) e a pedra nova aparece noutro lugar', mina.canvas && (await pontosDoPlacar()) === 1 && mina.rotulo === 'Pedra: faltam 3 golpes' && mina.lugar !== pedraAntes, { ...mina, pedraAntes })
  await aba.print('05c-mina')
  await aba.apertar('esc')
  await aba.esperarTela('Mapa')
  await passo('Voltar ao Reino')
  await aba.esperarTela('Reino')
  await passo('Jogar')
  await aba.esperarTela('Mapa')

  console.log('11. TEST-006, caso 4: abandonar com ouro abaixo da multa')
  await passo('Voltar ao Reino')
  await aba.esperarTela('Reino')
  await passo('Guilda')
  await passo('Abandonar', true)
  await passo('Sim, abandonar')
  await aceitarMissao('O Ogro da Floresta')
  await irAoReino()
  await passo('Mercado')
  await clicarItem('Poção de vida')
  for (let i = 0; i < 400 && (await salvo()).ouro >= 25; i++) await clicar('Comprar por 25', true)
  await pausa(300)
  const pobre = await salvo()
  await irAoReino()
  await passo('Guilda')
  await passo('Abandonar', true)
  conferir('o aviso mostra a multa e que o ouro vai ficar em zero', (await aba.texto()).includes('o ouro vai ficar em zero'), pobre.ouro)
  await passo('Sim, abandonar')
  const abandonou = await salvo()
  conferir('com ouro abaixo da multa, o ouro fica em zero e a missão sai', abandonou.ouro === 0 && abandonou.missaoAtiva === null, { antes: pobre.ouro, depois: abandonou.ouro })

  console.log('11b. Interface (Fase 4.5): filtros, trocas, Catálogo, o "?" e o aviso de conquista')
  await irAoReino()
  await passo('Mochila')
  const todos = await nomesNaGrade('.balcao-grade')
  await passo('Consumíveis', true)
  const acesos = await aba.avaliar(`[...document.querySelectorAll('.balcao-grade .celula-da-grade')].filter((b) => b.querySelector('.slot:not(.slot-vazio):not(.slot-apagado)')).map((b) => b.getAttribute('aria-label'))`)
  const depoisDoFiltro = await nomesNaGrade('.balcao-grade')
  conferir(
    'Mochila: o filtro Consumíveis deixa acesos só poções e aceleradores, sem tirar ninguém do lugar',
    acesos.length > 0 && acesos.length < todos.length && acesos.every((nome) => /^(Poção|Tônico|Elixir)/.test(nome)) && JSON.stringify(depoisDoFiltro) === JSON.stringify(todos),
    { todos: todos.length, acesos },
  )
  await irAoReino()
  await passo('Mercado')
  await passo('Trocar')
  conferir(
    'Trocar: cada troca mostra "você dá" ⇄ "você recebe", e a que falta item fica com o botão apagado e o motivo',
    (await aba.avaliar(`document.querySelectorAll('.troca').length`)) >= 3 && (await aba.avaliar(`!!document.querySelector('.troca .motivo-do-botao')`)),
  )
  await passo('Catálogo')
  const catalogo = await aba.avaliar(`({ total: document.querySelectorAll('.balcao-grade button.slot').length, silhuetas: document.querySelectorAll('.balcao-grade button.slot-silhueta').length, texto: document.querySelector('.balcao-grade .nota')?.textContent ?? '' })`)
  conferir('Catálogo depois dos itens de teste: tudo encontrado, nada em silhueta (os vistos ficam no save)', catalogo.total >= 40 && catalogo.silhuetas === 0 && catalogo.texto.includes(`Você já encontrou ${catalogo.total} de ${catalogo.total}`), catalogo)
  await aba.print('06-catalogo')
  await passo('?')
  conferir('o "?" abre a explicação da tela', (await aba.avaliar(`document.querySelector('[role=dialog]')?.getAttribute('aria-label') ?? ''`)) === 'Como funciona: Mercado')
  await aba.apertar('esc')
  conferir('Esc fecha a explicação', !(await aba.avaliar(`!!document.querySelector('[role=dialog]')`)))
  await irAoReino()
  await passo('Mochila')
  await aba.avaliar(`(() => { [...document.querySelectorAll('.avisos .aviso button')].forEach((b) => b.click()); return true })()`)
  await passo('Itens de teste', true) // +1000 de ouro: pode concluir a conquista "Cofre cheio"
  await pausa(300)
  const conquista = await aba.avaliar(`!!document.querySelector('.avisos-de-conquista .aviso-de-conquista')`)
  if (conquista) {
    await pausa(6500)
    conferir('o aviso de conquista fica no canto e some sozinho', !(await aba.avaliar(`!!document.querySelector('.avisos-de-conquista .aviso-de-conquista')`)))
  }

  console.log('12. TEST-006, caso 7: recarregar a página e conferir que tudo persistiu')
  const antesDeRecarregar = await salvo()
  await aba.abrir(vite.site)
  await passo('Iniciar jogo')
  await passo('Jogar como convidado')
  await aba.esperarTela('Reino', 15000)
  const depoisDeRecarregar = await salvo()
  const resumo = (p) => ({
    ouro: p.ouro,
    mochila: [...p.mochila].sort((a, b) => a.id.localeCompare(b.id)),
    personagens: p.personagens.map((um) => ({ classe: um.classe, atributos: um.atributos, habilidades: um.habilidades, ativas: um.ativas, equipamento: um.equipamento })),
    missao: p.missaoAtiva,
    conquistas: p.conquistas,
  })
  conferir('depois de recarregar, ouro, Mochila, personagens, missão e conquistas continuam iguais', JSON.stringify(resumo(antesDeRecarregar)) === JSON.stringify(resumo(depoisDeRecarregar)))

  console.log('14. Carregamento da partida (ajustes de 14/10): progresso, falha com "Tentar de novo" e o fade')
  // A página recarregou: o Phaser ainda não foi baixado nesta página. Bloqueado, o carregamento falha com uma mensagem clara
  await aba.cdp.enviar('Network.enable')
  await aba.cdp.enviar('Network.setCacheDisabled', { cacheDisabled: true })
  await aba.cdp.enviar('Network.setBlockedURLs', { urls: ['*phaser*', '*criarJogo*'] })
  await passo('Jogar')
  await passo('Floresta')
  await aba.passarPelaCaravana()
  await passo('Começar partida')
  await aba.esperar(`!!document.querySelector('.carregando-a-partida')`, 'a tela de carregamento', 5000)
  conferir('ao começar, aparece a tela de carregamento com a barra, a etapa e uma dica', await aba.avaliar(`(() => { const t = document.querySelector('.carregando-a-partida')?.innerText ?? ''; return t.includes('Dica:') || t.includes('Tentar de novo') })()`))
  await aba.esperar(`(document.querySelector('.carregando-a-partida')?.innerText ?? '').includes('Tentar de novo')`, 'a mensagem de falha', 15000)
  conferir('sem o motor do jogo, a falha vira uma mensagem clara com "Tentar de novo" (nunca tela branca)', (await aba.texto()).includes('Não deu para carregar a partida'))
  await aba.print('09-carregamento-falhou')
  await aba.cdp.enviar('Network.setBlockedURLs', { urls: [] })
  // O navegador guarda a falha do motor: "Tentar de novo" recarrega a página, e a partida começa de novo pelo caminho normal
  await passo('Tentar de novo')
  await aba.esperar(`document.readyState === 'complete' && !!document.querySelector('.moldura') && !document.querySelector('.carregando-a-partida')`, 'a página recarregar', 20000)
  await aba.esperarTela('Tela inicial', 15000)
  await passo('Iniciar jogo')
  await passo('Jogar como convidado')
  await aba.esperarTela('Reino', 15000)
  conferir('"Tentar de novo" recarrega a página sem perder nada: o Reino volta com o ouro de antes', (await salvo()).ouro === depoisDeRecarregar.ouro, { antes: depoisDeRecarregar.ouro, agora: (await salvo()).ouro })
  await passo('Jogar')
  await passo('Floresta')
  await aba.passarPelaCaravana()
  await passo('Começar partida')
  await aba.esperar(`!!${CENA}?.lider`, 'a partida depois de recarregar', 25000)
  await aba.esperar(`!document.querySelector('.carregando-a-partida')`, 'a tela de carregamento sumir', 5000)
  conferir('com a internet de volta, a partida carrega e a tela de carregamento some', !(await aba.avaliar(`!!document.querySelector('.carregando-a-partida')`)))

  const erros = await aba.avaliar(`window.__erros ?? []`)
  conferir('nenhum erro no console', erros.length === 0, erros.slice(0, 5))
} catch (erro) {
  estado.falhas++
  console.log('  ERRO', erro.message)
  await aba?.print('erro').catch(() => {})
}

parar()
console.log(`\n${estado.total - estado.falhas} de ${estado.total} conferências passaram${estado.falhas ? `; ${estado.falhas} falharam` : ''}. Prints em ${PASTA}`)
await desligar(estado.falhas ? 1 : 0)
