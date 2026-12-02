import { useEffect, useRef, useState } from 'react'
import { urlDaArte } from '../../../arte/indice.js'
import Botao from '../../../componentes/Botao.jsx'
import Tela from '../../../componentes/Tela.jsx'
import { useReduzirMovimento } from '../../../componentes/cenario/useReduzirMovimento.js'
import { estiloPosicao } from '../../../componentes/posicao.js'
import { propostasDaTelaInicial } from '../../../dados/propostasDaTelaInicial.js'
import { sorteador } from '../../../regras/justa.js'
import { carregarImagem, useMenuDaTelaInicial } from './comum.js'
import NomeDoJogo from './NomeDoJogo.jsx'

// PROPOSTA 1 (Parte 41): "Os heróis na colina". Os 5 heróis do Pablo em fila no alto de uma colina, respirando, com o
// nome do jogo grande em cima. De noite (tema escuro): o céu estrelado, a lua, uma estrela cadente de vez em quando, o
// castelo do Reino ao longe com as janelas acesas e os vaga-lumes. De dia: o céu azul, o sol, as nuvens e as
// borboletas. Desenhada num canvas de 320 × 180 ampliado sem borrar (como a fogueira), no máximo 30 quadros por segundo.
const P = propostasDaTelaInicial[1]
const L = 320
const A = 180

const cores = {
  noite: { ceu: ['#070b26', '#1a2156', '#2c2f6e'], longe: '#1e2550', neve: '#3a4478', meio: '#173828', colina: '#24502f', tufo: '#1a3d24', castelo: '#121733', janela: '#ffd36a', flor: ['#8a7fd0', '#c0b6ff'] },
  dia: { ceu: ['#3f9cf0', '#7cc4ff', '#cdeeff'], longe: '#8ea7cc', neve: '#f4f8ff', meio: '#4c9a50', colina: '#5cc85a', tufo: '#3f9a46', castelo: '#7d88a8', janela: '#7d88a8', flor: ['#ffe27a', '#ff8fb3'] },
}

const alturaDaColina = (x) => Math.round(157 + ((x - 160) / 160) ** 2 * 16)

