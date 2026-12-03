// Parte 52: prints da página de conferência das letras (letras.html, só no npm run dev), no claro, no escuro e no celular
// deitado. Uso: npm run prints:letras. Os prints vão para testes-do-navegador/letras/ e para documentacao/letras/.
import { copyFileSync, mkdirSync } from 'node:fs'
import { abrirNavegador, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const pasta = 'testes-do-navegador/letras'
const destino = '../documentacao/letras'
const vite = await ligarVite(5237)
const navegador = await abrirNavegador('letras', pasta)
mkdirSync(destino, { recursive: true })
try {
  const aba = await navegador.novaAba('letras')
  for (const [nome, busca, celular] of [
    ['claro', '', false],
    ['escuro', '?escuro', false],
    ['celular', '', true],
  ]) {
    if (celular) await aba.emularCelular({ largura: 915, altura: 412 })
    await aba.abrir(`${vite.site}letras.html${busca}`)
    await aba.esperar(`document.fonts.check('16px "Pixelify Sans"') && document.fonts.check('16px "Numeros do Jogo"', '0') && document.querySelectorAll('section').length > 5`, 'a página das letras', 15000)
    await pausa(800)
    const altura = await aba.avaliar('document.documentElement.scrollHeight')
    if (!celular) await aba.cdp.enviar('Emulation.setDeviceMetricsOverride', { width: 1366, height: altura, deviceScaleFactor: 1, mobile: false })
    await pausa(400)
    await aba.print(`letras-${nome}`)
    copyFileSync(`${pasta}/letras-${nome}.png`, `${destino}/letras-${nome}.png`)
    console.log(`  ok   print letras-${nome}`)
  }
} finally {
  await navegador.fechar()
  await vite.fechar()
}
process.exit(0)
