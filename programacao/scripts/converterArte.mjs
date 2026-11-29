// Converter uma imagem (as do ChatGPT) em pixel art de verdade para o Ateliê (Parte 32, 29/11).
// Uso:
//   npm run converter:arte -- <imagem.png> --tamanho 32 --nome <nome> [--itens] [--cores 16] [--sem-cores-do-jogo]
//     --tamanho: 32 para personagens, 16 para itens, 64 para chefes; --itens grava em documentacao/arte-itens (senão,
//     em documentacao/arte-personagens); --cores: o máximo de cores (16 a 24).
//   npm run converter:arte -- --testar   confere o conversor com imagens de exemplo geradas aqui (pixels de tamanhos
//     misturados no fundo xadrez, uma imagem borrada no fundo branco) e com os desenhos do Pablo (saem idênticos).
// Gera <nome>.atelie.json, <nome>.png, <nome>_previa-8x.png e <nome>_lado-a-lado.png (o original e o resultado).
// O passo a passo para o Claude: documentacao/arte-personagens/COMO-CONVERTER.md
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { ampliar, caixaDoDesenho, converter, coresDe, escreverPng, ladoALado, lerPng, projetoDoAtelie } from './conversorDeArte.mjs'

const RAIZ = resolve('..')
const PERSONAGENS = join(RAIZ, 'documentacao', 'arte-personagens')
const ITENS = join(RAIZ, 'documentacao', 'arte-itens')
const args = process.argv.slice(2)
const opcao = (nome, padrao) => {
  const i = args.indexOf(`--${nome}`)
  return i >= 0 ? args[i + 1] : padrao
}

// As cores que o jogo já usa: as dos desenhos do Pablo
function coresDoJogo() {
  const cores = new Map()
  for (const arquivo of readdirSync(PERSONAGENS).filter((a) => a.endsWith('.png') && !a.includes('_') && !a.startsWith('folha'))) {
    for (const c of coresDe(lerPng(readFileSync(join(PERSONAGENS, arquivo))))) cores.set(c.join(), c)
  }
  return [...cores.values()]
}

function salvar(pasta, nome, original, img, relatorio) {
  mkdirSync(pasta, { recursive: true })
  writeFileSync(join(pasta, `${nome}.atelie.json`), JSON.stringify(projetoDoAtelie(img, nome)))
  writeFileSync(join(pasta, `${nome}.png`), escreverPng(img))
  writeFileSync(join(pasta, `${nome}_previa-8x.png`), escreverPng(ampliar(img, 8, { xadrez: true })))
  writeFileSync(join(pasta, `${nome}_lado-a-lado.png`), escreverPng(ladoALado(original, img, 8)))
  console.log(`${nome}: fundo ${relatorio.fundo}, "pixel grande" de ${relatorio.celula} px, ${relatorio.cores} cores, ${relatorio.soltos} pixels soltos tirados, ${relatorio.fechados} pontos do contorno fechados${relatorio.jaEraPixelArt ? ' (já era pixel art de verdade: ficou igual)' : ''}`)
  console.log(`  em ${pasta}: ${nome}.atelie.json, ${nome}.png, ${nome}_previa-8x.png, ${nome}_lado-a-lado.png`)
}

if (args.includes('--testar')) await testar()
else {
  const arquivo = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1]?.startsWith('--') !== true)
  if (!arquivo) {
    console.log('Uso: npm run converter:arte -- <imagem.png> --tamanho 32 --nome <nome> [--itens] [--cores 16]')
    process.exit(1)
  }
  const tamanho = Number(opcao('tamanho', 32))
  const nome = opcao('nome', basename(arquivo).replace(/\.[^.]+$/, ''))
  const itens = args.includes('--itens')
  const maximoDeCores = Math.min(24, Math.max(2, Number(opcao('cores', 16))))
  const original = lerPng(readFileSync(resolve(arquivo)))
  const { img, relatorio } = converter(original, { tamanho, maximoDeCores, coresDoJogo: args.includes('--sem-cores-do-jogo') ? [] : coresDoJogo(), apoiarEmbaixo: !itens })
  salvar(itens ? ITENS : PERSONAGENS, nome, original, img, relatorio)
}

