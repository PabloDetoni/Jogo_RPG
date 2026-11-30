import * as Phaser from 'phaser'
import { arteDaFloresta } from '../dados/arte.js'
import { poseDosBonecos } from '../dados/bonecos.js'
import { pecasDoHeroi } from '../dados/herois.js'
import { poseDoHeroi } from '../regras/heroi.js'

// Um desenho de 32 × 32 no corpo dos heróis, sem arma (Parte 36, Fase Extra): o NPC e o mob humanoide criados pela
// equipe no Ateliê (a partir da base humanoide, documentacao/bases-do-atelie/humanoide.atelie.json). O desenho é
// recortado nas mesmas partes dos heróis (dados/herois.js, pecasDoHeroi: o corpo, as duas mãos e os dois pés) e mexe
// igual a eles (regras/heroi.js, poseDoHeroi): os pés andam um de cada vez, o corpo respira, as mãos flutuam. Olhando
// para a esquerda, tudo espelha. Mesmo jeito de usar do DesenhoDaCriacao (grafico, atualizar, definirVisivel, destaque,
// destruir).
const partes = ['peEsquerdo', 'peDireito', 'corpo0', 'corpo1', 'corpo2', 'maoEsquerda', 'maoDireita']
const recorte = (parte) => (parte.startsWith('corpo') ? pecasDoHeroi.corpo[Number(parte.slice(5))] : pecasDoHeroi[parte])

// O desenho cabe no corpo dos heróis? (o tamanho do quadro)
export const cabeNoCorpoDosHerois = (quadro) => quadro?.width === 32 && quadro?.height === 32

export default class DesenhoPorPartes {
  constructor(cena, dono, { textura }) {
    this.cena = cena
    this.dono = dono
    this.corpo = 'humanoide' // o corpo da criação (o mesmo campo do DesenhoDaCriacao)
    this.escala = arteDaFloresta.escalaDaArte
    this.fase = Math.random() * Math.PI * 2
    this.lado = 'direita'
    this.destaque = null
    const fonte = cena.textures.get(textura)
    this.pecas = {}
    for (const parte of partes) {
      const { x, y, largura, altura } = recorte(parte)
      const quadro = `partes:${parte}`
      if (!fonte.has(quadro)) fonte.add(quadro, 0, x, y, largura, altura)
      this.pecas[parte] = cena.add.image(0, 0, textura, quadro).setOrigin(0, 0).setScale(this.escala)
    }
    this.grafico = cena.add.container(0, 0, partes.map((parte) => this.pecas[parte]))
  }

  atualizar(agora, delta, andando, velocidade) {
    const anda = andando && !this.dono.caido
    this.fase += (delta / 1000) * (anda ? 3.2 : 0.45) * Math.PI * 2
    if (!this.grafico.visible) return
    if (anda && Math.abs(velocidade.x) > 15) this.lado = velocidade.x < 0 ? 'esquerda' : 'direita'
    const pose = poseDoHeroi({ fase: this.fase, andando: anda, lado: this.lado })
    const s = this.escala
    this.grafico.setScale(this.lado === 'esquerda' ? -1 : 1, 1)
    for (const parte of partes) {
      const { x, y } = recorte(parte)
      const sobe = parte.startsWith('corpo') ? pose.corpo : pose[parte]
      this.pecas[parte].setPosition((x - 16) * s, (y + sobe - 16) * s)
    }
    for (const imagem of Object.values(this.pecas)) {
      if (this.destaque !== null) imagem.setTint(this.destaque).setTintMode(Phaser.TintModes.FILL)
      else if (this.dono.caido) imagem.setTint(poseDosBonecos.tintDoCaido).setTintMode(Phaser.TintModes.MULTIPLY)
      else imagem.clearTint()
    }
  }

  definirVisivel(visivel) {
    this.grafico.setVisible(visivel)
  }

  destruir() {
    this.grafico.destroy()
  }
}
