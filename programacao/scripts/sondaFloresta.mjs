// Sonda temporária (Parte 18): entra na Floresta e tira prints em alguns lugares, com o FPS. Apagar depois.
// Uso: node scripts/sondaFloresta.mjs <pasta> [x,y x,y ...]
import { abrirNavegador, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const [pasta = 'sonda-floresta', ...lugares] = process.argv.slice(2)
const vite = await ligarVite(5203)
const navegador = await abrirNavegador('sonda', `testes-do-navegador/${pasta}`)
const clicar = (aba, texto, comeco = false) =>
  aba.avaliar(`(() => { const b = [...document.querySelectorAll('button')].filter((b) => !b.disabled).find((b) => ${comeco ? `b.textContent.trim().startsWith(${JSON.stringify(texto)})` : `b.textContent.trim() === ${JSON.stringify(texto)}`}); if (!b) return false; b.click(); return true })()`)
try {
  const aba = await navegador.novaAba('aba1')
  await aba.abrir(vite.site)
  await clicar(aba, 'Iniciar jogo')
  await aba.esperarTela('Login')
  await clicar(aba, 'Jogar como convidado')
  await aba.esperarTela('Narrativa inicial')
  await clicar(aba, 'Continuar')
  await pausa(300)
  await clicar(aba, 'Arqueiro')
  await pausa(200)
  await clicar(aba, 'Escolher Arqueiro')
  await aba.esperarTela('Reino')
  await clicar(aba, 'Jogar')
  await aba.esperarTela('Mapa')
  await clicar(aba, 'Floresta')
  await aba.passarPelaCaravana()
  await clicar(aba, 'Começar partida')
  const CENA = `window.__jogoDaPartida.scene.getScene('arena')`
  await aba.esperar(`!!${CENA}?.lider && !!${CENA}.exploracao`, 'a partida', 30000)
  await pausa(1500)
  await clicar(aba, 'Encher grupo')
  await pausa(800)
  await aba.avaliar(`(document.querySelectorAll('.painel-dev, .painel-dev-mini, .barra-de-teste').forEach((p) => (p.style.visibility = 'hidden')), true)`)
  await aba.avaliar(`([...document.querySelectorAll('.dica-da-tela button, button')].find((b) => b.textContent.trim() === 'Entendi')?.click(), true)`)
  const fps = () => aba.avaliar(`Math.round(window.__jogoDaPartida.loop.actualFps)`)
  await aba.print('01-inicio')
  console.log('início', await fps(), 'FPS')
  let i = 2
  for (const lugar of lugares) {
    const [x, y] = lugar.split(',').map(Number)
    await aba.avaliar(`(() => { const c = ${CENA}; c.invencivel = true; const p = c.lugarLivre(c.lider.tamanho, { x: ${x}, y: ${y} }, c.lider, 6); c.lider.colocarEm(p.x, p.y); c.cameras.main.centerOn(p.x, p.y); return true })()`)
    await pausa(1500)
    await aba.print(String(i++).padStart(2, '0') + `-${x}-${y}`)
    console.log(lugar, await fps(), 'FPS')
    console.log('objetosNoPonto', JSON.stringify(await aba.avaliar(`(() => { const c = ${CENA}; return c.children.list.filter((o) => o.visible && o.texture && Math.abs(o.x - (c.lider.x - 130)) < 90 && Math.abs(o.y - c.lider.y) < 120).map((o) => [o.texture.key, Math.round(o.x), Math.round(o.y), o.depth]) })()`)))
    console.log('pedrasPerto', JSON.stringify(await aba.avaliar(`(() => { const c = ${CENA}; return { lider: [Math.round(c.lider.x), Math.round(c.lider.y)], pedras: c.mapa.obstaculos.filter((o) => (o.tipo === 'pedra' || o.tipo === 'arvore') && Math.abs(o.x - c.lider.x) < 700 && Math.abs(o.y - c.lider.y) < 400).map((o) => [o.tipo, o.x, o.y, o.largura, o.gigante ? 'G' : '']), cach: (c.cachoeiras ?? []).length } })()`)))
  }
  await aba.apertar('tab')
  await pausa(900)
  await aba.print('99-mapa-grande')
} catch (erro) {
  console.log('ERRO', erro.message)
} finally {
  await navegador.fechar()
  await vite.fechar()
  process.exit(0)
}
