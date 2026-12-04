import { coresDaArena } from '../../dados/arenaDeTeste.js'
import { combateDeTeste } from '../../dados/balanceamento.js'
import { miraDoLider, msDoAtaqueNaTela } from '../../dados/arte.js'
import { corDaClasse } from '../../dados/classes.js'
import { habilidadesNasTeclas } from '../../regras/habilidadesDaArvore.js'
import { camadas, escalaDoTexto } from '../efeitos.js'
import { chapeuDaClasse, pecasDoBoneco } from '../../regras/bonecos.js'
import DesenhoDoHeroi from '../desenhoDoHeroi.js'
import Entidade, { BarraDeVida } from './Entidade.js'

const { tamanho } = combateDeTeste.personagem
const distanciaDaMira = tamanho * miraDoLider.distancia
const fonte = 'system-ui, "Segoe UI", sans-serif'

// Contorno colorido em volta de quem está sob um efeito (o primeiro da lista ganha)
const marcas = [
  { efeito: 'provocando', cor: 0xff4d4d },
  { efeito: 'fortalecido', cor: 0xffd700 },
  { efeito: 'fragil', cor: 0xff9ec4 },
]

// Líder ou aliado: quadrado da cor da classe, com barra de vida e de mana. Só o Líder tem o contorno branco
// grosso e a mira (o triângulo que gira para o mouse). Quem desmaia tomba, fica cinza e mostra a contagem
// dos 30 s e o anel da ajuda (TASK-044). Com a arte da classe (dados/arte.js), a imagem animada fica no lugar do
// quadrado, e o Líder ganha um anel branco no chão em vez do contorno.
export default class Personagem extends Entidade {
  constructor(cena, membro, x, y) {
    super(cena, { x, y, tamanho, cor: corDaClasse(membro.classe) })
    // O boneco em blocos da classe (RNF15, Parte 4): na cor da classe, com o chapéu dela; olha para a mira ao atacar e a
    // mão desse lado dá o "soquinho". No lugar do quadrado, até a pixel art chegar.
    // Parte 18: com os desenhos do Pablo na pasta da arte, eles no lugar dos blocos (o desenho dele recortado e mexido em
    // código, com a arma da classe; jogo/desenhoDoHeroi.js)
    this.classe = membro.classe
    if (DesenhoDoHeroi.existe(cena)) {
      this.desenhoEmCodigo = new DesenhoDoHeroi(cena, this)
      this.visual.add(this.desenhoEmCodigo.grafico)
      this.quadrado.setVisible(false)
    } else {
      this.usarDesenhoEmBlocos({
        gerarPecas: (pose) => pecasDoBoneco({ cor: corDaClasse(this.classe), chapeu: chapeuDaClasse(this.classe) }, pose),
        chave: () => `boneco:${this.classe}`,
        olharPelaMira: true,
      })
    }
    this.contornoEscuro = cena.add.rectangle(0, 0, tamanho + 10, tamanho + 10).setStrokeStyle(2, coresDaArena.contorno)
    this.contornoDoLider = cena.add.rectangle(0, 0, tamanho - 4, tamanho - 4).setStrokeStyle(5, 0xffffff)
    this.marca = cena.add.rectangle(0, 0, tamanho + 18, tamanho + 18).setVisible(false)
    this.visual.addAt(this.contornoEscuro, 0)
    this.visual.addAt(this.marca, 0)
    this.visual.add(this.contornoDoLider)
    this.anelDoLider = cena.add.ellipse(0, tamanho * 0.45, tamanho * 1.15, tamanho * 0.45).setStrokeStyle(3, 0xffffff, 0.95).setVisible(false)
    this.visual.addAt(this.anelDoLider, 0)
    // Parte 29: a mira fina e discreta, colada no Líder (antes 16 × 16 com contorno de 2)
    const { comprimento, meiaAltura, contorno } = miraDoLider
    this.mira = cena.add.triangle(0, 0, 0, -meiaAltura, comprimento, 0, 0, meiaAltura, 0xffffff).setStrokeStyle(contorno, coresDaArena.contorno)
    this.barra = new BarraDeVida(cena, tamanho + 8)
    this.barraDeMana = new BarraDeVida(cena, tamanho + 8, 0x5ab4ff, 2)
    this.anelDaAjuda = cena.add.graphics().setDepth(camadas.textos - 3)
    this.textoDoDesmaio = cena.add
      .text(x, y, '', { fontFamily: fonte, fontSize: '22px', fontStyle: 'bold', color: '#ffffff', stroke: '#1c2230', strokeThickness: 5, align: 'center' })
      .setOrigin(0.5, 1)
      .setDepth(camadas.textos - 1)
      .setScale(escalaDoTexto(cena))
      .setVisible(false)

    this.caido = false
    this.caidoDesde = 0
    this.progressoDaAjuda = 0
    this.perdido = false
    this.anguloDaMira = 0
    this.fimDaImunidade = 0
    this.fimDaFragilidade = 0
    this.fimDoFortalecimento = 0
    this.provocandoAte = 0
    this.ultimoAtaque = null
    this.ultimoUsoDaHabilidade = [null, null, null]
    this.escudo = null // o Tanque tem um (jogo/ataques/escudo.js)
    this.ia = { voltando: false } // memória da IA quando é aliado
    this.definirMembro(membro)
  }

