// Prints das 3 propostas de tela inicial (Parte 41), no claro, no escuro e no celular deitado. Uso: npm run prints:propostas
// Abre /?tela-inicial=1, 2 e 3 (só valem no npm run dev) e confere que cada uma tem o nome do jogo, Iniciar jogo, Como
// jogar, o Salão da Glória e as Configurações, que Iniciar leva ao Login e Como jogar abre as instruções, e que nada fica
// cortado no celular. Os prints vão para documentacao/propostas-da-tela-inicial/ (para o Pablo escolher).
import { copyFileSync, mkdirSync } from 'node:fs'
import { abrirNavegador, criarConferencias, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const pasta = 'testes-do-navegador/propostas-da-tela-inicial'
const destino = '../documentacao/propostas-da-tela-inicial'
const vite = await ligarVite(5236)
const navegador = await abrirNavegador('propostas', pasta)
const { conferir, estado, parar } = criarConferencias(async () => {
  await navegador.fechar()
  await vite.fechar()
  process.exit(1)
})
const nomes = { 1: 'herois', 2: 'mapa', 3: 'portao' }
mkdirSync(destino, { recursive: true })

async function abrirProposta(aba, n) {
  await aba.abrir(`${vite.site}?tela-inicial=${n}`)
  await aba.esperar(`!!document.querySelector('.tela-inicial-proposta')`, `a proposta ${n}`, 15000)
  await aba.avaliar(`(() => { for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Entendi') b.click() })()`)
  await pausa(1800)
}

async function trocarTema(aba) {
  await aba.clicar('Configurações')
  await pausa(300)
  await aba.avaliar(`(() => { for (const b of document.querySelectorAll('button, [role=switch], input')) if (/tema|escuro/i.test(b.textContent + (b.getAttribute('aria-label') ?? ''))) { b.click(); return true } })()`)
  await pausa(300)
  await aba.apertar('esc')
  await pausa(600)
}

try {
  for (const tema of ['claro', 'escuro']) {
    console.log(`Computador, tema ${tema}`)
    const aba = await navegador.novaAba(`computador-${tema}`)
    if (tema === 'escuro') {
      await abrirProposta(aba, 1)
      await trocarTema(aba)
    }
    for (const n of [1, 2, 3]) {
      await abrirProposta(aba, n)
      const tem = await aba.avaliar(`(() => {
        const textos = [...document.querySelectorAll('button')].map((b) => b.textContent.trim())
        return { nome: !!document.querySelector('.nome-do-jogo-titulo'), iniciar: textos.includes('Iniciar jogo'), comoJogar: textos.includes('Como jogar'), salao: textos.some((t) => t.includes('Salão da Glória')), configuracoes: textos.some((t) => t.includes('Configurações')) }
      })()`)
      conferir(`proposta ${n} (${nomes[n]}, ${tema}): o nome, Iniciar jogo, Como jogar, o Salão da Glória e as Configurações`, Object.values(tem).every(Boolean), tem)
      const arquivo = `${n}-${nomes[n]}-${tema}`
      await aba.print(arquivo)
      copyFileSync(`${pasta}/${arquivo}.png`, `${destino}/${arquivo}.png`)
      if (tema === 'claro' && n === 1) {
        await aba.clicar('Como jogar')
        await pausa(300)
        const janela = await aba.avaliar(`!!document.querySelector('[role=dialog]')`)
        await aba.apertar('esc')
        await pausa(300)
        await aba.clicar('Iniciar jogo')
        await aba.esperarTela('Login')
        conferir('Como jogar abre as instruções e Iniciar jogo leva ao Login (como na tela de sempre)', janela)
      }
    }
    // a tela de sempre continua a da fogueira (sem o ?tela-inicial)
    if (tema === 'claro') {
      await aba.abrir(vite.site)
      await pausa(800)
      conferir('sem o ?tela-inicial, a tela inicial continua a da fogueira', await aba.avaliar(`!!document.querySelector('.tela-inicial-com-fogueira') && !document.querySelector('.tela-inicial-proposta')`))
    }
    await aba.fechar()
  }
  console.log('Celular deitado (Pixel 7)')
  const celular = await navegador.novaAba('celular')
  await celular.emularCelular({ largura: 915, altura: 412 })
  for (const n of [1, 2, 3]) {
    await abrirProposta(celular, n)
    const problemas = await celular.problemasNaTela()
    conferir(`proposta ${n} no celular: nada cortado nem fora da tela`, problemas.foraDaTela.length === 0 && problemas.cortados.length === 0, problemas)
    const arquivo = `${n}-${nomes[n]}-celular`
    await celular.print(arquivo)
    copyFileSync(`${pasta}/${arquivo}.png`, `${destino}/${arquivo}.png`)
  }
} catch (erro) {
  console.log(`  ERRO ${erro.message}`)
  estado.falhas++
} finally {
  parar()
  await navegador.fechar()
  await vite.fechar()
}
console.log(`${estado.total - estado.falhas} de ${estado.total} conferências passaram${estado.falhas ? `; ${estado.falhas} falharam` : ''}. Prints em ${destino}`)
process.exit(estado.falhas ? 1 : 0)
