import { useEffect, useRef } from 'react'
import { pintarFormasNoCanvas } from '../../componentes/ui/formasNoCanvas.js'
import { fazendaDesenhada } from '../../dados/minijogos.js'
import { pecasDoBoneco } from '../../regras/bonecos.js'
import { etapaDoCanteiro, lugarDoCanteiro } from '../../regras/minijogos.js'
import { heroi, ladrilhar, peca } from './pecasDosMinijogos.js'

// A Fazenda desenhada (Parte 11b de 11/2026), como a pesca do Lago: um canvas com os 9 canteiros e o bonequinho em
// blocos do Líder. Cada canteiro cresce em etapas que dá para ver (broto, planta, maduro com brilho, murcho); clicando,
// o bonequinho anda até o canteiro e, se estava maduro, a planta pula do canteiro para ele. As regras são as de sempre
// (regras/minijogos.js): o canvas só desenha. Os botões de cada canteiro ficam por cima (Minijogo.jsx), nos lugares de
// lugarDoCanteiro. Com "reduzir movimento", o bonequinho vai direto e nada balança.
// canteiros: os da regra; inicio: o performance.now() do começo da rodada; colheita: { indice, quando, ponto } do
// último clique; boneco: { cor, chapeu }.
export default function CenaDaFazenda({ canteiros, inicio, colheita, boneco }) {
  const canvas = useRef(null)
  const atual = useRef({ canteiros, inicio, colheita, boneco })
  useEffect(() => {
    atual.current = { canteiros, inicio, colheita, boneco }
  }, [canteiros, inicio, colheita, boneco])

  useEffect(() => {
    const quadro = canvas.current
    const ctx = quadro?.getContext('2d')
    if (!ctx) return undefined
    const parado = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    // o que só o desenho guarda: onde o bonequinho está, para onde vai e as plantas pulando
    const mundo = { x: fazendaDesenhada.boneco.x, y: fazendaDesenhada.boneco.y, alvo: null, lado: 'direita', pulos: [], ultima: null, antes: null }
    let pedido = 0
    const desenhar = (tempo) => {
      const passo = mundo.antes === null ? 0 : Math.min(0.05, (tempo - mundo.antes) / 1000)
      mundo.antes = tempo
      andarDoBoneco(mundo, atual.current.colheita, passo, parado)
      pintarFazenda(ctx, tempo, atual.current, mundo, parado)
      pedido = requestAnimationFrame(desenhar)
    }
    pedido = requestAnimationFrame(desenhar)
    return () => cancelAnimationFrame(pedido)
  }, [])

  return <canvas ref={canvas} className="cena-do-minijogo" width={fazendaDesenhada.largura} height={fazendaDesenhada.altura} aria-hidden="true" />
}

// Onde o bonequinho fica para colher o canteiro: dentro dele, do lado esquerdo da planta (sem cobrir o vizinho)
function lugarParaColher(indice) {
  const lugar = lugarDoCanteiro(indice, fazendaDesenhada.canteiros)
  return { x: lugar.x + 26, y: lugar.y + lugar.altura / 2 + 2 }
}

function andarDoBoneco(mundo, colheita, passo, parado) {
  // um clique novo: o bonequinho vai até o canteiro; se colheu, a planta pula até ele
  if (colheita && colheita !== mundo.ultima) {
    mundo.ultima = colheita
    mundo.alvo = lugarParaColher(colheita.indice)
    if (colheita.ponto) mundo.pulos.push({ indice: colheita.indice, quando: colheita.quando, ate: mundo.alvo })
  }
  if (!mundo.alvo) return
  const dx = mundo.alvo.x - mundo.x
  const dy = mundo.alvo.y - mundo.y
  const distancia = Math.hypot(dx, dy)
  if (Math.abs(dx) > 2) mundo.lado = dx < 0 ? 'esquerda' : 'direita'
  const anda = parado ? distancia : fazendaDesenhada.boneco.velocidade * passo
  if (distancia <= anda) {
    mundo.x = mundo.alvo.x
    mundo.y = mundo.alvo.y
    mundo.andando = false
  } else {
    mundo.x += (dx / distancia) * anda
    mundo.y += (dy / distancia) * anda
    mundo.andando = true
  }
}