// ---------- O teste do conversor ----------
async function testar() {
  const PASTA = resolve('testes-do-navegador', 'converter-arte')
  mkdirSync(PASTA, { recursive: true })
  let falhas = 0
  const conferir = (nome, ok, detalhe) => {
    console.log(`${ok ? '  ok   ' : '  FALHOU'} ${nome}${detalhe !== undefined ? ' → ' + JSON.stringify(detalhe) : ''}`)
    if (!ok) falhas++
  }
  // um desenho de 16 × 16 conhecido: contorno escuro, corpo de duas cores, um olho de 1 pixel e um bloco 2 × 2 de outra cor
  const desenho = { largura: 16, altura: 16, dados: Buffer.alloc(16 * 16 * 4) }
  const pintar = (x, y, cor) => desenho.dados.set([...cor, 255], (y * 16 + x) * 4)
  for (let y = 3; y < 15; y++) for (let x = 3; x < 13; x++) pintar(x, y, x === 3 || x === 12 || y === 3 || y === 14 ? [32, 32, 40] : y < 9 ? [59, 125, 216] : [216, 71, 59])
  pintar(6, 6, [255, 255, 255])
  for (const [x, y] of [[9, 10], [10, 10], [9, 11], [10, 11]]) pintar(x, y, [255, 213, 74])
  // compara pela caixa de cada um (o conversor põe o desenho no meio do grid)
  const igualAoDesenho = (img) => {
    const ca = caixaDoDesenho(desenho)
    const cb = caixaDoDesenho(img)
    if (!cb || ca.largura !== cb.largura || ca.altura !== cb.altura) return 0
    let iguais = 0
    for (let i = 0; i < ca.largura * ca.altura; i++) {
      const [x, y] = [i % ca.largura, Math.floor(i / ca.largura)]
      const a = desenho.dados.subarray(((ca.y0 + y) * 16 + ca.x0 + x) * 4, ((ca.y0 + y) * 16 + ca.x0 + x) * 4 + 4)
      const b = img.dados.subarray(((cb.y0 + y) * 16 + cb.x0 + x) * 4, ((cb.y0 + y) * 16 + cb.x0 + x) * 4 + 4)
      const ok = (a[3] < 128 && b[3] < 128) || (a[3] >= 128 && b[3] >= 128 && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 30)
      if (ok) iguais++
    }
    return iguais / (ca.largura * ca.altura)
  }
  // 1. "pixels" de tamanhos misturados (11, 12 e 13 px) no xadrez falso de transparência
  const larguras = Array.from({ length: 16 }, (_, i) => [12, 11, 13, 12][i % 4])
  const inicios = larguras.reduce((l, w) => [...l, l[l.length - 1] + w], [0])
  const total = inicios[16]
  const misturado = { largura: total, altura: total, dados: Buffer.alloc(total * total * 4) }
  const celulaEm = (v) => inicios.findIndex((ini, i) => v >= ini && v < inicios[i + 1])
  for (let y = 0; y < total; y++)
    for (let x = 0; x < total; x++) {
      const p = desenho.dados.subarray((celulaEm(y) * 16 + celulaEm(x)) * 4, (celulaEm(y) * 16 + celulaEm(x)) * 4 + 4)
      const xadrez = (Math.floor(x / 10) + Math.floor(y / 10)) % 2 ? [204, 204, 204, 255] : [255, 255, 255, 255]
      misturado.dados.set(p[3] ? p : xadrez, (y * total + x) * 4)
    }
  writeFileSync(join(PASTA, 'exemplo-misturado.png'), escreverPng(misturado))
  const r1 = converter(lerPng(readFileSync(join(PASTA, 'exemplo-misturado.png'))), { tamanho: 16, apoiarEmbaixo: false })
  salvar(PASTA, 'exemplo-misturado-convertido', misturado, r1.img, r1.relatorio)
  conferir('pixels de tamanhos misturados no xadrez falso: o fundo sai e o desenho volta ao grid de 16 × 16 (com o olho de 1 pixel e o bloco 2 × 2)', igualAoDesenho(r1.img) >= 0.98 && r1.relatorio.fundo === 'xadrez', { igual: igualAoDesenho(r1.img), ...r1.relatorio })

  // 2. borrado: células de 10 px, a borda de cada célula misturada com a vizinha, no fundo branco
  const borrado = { largura: 180, altura: 180, dados: Buffer.alloc(180 * 180 * 4) }
  const corEm = (x, y) => {
    const cx = Math.floor((x - 10) / 10)
    const cy = Math.floor((y - 10) / 10)
    if (cx < 0 || cy < 0 || cx > 15 || cy > 15) return [255, 255, 255]
    const p = desenho.dados.subarray((cy * 16 + cx) * 4, (cy * 16 + cx) * 4 + 4)
    return p[3] ? [p[0], p[1], p[2]] : [255, 255, 255]
  }
  for (let y = 0; y < 180; y++)
    for (let x = 0; x < 180; x++) {
      const soma = [0, 0, 0]
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) corEm(x + dx, y + dy).forEach((v, i) => (soma[i] += v))
      const ruido = ((x * 7 + y * 13) % 9) - 4
      borrado.dados.set([...soma.map((s) => Math.max(0, Math.min(255, Math.round(s / 25) + ruido))), 255], (y * 180 + x) * 4)
    }
  writeFileSync(join(PASTA, 'exemplo-borrado.png'), escreverPng(borrado))
  const r2 = converter(lerPng(readFileSync(join(PASTA, 'exemplo-borrado.png'))), { tamanho: 16, apoiarEmbaixo: false })
  salvar(PASTA, 'exemplo-borrado-convertido', borrado, r2.img, r2.relatorio)
  conferir('borrado e com ruído no fundo branco: cada célula vira uma cor só, sem meio pixel', igualAoDesenho(r2.img) >= 0.95 && r2.relatorio.celula === 10, { igual: igualAoDesenho(r2.img), ...r2.relatorio })

  // 3. os desenhos do Pablo saem idênticos
  const doPablo = readdirSync(PERSONAGENS).filter((a) => a.endsWith('.png') && !a.includes('_') && !a.startsWith('folha'))
  for (const arquivo of doPablo) {
    const original = lerPng(readFileSync(join(PERSONAGENS, arquivo)))
    const { img, relatorio } = converter(original, { tamanho: 32, coresDoJogo: coresDoJogo(), apoiarEmbaixo: true })
    conferir(`o desenho do Pablo "${arquivo}" sai idêntico`, Buffer.compare(img.dados, original.dados) === 0, relatorio)
  }
  console.log(`${falhas ? `${falhas} falharam` : 'tudo certo'}. Arquivos em ${PASTA}`)
  process.exit(falhas ? 1 : 0)
}
