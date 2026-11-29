import * as Phaser from 'phaser'
import { arteDaFloresta } from '../dados/arte.js'
import { poseDosBonecos } from '../dados/bonecos.js'
import { ajustesDaClasse, armasDosHerois, movimentoDoHeroi, pecasDoHeroi } from '../dados/herois.js'
import { chaveDaArte } from '../regras/arte.js'
import { poseDoHeroi } from '../regras/heroi.js'
import { texturaDaArte } from './arte.js'

// Os heróis do Pablo na partida (Parte 18): o desenho dele recortado em partes (corpo, mãos, pés) e a arma da classe,
// mexidos em código (regras/heroi.js) sem mudar nenhum pixel. Mesmo jeito de usar do DesenhoEmBlocos (grafico,
// atualizar, definirVisivel, destaque, destruir), no lugar dele quando os desenhos estão em src/assets/arte/herois.
// Ordem de desenho: a aljava e os pés, o corpo, a arma e as mãos por cima da arma (a mão segura o cabo).
// Parte 30: olhando para a esquerda, tudo é o espelho da direita, a arma também (regras/heroi.js).

const partes = ['peEsquerdo', 'peDireito', 'corpo0', 'corpo1', 'corpo2', 'maoEsquerda', 'maoDireita']
// O recorte de cada parte (Parte 24: com o ajuste da classe, se o desenho dela mudar)
const recorte = (parte, classe) => {
  const ajuste = ajustesDaClasse[classe] ?? {}
  if (parte.startsWith('corpo')) return (ajuste.corpo ?? pecasDoHeroi.corpo)[Number(parte.slice(5))]
  return ajuste[parte] ?? pecasDoHeroi[parte]
}

export default class DesenhoDoHeroi {
  // Só quando o desenho de todas as classes está na pasta da arte (senão, ficam os bonecos em blocos)
  static existe(cena) {
    const disponiveis = cena.arte?.disponiveis
    return Boolean(disponiveis) && Object.keys(armasDosHerois).every((classe) => disponiveis.has(chaveDaArte(`heroi-${classe}`)))
  }

  constructor(cena, dono) {
    this.cena = cena
    this.dono = dono
    this.escala = arteDaFloresta.escalaDaArte
    this.fase = Math.random() * Math.PI * 2
    this.lado = 'direita'
    this.destaque = null
    const imagem = () => cena.add.image(0, 0, '__DEFAULT').setOrigin(0, 0).setScale(this.escala)
    this.costas = imagem()
    this.pecas = Object.fromEntries(partes.map((parte) => [parte, imagem()]))
    this.arma = cena.add.image(0, 0, '__DEFAULT').setScale(this.escala)
    // o que espelha junto (pés, corpo, aljava) e as mãos, que vão por cima da arma
    this.deTras = cena.add.container(0, 0, [this.costas, this.pecas.peEsquerdo, this.pecas.peDireito, this.pecas.corpo0, this.pecas.corpo1, this.pecas.corpo2])
    this.daFrente = cena.add.container(0, 0, [this.pecas.maoEsquerda, this.pecas.maoDireita])
    this.grafico = cena.add.container(0, 0, [this.deTras, this.arma, this.daFrente])
    this.ehHeroi = true
    this.classe = null
    this.trocarClasse(dono.classe)
  }

  // Recorta o desenho da classe nas partes (uma vez por desenho) e põe a arma dela
  trocarClasse(classe) {
    this.classe = classe
    const chave = texturaDaArte(chaveDaArte(`heroi-${classe}`))
    const textura = this.cena.textures.get(chave)
    for (const parte of partes) {
      const { x, y, largura, altura } = recorte(parte, classe)
      const quadro = `${classe}:${parte}`
      if (!textura.has(quadro)) textura.add(quadro, 0, x, y, largura, altura)
      this.pecas[parte].setTexture(chave, quadro)
    }
    const arma = armasDosHerois[classe]
    this.ficha = arma
    const chaveDaArma = arma && this.cena.arte.disponiveis.has(chaveDaArte(arma.arma)) ? texturaDaArte(chaveDaArte(arma.arma)) : null
    this.arma.setVisible(Boolean(chaveDaArma))
    if (chaveDaArma) this.arma.setTexture(chaveDaArma).setOrigin(arma.pega.x / 32, arma.pega.y / 32)
    const costas = arma?.costas && this.cena.arte.disponiveis.has(chaveDaArte(arma.costas)) ? texturaDaArte(chaveDaArte(arma.costas)) : null
    this.costas.setVisible(Boolean(costas))
    if (costas) this.costas.setTexture(costas).setOrigin(0.5, 0.5).setRotation(movimentoDoHeroi.ondeVaiAAljava.rotacao)
  }