  // Classe, vida, mana e papel (Líder ou aliado). Trocar de classe mantém a fração da vida e da mana
  // e zera as recargas (cada classe tem as suas).
  definirMembro(membro) {
    const fracaoDaVida = this.membro ? this.vida / this.vidaMaxima : 1
    const fracaoDaMana = this.membro ? this.mana / this.manaMaxima : 1
    if (this.membro && this.membro.classe !== membro.classe) {
      this.ultimoAtaque = null
      this.ultimoUsoDaHabilidade = [null, null, null]
    }
    this.membro = membro
    this.classe = membro.classe
    this.usarArte(membro.classe)
    this.nivel = membro.nivel ?? 1 // decide a IA quando é aliado
    this.chanceDeCritico = membro.chanceDeCritico ?? 0 // pela Agilidade (regras/combate.js)
    // Força e Agilidade: o arco do Arqueiro (ajustes de 14/10, regras/arco.js) usa as duas
    this.forca = membro.forca ?? 0
    // Parte 3 (11/2026): o dano da arma e a cura pelo atributo, e a velocidade pela Agilidade (regras/atributos.js)
    this.fatorDeDano = membro.fatorDeDano ?? 1
    this.fatorDeCura = membro.fatorDeCura ?? 1
    this.velocidade = membro.velocidade ?? combateDeTeste.personagem.velocidade
    this.agilidade = membro.agilidade ?? 0
    this.puxando = null
    this.defesa = membro.defesa ?? 0 // do equipamento (Fase 4): tira uma parte do dano recebido
    this.reducaoDeRecarga = membro.reducaoDeRecarga ?? 0 // do equipamento (Fase 4): recargas mais curtas
    this.vidaMaxima = membro.vidaMaxima
    this.vida = Math.max(1, Math.round(fracaoDaVida * membro.vidaMaxima))
    this.manaMaxima = membro.manaMaxima
    this.mana = fracaoDaMana * membro.manaMaxima
    this.manaPorSegundo = membro.manaPorSegundo
    // As teclas 1, 2 e 3 do personagem, com os números do nível de cada habilidade (Fase 4, a árvore)
    this.habilidades = membro.teclas ?? habilidadesNasTeclas({ classe: membro.classe })
    this.multiplicadorDeCura = membro.multiplicadorDeCura ?? 1 // passiva de cura (Sacerdote)
    this.lider = membro.lider
    // O Líder é mais pesado na separação (os aliados saem da frente dele) e é o jogador quem anda com ele
    this.peso = membro.lider ? combateDeTeste.separacao.pesoDoLider : 1
    this.andaSozinho = !membro.lider
    if (!this.caido) this.definirCor(corDaClasse(membro.classe))
    // Com o boneco (de quadradinho ou a imagem), o Líder tem o anel branco no chão; o contorno é só do quadrado
    const comBoneco = Boolean(this.boneco || this.desenhoEmCodigo)
    this.contornoEscuro.setVisible(this.lider && !comBoneco)
    this.contornoDoLider.setVisible(this.lider && !comBoneco)
    this.anelDoLider.setVisible(this.lider && comBoneco)
    this.mira.setVisible(this.lider && !this.caido)
  }

  // Na arte: caído, desmaiado; logo depois de atacar ou usar uma habilidade, o ataque, olhando para a mira
  animacaoDoMomento(agora, andando) {
    if (this.caido) return { animacao: 'desmaiado' }
    // O ataque fica na tela o tempo da animação da arte (o Mago mostra os 6 quadros do "fireball"), nunca menos que o mínimo
    const msDoAtaque = Math.max(msDoAtaqueNaTela, this.boneco?.msDaAnimacao('atacando') ?? 0)
    if (this.inicioDoGolpe !== undefined && agora - this.inicioDoGolpe < msDoAtaque) {
      return { animacao: 'atacando', olharPara: { x: Math.cos(this.anguloDaMira), y: Math.sin(this.anguloDaMira) }, desde: this.inicioDoGolpe }
    }
    return super.animacaoDoMomento(agora, andando)
  }

  get provocando() {
    return this.cena.agora < this.provocandoAte
  }

  get fragil() {
    return this.cena.agora < this.fimDaFragilidade
  }

  get fortalecido() {
    return this.cena.agora < this.fimDoFortalecimento
  }

  // Caído, não se mexe na separação: os outros saem de cima dele
  get fixo() {
    return this.caido
  }