function pintarFazenda(ctx, tempo, { canteiros, inicio, boneco }, mundo, parado) {
  const { largura, altura, cores, msDaPlanta, msDaColheita } = fazendaDesenhada
  const t = parado ? 0 : tempo / 1000
  const agoraDaRodada = performance.now() - inicio
  ctx.clearRect(0, 0, largura, altura)
  // Parte 69: com a folha de peças pronta, a horta em pixel art (a grama, a cerca, a terra arada, as plantas e o herói)
  if (pintarHortaEmPixel(ctx, t, { canteiros, boneco }, mundo, agoraDaRodada, parado)) return
  // a grama, com tufos parados (sempre nos mesmos lugares)
  ctx.fillStyle = cores.grama
  ctx.fillRect(0, 0, largura, altura)
  ctx.fillStyle = cores.gramaEscura
  for (let i = 0; i < 26; i++) {
    const x = (i * 97) % largura
    const y = (i * 61 + 23) % altura
    ctx.fillRect(x, y, 10, 4)
    ctx.fillRect(x + 3, y - 3, 4, 3)
  }
  // a cerca da esquerda
  ctx.fillStyle = cores.cerca
  for (let y = 20; y < altura - 10; y += 46) ctx.fillRect(28, y, 8, 30)
  ctx.fillRect(24, 30, 16, 6)

  // os canteiros
  ;(canteiros ?? []).forEach((canteiro, indice) => {
    const lugar = lugarDoCanteiro(indice, fazendaDesenhada.canteiros)
    pintarCanteiro(ctx, lugar, etapaDoCanteiro(canteiro, agoraDaRodada, msDaPlanta), t)
  })

  // o bonequinho
  const { escala } = fazendaDesenhada.boneco
  const pecas = pecasDoBoneco({ cor: boneco.cor, chapeu: boneco.chapeu }, { lado: mundo.lado, fase: t * 6, andando: mundo.andando && !parado })
  pintarFormasNoCanvas(ctx, pecas, escala, mundo.x, mundo.y)

  // as plantas colhidas pulando do canteiro para o bonequinho (num arco, diminuindo)
  const agora = performance.now()
  mundo.pulos = mundo.pulos.filter((pulo) => agora - pulo.quando < msDaColheita)
  for (const pulo of mundo.pulos) {
    const fracao = parado ? 0.5 : (agora - pulo.quando) / msDaColheita
    const de = lugarDoCanteiro(pulo.indice, fazendaDesenhada.canteiros)
    const inicioDoPulo = { x: de.x + de.largura / 2, y: de.y + de.altura / 2 }
    const x = inicioDoPulo.x + (pulo.ate.x - inicioDoPulo.x) * fracao
    const y = inicioDoPulo.y + (pulo.ate.y - 18 - inicioDoPulo.y) * fracao - Math.sin(fracao * Math.PI) * 70
    pintarTrigo(ctx, x, y + 14, 1 - fracao * 0.4)
  }
}