  // A cada quadro (Entidade.atualizarDesenho), como o DesenhoEmBlocos
  atualizar(agora, delta, andando, velocidade) {
    const { dono } = this
    if (dono.classe !== this.classe) this.trocarClasse(dono.classe)
    const m = movimentoDoHeroi
    const porSegundo = andando && !dono.caido ? m.passosPorSegundo : m.respiracaoPorSegundo
    this.fase += (delta / 1000) * porSegundo * Math.PI * 2
    if (!this.grafico.visible || !dono.visual.visible) return
    const fracao = dono.inicioDoGolpe !== undefined ? (agora - dono.inicioDoGolpe) / m.msDoGolpe : null
    const golpeAtivo = fracao !== null && fracao >= 0 && fracao < 1
    const mira = dono.anguloDaMira ?? 0
    // Para que lado olha: para a mira no golpe (e puxando o arco); andando, para onde anda
    if (golpeAtivo || dono.puxando) this.lado = Math.cos(mira) < 0 ? 'esquerda' : 'direita'
    else if (andando && Math.abs(velocidade.x) > 15) this.lado = velocidade.x < 0 ? 'esquerda' : 'direita'
    const jeito = this.ficha?.jeito
    // Parte 24: o escudo e o arco giram em volta do corpo seguindo a mira; o herói olha para o lado da mira
    if (jeito === 'escudo' || jeito === 'mira') this.lado = Math.cos(mira) < -0.05 ? 'esquerda' : Math.cos(mira) > 0.05 ? 'direita' : this.lado
    const empurrao = dono.escudo ? Math.round(dono.escudo.avanco.distancia / this.escala) : 0
    const pose = poseDoHeroi({
      fase: this.fase,
      andando: andando && !dono.caido,
      golpe: golpeAtivo ? { fracao, angulo: mira } : null,
      jeito,
      mira,
      lado: this.lado,
      empurrao,
    })
    const s = this.escala
    const espelho = this.lado === 'esquerda' ? -1 : 1
    this.deTras.setScale(espelho, 1)
    this.daFrente.setScale(espelho, 1)
    for (const parte of partes) {
      const { x, y } = recorte(parte, this.classe)
      const sobe = parte.startsWith('corpo') ? pose.corpo : pose[parte]
      this.pecas[parte].setPosition((x - 16) * s, (y + sobe - 16) * s)
    }
    const { ondeVaiAAljava, meioDoCorpo } = m
    const maoDaArma = ajustesDaClasse[this.classe]?.maoDaArma ?? m.maoDaArma
    this.costas.setPosition((ondeVaiAAljava.x - 16) * s, (ondeVaiAAljava.y + pose.corpo - 16) * s)
    if (pose.arma.orbita) {
      // Parte 24: em volta do meio do corpo (sem espelhar); a mão que segura vai junto, um pouco atrás da arma
      this.arma.setPosition((meioDoCorpo.x - 16 + pose.arma.dx) * s, (meioDoCorpo.y - 16 + pose.arma.dy) * s)
      const { largura, altura } = recorte('maoDireita', this.classe)
      const xDaMao = (meioDoCorpo.x - 16 + pose.maoNaArma.dx) * s - (largura * s) / 2
      this.pecas.maoDireita.setPosition(espelho === 1 ? xDaMao : -xDaMao - largura * s, (meioDoCorpo.y - 16 + pose.maoNaArma.dy) * s - (altura * s) / 2)
      // a ordem: o escudo na frente da mão; o arco na frente do corpo, atrás da mão que segura (Parte 30: sempre)
      const ordem = pose.arma.atras ? 0 : pose.arma.naFrenteDaMao ? 2 : 1
      if (this.grafico.getIndex(this.arma) !== ordem) this.grafico.moveTo(this.arma, ordem)
    } else {
      this.arma.setPosition(((maoDaArma.x - 16) * espelho + pose.arma.dx) * s, (maoDaArma.y - 16 + pose.arma.dy) * s)
      if (this.grafico.getIndex(this.arma) !== 1) this.grafico.moveTo(this.arma, 1)
    }
    // o escudo rompido treme (o mesmo tremor do bloqueio, jogo/ataques/escudo.js)
    const tremor = dono.escudo?.tremor?.forca ?? 0
    // Parte 30: olhando para a esquerda, a arma é o espelho do desenho (em volta da mão que segura), nunca girada 180°
    this.arma.setScale(this.escala * pose.arma.espelho, this.escala)
    this.arma.setRotation(pose.arma.rotacao + (tremor > 0 ? Math.sin(this.cena.agora / 16) * tremor * 0.3 : 0))
    this.pintar()
  }

  // O piscar (tudo de uma cor) e o escurecer de quem caiu
  pintar() {
    const todas = [...Object.values(this.pecas), this.arma, this.costas]
    for (const imagem of todas) {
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