  atualizarMira(angulo) {
    this.mira.setPosition(this.x + Math.cos(angulo) * distanciaDaMira, this.y + Math.sin(angulo) * distanciaDaMira)
    this.mira.setRotation(angulo)
    this.mira.setDepth(this.y + 2)
  }

  atualizarDesenho(agora, delta) {
    super.atualizarDesenho(agora, delta)
    const topo = this.y - tamanho * 0.5
    this.barra.atualizar(this.x, topo - 20, this.vida / this.vidaMaxima)
    this.barraDeMana.atualizar(this.x, topo - 14, this.mana / this.manaMaxima)
    // Caído fica apagado; imune depois de apanhar, pisca
    const imune = agora < Math.max(this.fimDaImunidade, this.fimDoPiscarDeDano ?? 0)
    this.visual.setAlpha(this.caido ? 0.7 : imune && Math.floor(agora / 60) % 2 ? 0.35 : 1)
    const marca = this.caido ? null : marcas.find(({ efeito }) => this[efeito])
    this.marca.setVisible(Boolean(marca))
    if (marca) this.marca.setStrokeStyle(4, marca.cor, 0.5 + 0.5 * Math.abs(Math.sin(agora / 140)))
  }

  // Contagem dos 30 s em cima de quem caiu e o anel da ajuda enchendo (verde com a área limpa)
  mostrarDesmaio({ segundos, fracaoDaAjuda, ajudando, limpa }) {
    const linhaDeBaixo = ajudando ? (limpa ? 'levantando...' : 'inimigos perto!') : ''
    // Parte 69: o texto só é redesenhado quando muda (o setColor e o setFontSize redesenham e reenviam a textura sempre;
    // a cada quadro, isso pesava no meio dos mobs)
    const texto = linhaDeBaixo ? `${segundos}\n${linhaDeBaixo}` : String(segundos)
    const cor = segundos <= 10 ? '#ff8f8f' : '#ffffff'
    const chave = `${texto}|${cor}`
    if (this.chaveDoDesmaio !== chave) {
      this.chaveDoDesmaio = chave
      this.textoDoDesmaio.setText(texto).setColor(cor).setFontSize(linhaDeBaixo ? 18 : 22)
    }
    this.textoDoDesmaio.setVisible(true).setPosition(this.x, this.y - tamanho * 0.5 - 26)
    const anel = this.anelDaAjuda
    anel.clear()
    anel.lineStyle(5, 0x1c2230, 0.35).strokeCircle(this.x, this.y, tamanho * 0.85)
    if (fracaoDaAjuda > 0) {
      anel.lineStyle(5, 0x7dff7d, 1)
      anel.beginPath()
      anel.arc(this.x, this.y, tamanho * 0.85, -Math.PI / 2, -Math.PI / 2 + fracaoDaAjuda * Math.PI * 2, false)
      anel.strokePath()
    } else if (ajudando && !limpa) {
      anel.lineStyle(5, 0xffa040, 0.9).strokeCircle(this.x, this.y, tamanho * 0.85)
    }
  }

  // Sem vida: o quadrado tomba e fica cinza
  cair() {
    this.caido = true
    this.progressoDaAjuda = 0
    this.parar()
    this.corpo.body.setVelocity(0, 0)
    this.corpo.body.setImmovable(true)
    this.definirCor(0x777777)
    this.mira.setVisible(false)
    this.anelDoLider.setVisible(false) // o anel tombaria junto com o desenho
    // Com a imagem de desmaiado, ela já mostra o personagem caído; sem ela, o desenho tomba e escurece
    const comImagemDeDesmaiado = this.boneco?.tem('desmaiado')
    this.boneco?.escurecer(comImagemDeDesmaiado ? null : 0x8a8a8a)
    if (!comImagemDeDesmaiado) this.cena.tweens.add({ targets: this.visual, angle: 90, duration: 400, ease: 'Bounce.Out' })
  }

  // Levantado (pela ajuda ou pela Ressurreição): volta de pé, com a vida dada
  levantar(vida) {
    this.caido = false
    this.vida = Math.min(this.vidaMaxima, Math.max(1, vida))
    this.progressoDaAjuda = 0
    this.corpo.body.setImmovable(false)
    this.definirCor(corDaClasse(this.classe))
    this.boneco?.escurecer(null)
    this.mira.setVisible(this.lider)
    this.anelDoLider.setVisible(this.lider && Boolean(this.boneco || this.desenhoEmCodigo))
    this.textoDoDesmaio.setVisible(false)
    this.anelDaAjuda.clear()
    this.travamento = null
    this.manobra = null
    this.cena.tweens.add({ targets: this.visual, angle: 0, duration: 300, ease: 'Back.Out' })
    this.deformar(1.25, 1.25, 80, 200)
  }

  destruir() {
    super.destruir()
    this.mira.destroy()
    this.barra.destruir()
    this.barraDeMana.destruir()
    this.anelDaAjuda.destroy()
    this.textoDoDesmaio.destroy()
  }
}
