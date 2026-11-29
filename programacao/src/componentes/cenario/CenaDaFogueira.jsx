import { useEffect, useRef, useState } from 'react'
import { urlDaArte } from '../../arte/indice.js'
import { cenaDaFogueira } from '../../dados/cenaDaFogueira.js'
import { corDaNoite, faiscaNoQuadro, fogoNoQuadro } from '../../regras/cenaDaFogueira.js'
import { useReduzirMovimento } from './useReduzirMovimento.js'

// A Tela inicial em pixel art (Parte 20, 28/11/2026): um acampamento com os 5 heróis do Pablo em volta da fogueira, o
// Reino ao longe no horizonte, as estrelas e as nuvens. Desenhada em código num canvas pequeno (320 × 180) e ampliada
// sem borrar (cada pixel do desenho vira um quadradinho na tela), por trás do nome do jogo e dos botões (React).
// Dia e noite pelo tema (tema claro = dia, escuro = noite): de noite o céu escuro, as estrelas e as janelas do Reino
// acesas, e a luz da fogueira tremendo nos heróis; de dia o céu claro, as nuvens e a fogueira mais fraca. Trocar o tema
// troca na hora. Com "Animações do cenário" desligadas (ou o sistema pedindo menos movimento), fica parada.
// As contas da animação (o fogo, as faíscas, a cor da noite) são regras puras em regras/cenaDaFogueira.js.

const L = 320
const A = 180

function carregar(url) {
  return new Promise((resolver) => {
    if (!url) return resolver(null)
    const imagem = new Image()
    imagem.onload = () => resolver(imagem)
    imagem.onerror = () => resolver(null)
    imagem.src = url
  })
}