function pintarCanteiro(ctx, { x, y, largura, altura }, etapa, t) {
  const { cores } = fazendaDesenhada
  // a terra com os sulcos
  ctx.fillStyle = etapa === 'murcho' ? cores.murcha : cores.terra
  ctx.strokeStyle = cores.contorno
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(x, y, largura, altura, 10)
  ctx.fill()
  ctx.stroke()
  ctx.strokeStyle = cores.sulco
  ctx.lineWidth = 2
  for (let i = 1; i <= 3; i++) {
    const sy = y + (altura * i) / 4
    ctx.beginPath()
    ctx.moveTo(x + 10, sy)
    ctx.lineTo(x + largura - 10, sy)
    ctx.stroke()
  }
  const meio = { x: x + largura / 2, y: y + altura - 16 }
  if (etapa === 'broto') {
    folha(ctx, meio.x - 6, meio.y - 4, -0.6, 9, cores.broto)
    folha(ctx, meio.x + 6, meio.y - 4, 0.6, 9, cores.broto)
    return
  }
  if (etapa === 'planta') {
    caule(ctx, meio.x, meio.y, meio.x, meio.y - 40, cores.planta)
    folha(ctx, meio.x - 9, meio.y - 14, -0.7, 12, cores.planta)
    folha(ctx, meio.x + 9, meio.y - 22, 0.7, 12, cores.planta)
    folha(ctx, meio.x - 8, meio.y - 32, -0.5, 10, cores.planta)
    return
  }
  if (etapa === 'maduro') {
    // o brilho pulsando atrás do trigo dourado
    const pulso = 0.75 + Math.sin(t * 6) * 0.25
    const brilho = ctx.createRadialGradient(meio.x, meio.y - 26, 4, meio.x, meio.y - 26, 52 * pulso)
    brilho.addColorStop(0, cores.brilho)
    brilho.addColorStop(1, 'rgba(255, 243, 160, 0)')
    ctx.fillStyle = brilho
    ctx.fillRect(x, y, largura, altura)
    pintarTrigo(ctx, meio.x, meio.y, 1)
    return
  }
  // murcho: o caule caído e as folhas marrons
  ctx.strokeStyle = cores.contorno
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(meio.x, meio.y)
  ctx.quadraticCurveTo(meio.x + 4, meio.y - 26, meio.x + 26, meio.y - 16)
  ctx.stroke()
  folha(ctx, meio.x + 26, meio.y - 12, 1.4, 10, cores.murcha)
  folha(ctx, meio.x - 10, meio.y - 2, -1.2, 9, cores.murcha)
}

// Três espigas de trigo (o maduro e o que pula colhido); "tamanho" de 0 a 1
function pintarTrigo(ctx, x, y, tamanho) {
  const { cores } = fazendaDesenhada
  for (const desvio of [-12, 0, 12]) {
    const topo = { x: x + desvio * 0.8 * tamanho, y: y - 46 * tamanho }
    caule(ctx, x + desvio * 0.3 * tamanho, y, topo.x, topo.y, cores.planta)
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = cores.trigo
      ctx.strokeStyle = cores.contorno
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.ellipse(topo.x + (i % 2 === 0 ? -3 : 3) * tamanho, topo.y + i * 6 * tamanho, 3.6 * tamanho, 5.5 * tamanho, i % 2 === 0 ? -0.5 : 0.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    }
  }
}

function caule(ctx, x1, y1, x2, y2, cor) {
  ctx.strokeStyle = fazendaDesenhada.cores.contorno
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
  ctx.strokeStyle = cor
  ctx.lineWidth = 3
  ctx.stroke()
}

