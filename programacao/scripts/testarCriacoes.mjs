// Roteiro da Parte 21: um mob de cada corpo e comportamento criado pela equipe, "aprovado" (no npm run dev, as
// criações de teste vão pelo localStorage "criacoesDeTeste", o mesmo caminho das aprovadas do banco), e o NPC. Confere
// que cada um nasce na região escolhida, com a classe do comportamento e o desenho do corpo, e que age certo: o "como o
// lobo" persegue, o pacífico foge, o bando nasce junto. Uso: npm run testar:criacoes (liga o Vite e um Edge escondido)
import { abrirNavegador, criarConferencias, ligarVite, pausa } from './ferramentasDoNavegador.mjs'

const CENA = `window.__jogoDaPartida.scene.getScene('arena')`
// a imagem do teste: um desenho do Pablo que o Vite serve (no jogo de verdade, o PNG do Ateliê no armazenamento)
const imagem = '/src/assets/arte/herois/heroi-mago.png'
const campos = (corpo, comportamento, extra = {}) => ({ corpo, comportamento, vida: '400', dano: '10', velocidade: '120', xp: '5', ouro: '2', regiao: 'facil', quantidade: '1', ...extra })
const criacoes = [
  { id: 9001, tipo: 'mob', nome: 'Lobo de teste', descricao: 'persegue', imagem, campos: campos('quadrupede', 'lobo') },
  { id: 9002, tipo: 'mob', nome: 'Atirador de teste', descricao: 'atira', imagem, campos: campos('humanoide', 'atirador') },
  { id: 9003, tipo: 'mob', nome: 'Bando de teste', descricao: 'em grupo', imagem, campos: campos('amorfo', 'bando') },
  { id: 9004, tipo: 'mob', nome: 'Pacífico de teste', descricao: 'foge', imagem, campos: campos('quadrupede', 'pacifico') },
  { id: 9005, tipo: 'mob', nome: 'Tanque de teste', descricao: 'lento', imagem, campos: campos('humanoide', 'tanqueLento') },
  { id: 9006, tipo: 'personagem', nome: 'Velho de teste', descricao: 'Cuidado com as aranhas!', imagem, campos: { corpo: 'humanoide', comportamento: 'paradoComFala' } },
]

