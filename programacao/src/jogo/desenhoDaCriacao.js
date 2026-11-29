import * as Phaser from 'phaser'
import { arteDaFloresta } from '../dados/arte.js'
import { poseDaCriacao } from '../regras/criacoes.js'

// O desenho de um mob ou NPC criado pela equipe na Administração (Parte 21): a imagem do Ateliê, mexida em código pelo
// corpo escolhido (regras/criacoes.js, poseDaCriacao): o humanoide balança e inclina, o quadrúpede quica e estica, o
// amorfo (tipo slime) pula e treme como geleia. Mesmo jeito de usar do DesenhoEmBlocos (grafico, atualizar,
// definirVisivel, destaque, destruir), no lugar dos blocos e do quadrado.
export default class DesenhoDaCriacao {
  constructor(cena, dono, { textura, corpo, tamanho }) {
    this.cena = cena
    this.dono = dono
    this.corpo = corpo
    this.fase = Math.random() * Math.PI * 2
    this.lado = 1
    this.destaque = null
    this.grafico = cena.add.image(0, 0, textura).setOrigin(0.5, 0.85)
    // a escala única da arte (1,25), sem passar muito do tamanho do corpo
    const quadro = this.grafico.frame
    const escala = Math.min(arteDaFloresta.escalaDaArte, (tamanho * 1.6) / Math.max(1, quadro.width, quadro.height))
    this.escala = escala
    this.grafico.setScale(escala)
  }

  atualizar(agora, delta, andando, velocidade) {
    this.fase += (delta / 1000) * (andando ? 9 : 3)
    if (!this.grafico.visible) return
    if (Math.abs(velocidade.x) > 15) this.lado = velocidade.x < 0 ? -1 : 1
    const pose = poseDaCriacao(this.corpo, { fase: this.fase, andando: andando && !this.dono.caido })
    this.grafico.setPosition(0, this.dono.tamanho * 0.42 + pose.dy)
    this.grafico.setScale(this.escala * pose.escalaX * this.lado, this.escala * pose.escalaY)
    this.grafico.setRotation(pose.rotacao * this.lado)
    if (this.destaque !== null) this.grafico.setTint(this.destaque).setTintMode(Phaser.TintModes.FILL)
    else this.grafico.clearTint()
  }

  definirVisivel(visivel) {
    this.grafico.setVisible(visivel)
  }

  destruir() {
    this.grafico.destroy()
  }
}
