import urlDaFolha from '../../assets/arte/minijogos/pecas-dos-minijogos.png?url'
import lugaresDasPecas from '../../assets/arte/minijogos/pecas-dos-minijogos.json'
import { urlDaArte } from '../../arte/indice.js'
import { heroiGrande } from '../../dados/arte.js'

// Parte 69: os minijogos (Fazenda, Lago e Mina) desenhados com as peças da Floresta do ChatGPT, de uma folha só
// (assets/arte/minijogos/, montada por scripts/montarArteDosMinijogos.py), e o Líder com o herói desenhado
// (heroi-grande-<classe>). Escala inteira e sem suavizar, como o resto da pixel art. Enquanto a imagem não chegou, as
// funções devolvem false e a cena desenha o que tinha antes (as formas em código).

let folha = null
const herois = {}

function carregar(url) {
  if (typeof Image === 'undefined' || !url) return null
  const imagem = new Image()
  imagem.src = url
  return imagem
}
const pronta = (imagem) => Boolean(imagem && imagem.complete && imagem.naturalWidth > 0)

export function folhaPronta() {
  if (!folha) folha = carregar(urlDaFolha)
  return pronta(folha)
}

// Uma peça: (x, y) é o meio de baixo dela (os pés), em px da cena; escala inteira de preferência
export function peca(ctx, nome, x, y, escala = 2, { espelhar = false, meio = false } = {}) {
  const lugar = lugaresDasPecas[nome]
  if (!lugar || !folhaPronta()) return false
  const [sx, sy, sl, sa] = lugar
  const l = sl * escala
  const a = sa * escala
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.translate(Math.round(x), Math.round(meio ? y + a / 2 : y))
  if (espelhar) ctx.scale(-1, 1)
  ctx.drawImage(folha, sx, sy, sl, sa, -l / 2, -a, l, a)
  ctx.restore()
  return true
}

// Cobre um retângulo com ladrilhos (as peças de "nomes", sorteadas sempre igual pela posição)
export function ladrilhar(ctx, nomes, x, y, largura, altura, escala = 2) {
  if (!folhaPronta()) return false
  const lado = 32 * escala
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, largura, altura)
  ctx.clip()
  ctx.imageSmoothingEnabled = false
  for (let ly = 0; ly * lado < altura; ly++) {
    for (let lx = 0; lx * lado < largura; lx++) {
      const sorteio = Math.abs(Math.sin((lx + 1) * 12.9898 + (ly + 1) * 78.233 + x * 0.37) * 43758.5453) % 1
      // o primeiro ladrilho aparece quase sempre (senão o chão vira um xadrez)
      const nome = sorteio < 0.82 ? nomes[0] : nomes[1 + Math.floor(sorteio * 1000) % Math.max(1, nomes.length - 1)] ?? nomes[0]
      const lugar = lugaresDasPecas[nome]
      if (!lugar) continue
      const [sx, sy, sl, sa] = lugar
      ctx.drawImage(folha, sx, sy, sl, sa, x + lx * lado, y + ly * lado, lado, lado)
    }
  }
  ctx.restore()
  return true
}

// O Líder: o herói desenhado da classe (64 × 64), com os pés em (x, y + altura/2); "pulo" sobe um pouco ao andar
export function heroi(ctx, classe, x, y, altura, { espelhar = false, pulo = 0 } = {}) {
  if (!classe) return false
  if (!herois[classe]) herois[classe] = carregar(urlDaArte(heroiGrande(classe)))
  const imagem = herois[classe]
  if (!pronta(imagem)) return false
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.translate(Math.round(x), Math.round(y - pulo))
  if (espelhar) ctx.scale(-1, 1)
  ctx.drawImage(imagem, -altura / 2, -altura / 2, altura, altura)
  ctx.restore()
  return true
}