export default function CenaDaFogueira({ noite }) {
  const tela = useRef(null)
  const parado = useReduzirMovimento()
  const [herois, setHerois] = useState([])

  useEffect(() => {
    let vivo = true
    Promise.all(cenaDaFogueira.herois.map((h) => carregar(urlDaArte(`heroi-${h.classe}`)))).then((imagens) => {
      if (vivo) setHerois(imagens)
    })
    return () => {
      vivo = false
    }
  }, [])

  useEffect(() => {
    const canvas = tela.current
    const g = canvas?.getContext('2d')
    if (!g) return undefined
    g.imageSmoothingEnabled = false
    const c = cenaDaFogueira
    let quadro = 0
    let id = null
    const desenhar = () => {
      const t = quadro
      const ceu = noite ? c.cores.noite : c.cores.dia
      // o céu, em faixas (pixel art: sem degradê suave)
      ceu.ceu.forEach((cor, i) => {
        g.fillStyle = cor
        g.fillRect(0, Math.floor((i * c.horizonte) / ceu.ceu.length), L, Math.ceil(c.horizonte / ceu.ceu.length) + 1)
      })
      if (noite) {
        for (const [x, y, fase] of c.estrelas) {
          g.fillStyle = (t + fase) % 9 < 7 ? '#fff6d8' : '#8d93c4'
          g.fillRect(x, y, 1, 1)
        }
        g.fillStyle = '#f4eed2'
        g.beginPath()
        g.arc(c.lua.x, c.lua.y, c.lua.raio, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = ceu.ceu[0]
        g.beginPath()
        g.arc(c.lua.x + 3, c.lua.y - 2, c.lua.raio, 0, Math.PI * 2)
        g.fill()
      } else {
        g.fillStyle = '#ffe680'
        g.fillRect(c.sol.x - 6, c.sol.y - 6, 12, 12)
        g.fillStyle = '#fff4b8'
        g.fillRect(c.sol.x - 4, c.sol.y - 4, 8, 8)
      }
      // as nuvens andando devagar
      for (const nuvem of c.nuvens) {
        const x = Math.round(((nuvem.x + t * nuvem.velocidade) % (L + 60)) - 30)
        g.fillStyle = noite ? 'rgba(120, 130, 180, 0.35)' : 'rgba(255, 255, 255, 0.9)'
        for (const [dx, dy, l, a] of c.formaDaNuvem) g.fillRect(x + dx, nuvem.y + dy, l, a)
      }
      // os morros ao longe e o Reino em cima deles
      c.morros.forEach((morro, i) => {
        g.fillStyle = ceu.morros[i]
        g.beginPath()
        g.moveTo(0, A)
        for (const [x, y] of morro) g.lineTo(x, y)
        g.lineTo(L, A)
        g.fill()
      })
      for (const [x, y, l, a] of c.reino.blocos) {
        g.fillStyle = ceu.reino
        g.fillRect(x, y, l, a)
      }
      for (const [x, y] of c.reino.janelas) {
        g.fillStyle = noite ? ((t + x) % 13 === 0 ? '#ffb84a' : '#ffd770') : ceu.janela
        g.fillRect(x, y, 1, 1)
      }
      // o chão
      g.fillStyle = ceu.chao[0]
      g.fillRect(0, c.chao, L, A - c.chao)
      g.fillStyle = ceu.chao[1]
      for (const [x, y] of c.tufos) g.fillRect(x, y, 1, 2)
      // as árvores dos lados, balançando 1 px
      for (const arvore of c.arvores) {
        const balanco = parado ? 0 : Math.round(Math.sin((t + arvore.fase) / 6))
        g.fillStyle = ceu.tronco
        g.fillRect(arvore.x - 1, arvore.y - arvore.altura * 0.25, 3, arvore.altura * 0.25)
        g.fillStyle = ceu.copa[arvore.tom]
        for (let i = 0; i < 4; i++) {
          const largura = arvore.largura * (1 - i * 0.22)
          g.fillRect(Math.round(arvore.x - largura / 2 + balanco * (i > 1 ? 1 : 0)), Math.round(arvore.y - arvore.altura * 0.25 - (i + 1) * (arvore.altura * 0.18)), Math.round(largura), Math.round(arvore.altura * 0.2))
        }
      }
      // a luz da fogueira no chão (mais forte de noite), tremendo
      const forca = (noite ? 1 : c.fogueira.forcaDeDia) * (parado ? 1 : 0.9 + 0.1 * Math.sin(t * 1.7))
      const luz = g.createRadialGradient(c.fogueira.x, c.fogueira.y, 2, c.fogueira.x, c.fogueira.y, c.fogueira.raioDaLuz)
      luz.addColorStop(0, `rgba(255, 170, 70, ${0.55 * forca})`)
      luz.addColorStop(1, 'rgba(255, 140, 40, 0)')
      g.fillStyle = luz
      g.fillRect(c.fogueira.x - c.fogueira.raioDaLuz, c.fogueira.y - c.fogueira.raioDaLuz, c.fogueira.raioDaLuz * 2, c.fogueira.raioDaLuz * 2)
      // os heróis do Pablo em volta (de trás para a frente), respirando 1 px
      c.herois
        .map((h, i) => ({ ...h, imagem: herois[i] }))
        .sort((a, b) => a.y - b.y)
        .forEach((h, i) => {
          if (!h.imagem) return
          const sobe = !parado && (t + i * 3) % 12 < 2 ? 1 : 0
          g.drawImage(h.imagem, h.x - 16, h.y - 32 - sobe)
        })
      // a fogueira: os troncos, as pedras e o fogo (regras/cenaDaFogueira.js)
      const { x, y } = c.fogueira
      g.fillStyle = '#6b3f22'
      g.fillRect(x - 7, y - 2, 14, 3)
      g.fillStyle = '#8a5a2b'
      g.fillRect(x - 5, y - 3, 10, 2)
      for (const [px, py, cor] of fogoNoQuadro(parado ? 0 : t, noite ? 1 : c.fogueira.forcaDeDia)) {
        g.fillStyle = cor
        g.fillRect(x + px, y - 3 + py, 1, 1)
      }
      if (!parado) {
        for (let i = 0; i < c.fogueira.faiscas; i++) {
          const faisca = faiscaNoQuadro(t, i)
          if (!faisca) continue
          g.fillStyle = faisca.cor
          g.fillRect(x + faisca.x, y - 8 + faisca.y, 1, 1)
        }
      }
      // a noite por cima de tudo, menos onde a fogueira ilumina
      if (noite) {
        const escuro = corDaNoite(forca)
        const sombra = g.createRadialGradient(x, y - 8, c.fogueira.raioDaLuz * 0.35, x, y - 8, c.fogueira.raioDaLuz * 1.4)
        sombra.addColorStop(0, 'rgba(10, 14, 40, 0)')
        sombra.addColorStop(1, escuro)
        g.fillStyle = sombra
        g.fillRect(0, c.horizonte - 10, L, A - c.horizonte + 10)
      }
      quadro += 1
    }
    const passo = () => {
      desenhar()
      if (!parado) id = setTimeout(() => requestAnimationFrame(passo), 1000 / cenaDaFogueira.quadrosPorSegundo)
    }
    passo()
    return () => clearTimeout(id)
  }, [noite, parado, herois])

  return <canvas ref={tela} className="cena-da-fogueira" width={L} height={A} aria-hidden="true" />
}
