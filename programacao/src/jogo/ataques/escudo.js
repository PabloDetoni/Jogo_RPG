import { coresDaArena } from '../../dados/arenaDeTeste.js'
import { combateDeTeste } from '../../dados/balanceamento.js'
import { circuloTocaRetanguloGirado, noArco } from '../../regras/combate.js'

const config = combateDeTeste.ataques.tanque

// Tanque (Líder ou aliado): escudo grande sempre na frente, girando com a mira do dono. Bloqueia os tiros
// que batem nele e os golpes que vêm da frente (até o limite pela Força do dono; acima, rompe e treme: ajustes na
// partida, 14/10). O ataque dá um empurrão curto, com pouco dano, que joga o inimigo para trás. Caído, ninguém segura
// o escudo.
export default class Escudo {
  constructor(cena, dono) {
    this.cena = cena
    this.dono = dono
    this.angulo = 0
    this.avanco = { distancia: 0 } // o escudo avança um pouco no empurrão
    this.tremor = { forca: 0 } // 1 quando rompe, até 0: o escudo balança e fica avermelhado
    this.forma = cena.add
      .rectangle(dono.x, dono.y, config.espessuraDoEscudo, config.larguraDoEscudo, coresDaArena.escudo)
      .setStrokeStyle(3, coresDaArena.contorno)
  }

  get ativo() {
    return !this.dono.caido && !this.dono.morto
  }

  atualizar() {
    const angulo = this.dono.anguloDaMira
    this.angulo = angulo
    // Parte 24: com o desenho do Pablo, o escudo dele gira em volta do Tanque (jogo/desenhoDoHeroi.js) e o retângulo
    // fica invisível (continua sendo o bloqueio); na frente, o arco transparente mostra o que está sendo defendido
    const comDesenho = Boolean(this.dono.desenhoEmCodigo?.ehHeroi)
    this.forma.setVisible(this.ativo && !comDesenho)
    this.desenharArco(comDesenho && this.ativo, angulo)
    const distancia = config.distanciaDoEscudo + this.avanco.distancia
    // Tremor (escudo rompido): balança de lado e gira um pouco, só no desenho (o bloqueio usa o ângulo da mira)
    const balanco = this.tremor.forca > 0 ? Math.sin(this.cena.agora / 16) * this.tremor.forca : 0
    const lado = angulo + Math.PI / 2
    this.forma
      .setPosition(this.dono.x + Math.cos(angulo) * distancia + Math.cos(lado) * balanco * 7, this.dono.y + Math.sin(angulo) * distancia + Math.sin(lado) * balanco * 7)
      .setRotation(angulo + balanco * 0.3)
      .setFillStyle(this.tremor.forca > 0.05 ? coresDaArena.escudoRompidoNoEscudo : coresDaArena.escudo)
      .setDepth(this.dono.y + 3)
  }

  // O arco defendido (Parte 24): uma fatia transparente na frente do Tanque, da abertura do bloqueio
  desenharArco(visivel, angulo) {
    if (!this.arco) this.arco = this.cena.add.graphics()
    this.arco.setVisible(visivel)
    if (!visivel) return
    const meia = ((config.aberturaDoBloqueioGraus / 2) * Math.PI) / 180
    const { x, y } = this.dono
    const raio = config.raioDoArcoDefendido
    const rompido = this.tremor.forca > 0.05
    const cor = rompido ? coresDaArena.escudoRompidoNoEscudo : 0xffffff
    this.arco.clear()
    this.arco.fillStyle(cor, rompido ? 0.18 : 0.1)
    this.arco.slice(x, y, raio, angulo - meia, angulo + meia, false)
    this.arco.fillPath()
    this.arco.lineStyle(2, cor, 0.35)
    this.arco.beginPath()
    this.arco.arc(x, y, raio, angulo - meia, angulo + meia, false)
    this.arco.strokePath()
    this.arco.setDepth(y - 2)
  }

  // Golpe forte demais para a Força do dono: o escudo treme por um instante
  tremer() {
    this.cena.tweens.killTweensOf(this.tremor)
    this.tremor.forca = 1
    this.cena.tweens.add({ targets: this.tremor, forca: 0, duration: config.msDoTremor, ease: 'Quad.Out' })
  }

  // A espessura fica na direção da mira; a largura, atravessada
  retangulo() {
    return { x: this.forma.x, y: this.forma.y, largura: config.espessuraDoEscudo, altura: config.larguraDoEscudo }
  }

  bloqueiaTiro(circulo) {
    return this.ativo && circuloTocaRetanguloGirado(circulo, this.retangulo(), this.angulo)
  }

  // Golpe corpo a corpo vindo da frente (dentro da abertura do bloqueio)
  bloqueiaGolpe(origem) {
    return this.ativo && noArco(this.dono, this.angulo, Infinity, config.aberturaDoBloqueioGraus, origem)
  }

  empurrar() {
    this.cena.tweens.killTweensOf(this.avanco)
    this.cena.tweens.add({ targets: this.avanco, distancia: 24, duration: 70, yoyo: true, ease: 'Quad.Out' })
    for (const alvo of this.cena.alvosDoJogador()) {
      if (noArco(this.dono, this.angulo, config.alcanceDoEmpurrao + alvo.tamanho / 2, config.aberturaDoBloqueioGraus, alvo)) {
        this.cena.acertar(alvo, config.dano * (this.dono.fatorDeDano ?? 1), this.dono, config.empurrao, this.dono) // Força (Parte 3)
      }
    }
    this.dono.deformar(1.1, 0.9, 50, 120)
  }

  destruir() {
    this.cena.tweens.killTweensOf(this.avanco)
    this.cena.tweens.killTweensOf(this.tremor)
    this.forma.destroy()
    this.arco?.destroy()
  }
}