function misturar(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16))
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16))
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`
}

// O que não mexe (o céu, as montanhas, o castelo, as colinas): desenhado uma vez
function desenharFundo(noite) {
  const c = noite ? cores.noite : cores.dia
  const tela = document.createElement('canvas')
  tela.width = L
  tela.height = A
  const g = tela.getContext('2d')
  const ret = (x, y, w, h, cor) => {
    g.fillStyle = cor
    g.fillRect(x, y, w, h)
  }
  for (let i = 0; i < 12; i++) ret(0, i * 10, L, 11, i < 6 ? misturar(c.ceu[0], c.ceu[1], i / 5) : misturar(c.ceu[1], c.ceu[2], (i - 6) / 5))
  // as montanhas de longe (com neve no alto)
  for (let x = 0; x < L; x++) {
    const topo = Math.round(100 + 13 * Math.sin(x / 17) + 7 * Math.sin(x / 6.3 + 2) + 5 * Math.sin(x / 41))
    ret(x, topo, 1, 130 - topo, c.longe)
    if (topo < 96) ret(x, topo, 1, Math.min(5, 96 - topo + 2), c.neve)
  }
  // o castelo do Reino, à direita, longe
  ret(262, 100, 26, 30, c.castelo)
  ret(258, 92, 7, 38, c.castelo)
  ret(285, 92, 7, 38, c.castelo)
  ret(271, 86, 8, 14, c.castelo)
  for (const x of [258, 262, 285, 289]) ret(x, 82, 2, 2, c.castelo)
  ret(274, 80, 1, 6, c.castelo)
  ret(275, 80, 4, 2, noite ? '#c8423a' : '#c8423a')
  // as colinas do meio e a da frente (onde os heróis ficam), com tufos de grama
  for (let x = 0; x < L; x++) {
    const meio = Math.round(134 + 6 * Math.sin(x / 29 + 1) + 3 * Math.sin(x / 9))
    ret(x, meio, 1, A - meio, c.meio)
    const frente = alturaDaColina(x)
    ret(x, frente, 1, A - frente, c.colina)
  }
  const sorteio = sorteador(41)
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(sorteio() * L)
    const y = alturaDaColina(x) + 4 + Math.floor(sorteio() * (A - alturaDaColina(x) - 4))
    ret(x, y, 2, 1, c.tufo)
    if (i % 5 === 0) ret(x + 3, y - 1, 1, 1, c.flor[i % 2])
  }
  return tela
}

export default function PropostaDosHerois() {
  const menu = useMenuDaTelaInicial()
  const tela = useRef(null)
  const parado = useReduzirMovimento()
  const [herois, setHerois] = useState([])

  useEffect(() => {
    let vivo = true
    Promise.all(P.herois.classes.map((classe) => carregarImagem(urlDaArte(`heroi-${classe}`)))).then((imagens) => vivo && setHerois(imagens))
    return () => {
      vivo = false
    }
  }, [])

  useEffect(() => {
    const g = tela.current?.getContext('2d')
    if (!g) return undefined
    const fundo = desenharFundo(menu.noite)
    const sorteio = sorteador(7)
    const estrelas = Array.from({ length: P.estrelas }, () => ({ x: Math.floor(sorteio() * L), y: Math.floor(sorteio() * 88), vez: Math.floor(sorteio() * 9) }))
    const bichinhos = Array.from({ length: P.vagalumes }, () => ({ x: sorteio() * L, y: 130 + sorteio() * 42, fase: sorteio() * 6.28, vel: 0.4 + sorteio() * 0.6 }))
    let pedido = 0
    let antes = 0
    const quadro = (agora) => {
      pedido = parado ? 0 : requestAnimationFrame(quadro)
      if (!parado && agora - antes < 33) return
      antes = agora
      const t = parado ? 0 : agora
      g.imageSmoothingEnabled = false
      g.drawImage(fundo, 0, 0)
      if (menu.noite) {
        // as estrelas piscando, a lua e, de vez em quando, uma estrela cadente
        for (const e of estrelas) {
          if ((Math.floor(t / 600) + e.vez) % 9 === 0) continue
          g.fillStyle = e.vez % 4 ? '#e8ecff' : '#fff6c8'
          g.fillRect(e.x, e.y, 1, 1)
        }
        g.fillStyle = '#f4f1d0'
        g.fillRect(244, 42, 14, 16)
        g.fillRect(242, 44, 18, 12)
        g.fillStyle = '#d8d3a8'
        g.fillRect(247, 46, 3, 3)
        g.fillRect(252, 51, 4, 2)
        const cadente = (t / 1000) % 9
        if (cadente < 0.8) {
          const k = cadente / 0.8
          const x = Math.round(220 - k * 90)
          const y = Math.round(10 + k * 30)
          for (let r = 0; r < 8; r++) {
            g.fillStyle = r === 0 ? '#ffffff' : `rgba(255,255,255,${0.6 - r * 0.07})`
            g.fillRect(x + r * 3, y - r, 2, 1)
          }
        }
        // as janelas do castelo, acesas
        g.fillStyle = cores.noite.janela
        for (const [x, y] of [[266, 108], [276, 112], [261, 100], [288, 102], [274, 92]]) if ((Math.floor(t / 900) + x) % 7 !== 0) g.fillRect(x, y, 1, 2)
      } else {
        g.fillStyle = '#ffe27a'
        g.fillRect(244, 40, 16, 16)
        g.fillRect(242, 42, 20, 12)
        g.fillStyle = '#fff6c8'
        g.fillRect(246, 42, 5, 3)
        for (const [i, largura] of [[0, 30], [1, 22], [2, 36]]) {
          const x = Math.round(((i * 131 + t * (0.006 + i * 0.003)) % (L + 60)) - 50)
          const y = 12 + i * 16
          g.fillStyle = '#ffffff'
          g.fillRect(x, y + 4, largura, 5)
          g.fillRect(x + 4, y + 1, largura * 0.45, 4)
          g.fillRect(x + largura * 0.5, y, largura * 0.3, 5)
          g.fillStyle = '#d6e8f5'
          g.fillRect(x + 1, y + 8, largura - 2, 1)
        }
      }
      // os 5 heróis em fila no alto da colina, respirando (cada um no seu tempo), com a sombra
      herois.forEach((imagem, i) => {
        if (!imagem) return
        const x = P.herois.xs[i]
        const chao = alturaDaColina(x) + 2
        const sobe = Math.floor(t / P.herois.msDoRespiro + i) % 2
        const tamanho = 32 * P.herois.escala
        g.fillStyle = 'rgba(0,0,0,0.28)'
        g.fillRect(x - 13, chao - 1, 26, 3)
        g.drawImage(imagem, x - tamanho / 2, chao - tamanho - sobe, tamanho, tamanho)
      })
      // os vaga-lumes (de noite) ou as borboletas (de dia)
      for (const b of bichinhos) {
        const x = Math.round((b.x + Math.sin(t / 1300 + b.fase) * 16 + t * 0.004 * b.vel) % L)
        const y = Math.round(b.y + Math.sin(t / 900 + b.fase * 2) * 6)
        if (menu.noite) {
          if (Math.sin(t / 400 + b.fase * 3) < -0.2) continue
          g.fillStyle = 'rgba(220,255,120,0.35)'
          g.fillRect(x - 1, y - 1, 3, 3)
          g.fillStyle = '#eaff8a'
          g.fillRect(x, y, 1, 1)
        } else if (b.fase < 2.5) {
          const asa = Math.floor(t / 150 + b.fase) % 2
          g.fillStyle = b.fase < 1.2 ? '#ffffff' : '#ffe27a'
          g.fillRect(x - 1 - asa, y, 1 + asa, 1)
          g.fillRect(x + 1, y, 1 + asa, 1)
        }
      }
    }
    pedido = requestAnimationFrame(quadro)
    return () => cancelAnimationFrame(pedido)
  }, [menu.noite, herois, parado])

  return (
    <Tela tituloOculto className="tela-inicial-proposta proposta-herois">
      <canvas ref={tela} className="proposta-canvas" width={L} height={A} aria-hidden="true" />
      <NomeDoJogo className="posicionado proposta-herois-nome" style={estiloPosicao(P.lugarDoNome)} />
      <Botao em={P.iniciarJogo} onClick={menu.iniciar}>
        Iniciar jogo
      </Botao>
      <Botao em={P.comoJogar} onClick={menu.comoJogar}>
        Como jogar
      </Botao>
    </Tela>
  )
}
