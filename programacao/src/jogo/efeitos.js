import { mundo } from '../dados/balanceamento.js'
import { coresDaArena } from '../dados/arenaDeTeste.js'
import { controlesDeToque } from '../dados/interface.js'
import { zoomDaVisao } from '../regras/visao.js'

// Resposta visual dos golpes (referência: Everything is Crab): números que sobem,
// quadradinhos de partícula e a tela tremendo. Nada aqui muda regra; é só desenho.

// Camadas de desenho: o chão embaixo, os personagens pela altura na tela (y), os textos por cima
export const camadas = { manchas: -100, borda: -90, sombras: -50, aura: -40, textos: 100000 }

const fonte = 'system-ui, "Segoe UI", sans-serif'

// Textura de um quadradinho branco: as partículas pegam a cor de quem foi atingido
export function criarTexturas(cena) {
  if (cena.textures.exists('particula')) return
  const desenho = cena.add.graphics()
  desenho.fillStyle(0xffffff, 1).fillRect(0, 0, 8, 8)
  desenho.generateTexture('particula', 8, 8)
  desenho.destroy()
}

// Parte 24: com o zoom da câmera, os textos do mundo ficam do tamanho de antes na tela (a escala desfaz o zoom)
// (o zoom vem do mapa: a Floresta tem câmera com zoom; a arena de teste, não. Vale antes de a câmera ser preparada)
// (Parte 59: o zoom da câmera de agora, que muda com a opção do jogador e no domínio do chefe)
export const zoomDaCena = (cena) => (cena.mapa?.comCamera ? (cena.cameras?.main?.zoom ?? zoomDaVisao()) : 1)
export const escalaDoTexto = (cena) => 1 / zoomDaCena(cena)

// Número (ou palavra) que pula e sobe sumindo
export function numeroFlutuante(cena, x, y, texto, cor = coresDaArena.numeroDeDano, tamanho = 26) {
  const k = escalaDoTexto(cena)
  // Parte 26: o teto de números na tela ao mesmo tempo
  if ((cena.numerosVivos ?? 0) >= mundo.desempenho.maximoDeNumeros) return
  cena.numerosVivos = (cena.numerosVivos ?? 0) + 1
  const rotulo = cena.add
    .text(x, y, texto, {
      fontFamily: fonte,
      fontSize: `${tamanho}px`,
      fontStyle: 'bold',
      color: cor,
      stroke: '#1c2230',
      strokeThickness: 5,
    })
    .setOrigin(0.5)
    .setDepth(camadas.textos)
    .setScale(0.5 * k)
  cena.tweens.add({ targets: rotulo, scale: k, duration: 110, ease: 'Back.Out' })
  cena.tweens.add({
    targets: rotulo,
    y: y - 48 * k,
    alpha: 0,
    delay: 220,
    duration: 650,
    ease: 'Cubic.Out',
    onComplete: () => {
      rotulo.destroy()
      cena.numerosVivos = Math.max(0, (cena.numerosVivos ?? 1) - 1)
    },
  })
}

// Explosão de quadradinhos
// No celular (Parte 14), menos partículas: no toque e, menos ainda, no modo leve (no computador, a quantidade de sempre)
function quantasParticulas(cena, quantidade) {
  const ponte = cena.ponte
  const fracao = ponte?.modoLeve ? controlesDeToque.particulas.leve : ponte?.toque ? controlesDeToque.particulas.toque : 1
  return fracao === 1 ? quantidade : Math.max(1, Math.round(quantidade * fracao))
}

export function particulas(cena, x, y, cor, quantidade = 10, velocidade = 220) {
  quantidade = quantasParticulas(cena, quantidade)
  // Parte 26: o teto de explosões ao mesmo tempo (passou, esta não aparece)
  if ((cena.explosoesVivas ?? 0) >= mundo.desempenho.maximoDeExplosoes || quantidade <= 0) return
  cena.explosoesVivas = (cena.explosoesVivas ?? 0) + 1
  const emissor = cena.add.particles(x, y, 'particula', {
    speed: { min: velocidade * 0.35, max: velocidade },
    angle: { min: 0, max: 360 },
    rotate: { min: 0, max: 360 },
    lifespan: { min: 250, max: 520 },
    scale: { start: 1, end: 0 },
    tint: cor,
    emitting: false,
  })
  emissor.setDepth(camadas.textos - 1)
  emissor.explode(quantidade)
  cena.time.delayedCall(700, () => {
    emissor.destroy()
    cena.explosoesVivas = Math.max(0, (cena.explosoesVivas ?? 1) - 1)
  })
}

export function tremerTela(cena, ms = 140, intensidade = 0.006) {
  cena.cameras.main.shake(ms, intensidade)
}

// Rastro da esquiva: uma cópia apagada do quadrado (ou da imagem do boneco, com a arte) que some no lugar de onde ele saiu
export function rastro(cena, x, y, tamanho, cor, desenho = null) {
  const copia = desenho
    ? cena.add
        .image(x, y, desenho.texture.key, desenho.frame.name)
        .setScale(desenho.scaleX, desenho.scaleY)
        .setFlipX(desenho.flipX)
        .setAlpha(0.45)
        .setDepth(y - 1)
    : cena.add.rectangle(x, y, tamanho, tamanho, cor, 0.45).setDepth(y - 1)
  cena.tweens.add({ targets: copia, alpha: 0, scaleX: copia.scaleX * 0.8, scaleY: copia.scaleY * 0.8, duration: 220, onComplete: () => copia.destroy() })
}