const vite = await ligarVite(5207)
const navegador = await abrirNavegador('criacoes', 'testes-do-navegador/criacoes')
const { conferir, estado, parar } = criarConferencias(async () => {
  await navegador.fechar()
  await vite.fechar()
  process.exit(1)
})
try {
  const aba = await navegador.novaAba('aba1')
  await aba.abrir(vite.site)
  await aba.avaliar(`(localStorage.setItem('criacoesDeTeste', ${JSON.stringify(JSON.stringify(criacoes))}), true)`)
  await aba.abrir(vite.site)
  const cena = (expr) => aba.avaliar(`(() => { const c = ${CENA}; return ${expr} })()`)
  await aba.clicar('Iniciar jogo')
  await aba.esperarTela('Login')
  await aba.clicar('Jogar como convidado')
  await aba.esperarTela('Narrativa inicial')
  await aba.clicar('Continuar')
  await pausa(300)
  await aba.clicar('Arqueiro')
  await aba.clicar('Escolher Arqueiro')
  await aba.esperarTela('Reino')
  await aba.clicar('Jogar')
  await aba.esperarTela('Mapa')
  await aba.clicar('Floresta')
  await aba.passarPelaCaravana()
  await aba.clicar('Começar partida')
  await aba.esperar(`!!${CENA}?.lider && !!${CENA}.exploracao`, 'a partida', 30000)
  await pausa(1500)

  console.log('1. Cada mob criado nasce na Fácil, com a classe do comportamento e o desenho do corpo')
  const nasceram = await cena(`c.inimigos.filter((i) => String(i.tipo).startsWith('criado9')).map((i) => ({ tipo: i.tipo, classe: i.constructor.name, regiao: i.regiao, corpo: i.desenhoEmCodigo?.corpo ?? null, quadrado: i.quadrado.visible, velocidade: i.config.velocidade, vida: i.vidaMaxima }))`)
  const de = (tipo) => nasceram.filter((m) => m.tipo === tipo)
  conferir('o "como o lobo" nasceu (corpo a corpo, quadrúpede)', de('criado9001').length >= 1 && de('criado9001')[0].classe === 'MobVermelho' && de('criado9001')[0].corpo === 'quadrupede', de('criado9001'))
  conferir('o atirador nasceu (atira de longe, humanoide)', de('criado9002').length >= 1 && de('criado9002')[0].classe === 'Atirador' && de('criado9002')[0].corpo === 'humanoide', de('criado9002'))
  conferir('o bando nasceu em grupo (ele e mais 2 iguais, amorfos)', de('criado9003').length >= 2 && de('criado9003').every((m) => m.corpo === 'amorfo'), de('criado9003').length)
  conferir('o pacífico nasceu (foge, como o cervo)', de('criado9004').length >= 1 && de('criado9004')[0].classe === 'AnimalPacifico', de('criado9004'))
  conferir('o tanque lento nasceu (corpo a corpo)', de('criado9005').length >= 1 && de('criado9005')[0].classe === 'MobVermelho', de('criado9005'))
  conferir('todos na Fácil, desenhados com a imagem (sem o quadrado)', nasceram.length >= 6 && nasceram.every((m) => m.regiao === 'facil' && !m.quadrado), nasceram.length)

  console.log('2. Agem certo')
  await cena(`(c.invencivel = true, true)`)
  const colocarPerto = (tipo, dx) =>
    cena(`(() => { const m = c.inimigos.find((i) => i.tipo === '${tipo}' && !i.morto); c.inimigos.filter((i) => i !== m && !i.morto && !String(i.tipo).startsWith('criado') && Math.hypot(i.x - m.x, i.y - m.y) < 900).forEach((i) => c.matarInimigo(i)); const p = c.lugarLivre(c.lider.tamanho, { x: m.x + ${dx}, y: m.y }, c.lider, 4); c.lider.colocarEm(p.x, p.y); c.cameras.main.centerOn(p.x, p.y); return true })()`)
  await colocarPerto('criado9001', 200)
  await aba.esperar(`${CENA}.inimigos.find((i) => i.tipo === 'criado9001' && !i.morto)?.perseguindo`, 'o lobo criado perseguir', 5000).catch(() => {})
  conferir('o "como o lobo" persegue o grupo', await cena(`Boolean(c.inimigos.find((i) => i.tipo === 'criado9001' && !i.morto)?.perseguindo)`))
  await aba.print('01-lobo-criado')
  await colocarPerto('criado9004', 150)
  await cena(`(() => { const m = c.inimigos.find((i) => i.tipo === 'criado9004' && !i.morto); c.acertar(m, 5, c.lider, 0, c.lider); return true })()`)
  await pausa(700)
  conferir('o pacífico, atacado, foge e não revida', await cena(`(() => { const m = c.inimigos.find((i) => i.tipo === 'criado9004' && !i.morto); return Boolean(m?.fugindo) && !m.perseguindo })()`))
  await colocarPerto('criado9003', 250)
  await pausa(600)
  await aba.print('02-bando-amorfo')
  const andou = await cena(`(() => { const m = c.inimigos.find((i) => i.tipo === 'criado9003' && !i.morto); const d = m.desenhoEmCodigo.grafico; return { sy: d.scaleY, sx: d.scaleX } })()`)
  await pausa(400)
  const depois = await cena(`(() => { const m = c.inimigos.find((i) => i.tipo === 'criado9003' && !i.morto); const d = m.desenhoEmCodigo.grafico; return { sy: d.scaleY, sx: d.scaleX } })()`)
  conferir('o amorfo treme como geleia (a escala muda com o tempo)', Math.abs(andou.sy - depois.sy) > 0.001, { andou, depois })

  console.log('3. O NPC criado')
  const npc = await cena(`(() => { const n = (c.npcsCriados ?? [])[0]; if (!n) return null; c.lider.colocarEm(n.x + 100, n.y); c.cameras.main.centerOn(n.x, n.y); return { nome: n.npc.nome, x: n.x, y: n.y } })()`)
  conferir('o NPC criado está perto do início do bioma', Boolean(npc), npc)
  await pausa(500)
  conferir('chegando perto, ele fala', await cena(`Boolean((c.npcsCriados ?? [])[0]?.texto.visible)`))
  await aba.print('03-npc-criado')
  await aba.avaliar(`(localStorage.removeItem('criacoesDeTeste'), true)`)
} catch (erro) {
  conferir(`o roteiro chegou ao fim (${erro.message})`, false)
} finally {
  parar()
  console.log(`\n${estado.total - estado.falhas} de ${estado.total} conferências passaram${estado.falhas ? `; ${estado.falhas} falharam` : ''}.`)
  await navegador.fechar()
  await vite.fechar()
  process.exit(estado.falhas ? 1 : 0)
}
