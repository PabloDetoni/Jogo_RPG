// Prints rápidos de algumas telas (Parte 53), no computador ou num celular deitado, no claro ou no escuro, para conferir
// uma mudança sem rodar o npm run prints inteiro. Joga como convidado (Guerreiro) com os itens de teste e vai a cada tela
// pelo painel DEV. Uso: npm run prints:rapidos -- salaoGloria,criarConta,esqueciSenha [escuro] [celular|640x360]
// Os prints vão para testes-do-navegador/rapidos/<tela>[-escuro][-celular].png
import { abrirNavegador, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const [lista = 'reino', ...opcoes] = process.argv.slice(2)
const escuro = opcoes.includes('escuro')
const tamanhoDoCelular = opcoes.find((o) => o === 'celular' || /^\d+x\d+$/.test(o))
const [largura, altura] = (tamanhoDoCelular && tamanhoDoCelular !== 'celular' ? tamanhoDoCelular : '844x390').split('x').map(Number)
const pasta = 'testes-do-navegador/rapidos'
const vite = await ligarVite(5241)
const navegador = await abrirNavegador('rapidos', pasta)
try {
  const aba = await navegador.novaAba('rapidos')
  if (tamanhoDoCelular) await aba.emularCelular({ largura, altura })
  await aba.abrir(vite.site)
  await aba.esperar(`!!document.querySelector('.painel-dev select')`, 'o painel DEV', 20000)
  const irPara = (tela) =>
    aba.avaliar(`(() => {
      const select = document.querySelector('.painel-dev select')
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(select, ${JSON.stringify(tela)})
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })()`)
  const precisaDeJogo = lista.split(',').some((t) => !['telaInicial', 'login', 'criarConta', 'esqueciSenha', 'novaSenha', 'confirmeEmail', 'escolherApelido'].includes(t))
  if (precisaDeJogo) {
    await irPara('login')
    await pausa(400)
    await aba.clicar('Jogar como convidado')
    await aba.esperarTela('Narrativa inicial', 15000)
    await aba.clicar('Continuar')
    await pausa(300)
    await aba.clicar('Guerreiro', false)
    await pausa(200)
    await aba.clicar('Escolher Guerreiro')
    await aba.esperarTela('Reino', 15000)
    await aba.avaliar(`[...document.querySelectorAll('.painel-dev button')].find((b) => /Itens de teste/.test(b.textContent))?.click()`)
  }
  if (escuro) {
    await aba.avaliar(`[...document.querySelectorAll('button')].find((b) => b.textContent.includes('Configurações'))?.click()`)
    await pausa(400)
    await aba.avaliar(`[...document.querySelectorAll('[role=switch]')].find((b) => /Tema/.test(b.textContent))?.click()`)
    await pausa(200)
    await aba.apertar('esc')
  }
  for (const tela of lista.split(',')) {
    await irPara(tela)
    await pausa(1600)
    await aba.avaliar(`(() => { for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Entendi') b.click() })()`)
    await pausa(300)
    // Parte 69: "rodada" começa a rodada dos minijogos (para ver o desenho da cena)
    if (process.argv.includes('rodada') && (await aba.avaliar(`(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim().startsWith('Começar rodada')); b?.click(); return !!b })()`))) await pausa(2600)
    await aba.avaliar(`document.querySelectorAll('.painel-dev, .barra-de-teste, .painel-dev-mini').forEach((e) => (e.style.visibility = 'hidden'))`)
    const nome = `${tela}${escuro ? '-escuro' : ''}${tamanhoDoCelular ? '-celular' : ''}`
    await aba.print(nome)
    console.log(`  ok   ${pasta}/${nome}.png`)
  }
} finally {
  await navegador.fechar()
  await vite.fechar()
}
process.exit(0)