function folha(ctx, x, y, angulo, tamanho, cor) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angulo)
  ctx.fillStyle = cor
  ctx.strokeStyle = fazendaDesenhada.cores.contorno
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.ellipse(0, 0, tamanho * 0.45, tamanho, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

// ---------- Parte 69: a horta em pixel art (as peças da Floresta do ChatGPT e o herói desenhado) ----------
const gramaDaHorta = ['01a-L01-C01', '01a-L01-C02', '01a-L02-C01', '01a-L01-C03']
const terraArada = ['02a-L01-C01', '02a-L01-C02', '02a-L01-C03']
const terraMurcha = ['02a-L03-C01', '02a-L03-C02']
const etapasEmPixel = { broto: ['08b-L03-C01', 3], planta: ['08b-L02-C02', 4], maduro: ['07a-L02-C01', 2], murcho: ['08b-L01-C03', 3] }

function pintarHortaEmPixel(ctx, t, { canteiros, boneco }, mundo, agoraDaRodada, parado) {
  const { largura, altura, msDaPlanta, msDaColheita, cores } = fazendaDesenhada
  if (!ladrilhar(ctx, gramaDaHorta, 0, 0, largura, altura, 2)) return false
  // tufos e flores parados, a cerca em cima e um caminho de terra até a horta
  for (const [x, y, nome] of [
    [70, 330, '01a-L03-C01'],
    [560, 360, '01a-L03-C02'],
    [196, 300, '01a-L05-C01'],
    [40, 120, '01a-L03-C03'],
    [610, 70, '01a-L05-C02'],
  ])
    peca(ctx, nome, x, y, 2)
  for (let x = 64; x < largura; x += 128) peca(ctx, '10b-L01-C01', x, 34, 2)
  ladrilhar(ctx, ['02a-L02-C01', '02a-L02-C02'], 0, 196, 236, 40, 1)
  // os canteiros: a terra arada com a borda escura (murcho: a terra seca)
  ;(canteiros ?? []).forEach((canteiro, indice) => {
    const lugar = lugarDoCanteiro(indice, fazendaDesenhada.canteiros)
    const etapa = etapaDoCanteiro(canteiro, agoraDaRodada, msDaPlanta)
    ladrilhar(ctx, etapa === 'murcho' ? terraMurcha : terraArada, lugar.x, lugar.y, lugar.largura, lugar.altura, 1)
    ctx.strokeStyle = cores.contorno
    ctx.lineWidth = 3
    ctx.strokeRect(lugar.x + 1.5, lugar.y + 1.5, lugar.largura - 3, lugar.altura - 3)
    const meio = { x: lugar.x + lugar.largura / 2, y: lugar.y + lugar.altura - 10 }
    if (etapa === 'maduro') {
      const pulso = 0.75 + Math.sin(t * 6) * 0.25
      const brilho = ctx.createRadialGradient(meio.x, meio.y - 30, 4, meio.x, meio.y - 30, 50 * pulso)
      brilho.addColorStop(0, cores.brilho)
      brilho.addColorStop(1, 'rgba(255, 243, 160, 0)')
      ctx.fillStyle = brilho
      ctx.fillRect(lugar.x, lugar.y, lugar.largura, lugar.altura)
    }
    const [nome, escala] = etapasEmPixel[etapa] ?? etapasEmPixel.broto
    if (etapa === 'murcho') ctx.globalAlpha = 0.75
    peca(ctx, nome, meio.x, meio.y, escala)
    ctx.globalAlpha = 1
  })
  // o herói (anda até o canteiro; o desenho olha para o lado em que anda)
  heroi(ctx, boneco.classe, mundo.x, mundo.y - 6, 96, { espelhar: mundo.lado === 'esquerda', pulo: mundo.andando && !parado ? Math.abs(Math.sin(t * 14)) * 4 : 0 })
  // as colhidas pulando do canteiro para o herói
  const agora = performance.now()
  mundo.pulos = mundo.pulos.filter((pulo) => agora - pulo.quando < msDaColheita)
  for (const pulo of mundo.pulos) {
    const fracao = parado ? 0.5 : (agora - pulo.quando) / msDaColheita
    const de = lugarDoCanteiro(pulo.indice, fazendaDesenhada.canteiros)
    const inicioDoPulo = { x: de.x + de.largura / 2, y: de.y + de.altura / 2 }
    const x = inicioDoPulo.x + (pulo.ate.x - inicioDoPulo.x) * fracao
    const y = inicioDoPulo.y + (pulo.ate.y - 18 - inicioDoPulo.y) * fracao - Math.sin(fracao * Math.PI) * 70
    peca(ctx, '07a-L02-C01', x, y + 14, fracao < 0.6 ? 2 : 1)
  }
  return true
}
