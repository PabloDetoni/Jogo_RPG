import { coresDaArena } from '../../dados/arenaDeTeste.js'
import { velocidadeDoMovimento } from '../../regras/combate.js'
import { combateDeTeste, mundo } from '../../dados/balanceamento.js'
import { alvoDoInimigo, maisProximo } from '../../regras/iaDosAliados.js'
import { dentroDoTerritorio, passoNaArea } from '../../regras/mobs.js'
import { zonaNoTerreno } from '../../regras/terreno.js'
import { fichaNaVisao } from '../../regras/visao.js'
import { alcanceDoMob, chegouEmCasa, conferirPerseguicao, limiteDePerseguicao } from '../../regras/voltaParaCasa.js'
import { dentroDaLeva, dentroDoAcampamento } from '../../regras/acampamento.js'
import { bichosEmBlocos } from '../../dados/bonecos.js'
import { escalaDoBicho, pecasDoBicho } from '../../regras/bonecos.js'
import { numeroFlutuante, particulas } from '../efeitos.js'
import Entidade, { BarraDeVida } from './Entidade.js'

// Base dos inimigos: vida e barra, passear à toa em volta de casa, perseguir quem do grupo entrar no raio
// de detecção e desistir depois do raio de desistência (Conceito §11.3), e o "pop" ao morrer.
// Na Floresta (Fase 3, TASK-062), cada mob tem um território (raioDoTerritorio, contando de onde nasceu): ele só
// persegue quem está dentro dele; quando o grupo sai, desiste e volta para casa. O não hostil (hostil: false) só
// reage se for atacado. Atacado, qualquer mob persegue um tempo mesmo fora do território (um tiro de longe tem
// resposta).
// O alvo é escolhido em regras/iaDosAliados.js: o Tanque perto atrai, e a Provocação puxa todos no raio.
// Cada inimigo tem um "!" quando começa a perseguir e um "?" quando desiste, para dar para ver.
// Território pela área (Parte 6a): na Floresta grande, o mob nunca anda para fora da zona onde nasceu e só persegue
// quem está nela (o cervo não entra onde há lobo; quem foge para a zona neutra fica a salvo). Bando (Parte 6a): quem
// começa a perseguir chama os do mesmo bando que estão perto (a matilha do Alfa; o acampamento goblin, na 6b).
export default class Inimigo extends Entidade {
  // O bicho em blocos da espécie (RNF15, Parte 4b: lobo, javali, cervo, aranha), no lugar do quadrado. Sem receita
  // (os mobs de teste da arena), continua o quadrado.
  usarDesenhoDeBicho(tipo) {
    if (!bichosEmBlocos[tipo]) return
    this.usarDesenhoEmBlocos({ gerarPecas: (pose) => pecasDoBicho(tipo, pose), chave: () => `bicho:${tipo}`, escala: escalaDoBicho(tipo, this.tamanho) })
  }

  constructor(cena, x, y, config, cor) {
    super(cena, { x, y, tamanho: config.tamanho, cor })
    // Parte 29: nenhum monstro enxerga, persegue nem ataca de fora da tela (regras/visao.js)
    this.config = fichaNaVisao(config)
    this.vida = config.vida
    this.vidaMaxima = config.vida
    this.barra = new BarraDeVida(cena, config.tamanho, 0xff5a5a)
    this.casa = { x, y }
    this.casaFixa = config.raioDoTerritorio ? { x, y } : null // o centro do território (só na Floresta)
    this.provocadoAte = 0 // até quando persegue mesmo fora do território (foi atacado)
    this.voltandoAte = 0 // voltando para casa depois de desistir: não olha para o grupo
    this.destinoDoPasseio = null
    this.proximoPasseio = 0
    this.estado = 'passeando'
    this.alvo = null // quem do grupo ele persegue
    this.peso = combateDeTeste.separacao.pesoDoInimigo
    this.andaSozinho = true
    this.dormindo = false // longe do Líder (Fase 3): não pensa nem anda
    this.bando = null // os mobs do mesmo bando (lista compartilhada), ou null
    this.acampamento = null // o acampamento goblin de quem mora nele (Parte 6b), ou null
    this.leva = null // a parte do forte (Parte 11: Portão, Pátio ou Torre), ou null
    // Parte 58: a volta para casa (regras/voltaParaCasa.js): o que ele lembra da perseguição e se está voltando
    this.perseguicao = { foraDoAlcanceDesde: null, ultimoAlcance: null, ultimoGolpeRecebido: null, inicioDaPerseguicao: null }
    this.voltandoParaCasa = false
    this.avisoDeVoltandoEm = 0
    this.corpo.body.setCollideWorldBounds(true)
  }

  // Parte 58: o mob desiste e volta para casa (sem levar dano até chegar; lá, recupera a vida e esquece quem atacou)
  voltarParaCasa(agora) {
    this.desistir(agora)
    this.voltandoParaCasa = true
    this.voltandoAte = Infinity
    this.perseguicao = { foraDoAlcanceDesde: null, ultimoAlcance: null, ultimoGolpeRecebido: null, inicioDaPerseguicao: null }
    this.avisarVoltando(agora)
  }

  avisarVoltando(agora) {
    if (agora - this.avisoDeVoltandoEm < 1200) return
    this.avisoDeVoltandoEm = agora
    numeroFlutuante(this.cena, this.x, this.y - this.tamanho, 'Voltando', '#d8e6ff', 18)
  }

  // A cada decisão, perseguindo: o alvo passou do limite, ou ficou fora do alcance tempo demais? (só com casa fixa,
  // na Floresta; na arena de teste, não)
  conferirVolta(agora, alvo) {
    if (!this.casaFixa) return false
    const regra = mundo.voltaParaCasa
    const situacao = alvo
      ? { distancia: this.distanciaAte(alvo), naArea: this.naMinhaArea(alvo), distanciaDeCasa: Math.hypot(alvo.x - this.casaFixa.x, alvo.y - this.casaFixa.y) }
      : null
    this.perseguicao.inicioDaPerseguicao ??= agora
    const { estado, voltar } = conferirPerseguicao(this.perseguicao, { agora, alvo: situacao, alcance: alcanceDoMob(this.config), limite: limiteDePerseguicao(this.config, regra) }, regra)
    this.perseguicao = estado
    if (voltar) this.voltarParaCasa(agora)
    return voltar
  }

  // Quanto bate (a IA avançada do Arqueiro foca o inimigo mais forte)
  get dano() {
    return this.config.dano
  }

  get perseguindo() {
    return this.estado !== 'passeando'
  }

  // Parte 47: na partida online, o anfitrião conta o golpe aos convidados (eles repetem só a animação, sem dano)
  contarGolpe(golpe, tipo = null) {
    this.cena.rede?.golpeDoMob?.(this, golpe, tipo)
  }

  distanciaAte(alvo) {
    return Math.hypot(alvo.x - this.x, alvo.y - this.y)
  }

  // O ponto está na zona do mob? (sem a zona ou sem o terreno, como na arena de teste, vale tudo; a mata vale, porque a
  // parede já segura). Acampamento goblin (Parte 6b): quem mora nele não sai dele (com a folga do território) e os
  // outros mobs não entram nele.
  naMinhaArea(ponto) {
    const terreno = this.cena.mapa?.terreno
    if (!this.regiao || !terreno) return true
    const { acampamento } = mundo
    // o forte por partes (Parte 11): o goblin de uma parte só vê e só persegue quem está nela (com a folga)
    if (this.leva) return dentroDaLeva(this.acampamento, this.leva, ponto, mundo.forte.folgaDaLeva)
    if (this.acampamento) return dentroDoAcampamento(this.acampamento, ponto, acampamento.folgaDoTerritorio)
    if (this.cena.mapa.acampamentos?.some((um) => dentroDoAcampamento(um, ponto, acampamento.tronco))) return false
    const zona = zonaNoTerreno(terreno, this.cena.mapa.regioes, ponto)
    return !zona || zona.id === this.regiao
  }

  // Andar sem sair da zona (desliza pela borda). Empurrado para fora (um golpe), volta para casa, na mesma velocidade,
  // antes de qualquer outra coisa (senão, perseguindo, ele seguia o grupo para fora da área).
  andar(velocidade) {
    if (this.naMinhaArea(this)) {
      super.andar(passoNaArea(this, velocidade, (ponto) => this.naMinhaArea(ponto)))
      return
    }
    const rapidez = Math.hypot(velocidade.x, velocidade.y)
    super.andar(this.casaFixa && rapidez > 0 ? this.velocidadeAte(this.casaFixa, rapidez) : velocidade)
  }

  // Chama o bando: quem está perto e à toa passa a perseguir o mesmo alvo (provocado, como se tivesse apanhado). No
  // acampamento e no forte, acorda todo mundo, mesmo longe (o forte tem mais de 1.000 px de canto a canto).
  alertarBando(alvo, agora) {
    if (!this.bando || !alvo) return
    for (const outro of this.bando) {
      const longe = !this.acampamento && this.distanciaAte(outro) > mundo.bando.raioDoAlerta
      if (outro === this || outro.morto || outro.perseguindo || outro.voltandoParaCasa || longe) continue
      outro.provocadoAte = agora + mundo.msProvocado
      outro.voltandoAte = 0
      outro.alvo = alvo
      outro.estado = 'perseguindo'
      numeroFlutuante(outro.cena, outro.x, outro.y - outro.tamanho, '!', '#ffe14a', 30)
    }
  }

  // Decide quem perseguir (ou voltar a passear). Devolve o alvo, ou null se está passeando.
  decidirAlvo(agora) {
    // Parte 58: voltando para casa, não olha para ninguém
    if (this.voltandoParaCasa) return null
    const perseguia = this.perseguindo
    const provocado = agora < this.provocadoAte
    // Voltando para casa (ou não hostil sem ter sido atacado), não olha para o grupo
    if ((agora < this.voltandoAte || this.config.hostil === false) && !provocado) {
      if (perseguia) this.desistir(agora)
      return null
    }
    // Só conta quem está dentro do território (atacado, conta todo mundo por um tempo)
    const membros = this.casaFixa && !provocado
      ? this.cena.membrosDePe.filter((membro) => dentroDoTerritorio(this.casaFixa, membro, this.config.raioDoTerritorio) && this.naMinhaArea(membro))
      : this.cena.membrosDePe
    // Provocado (apanhou ou o bando chamou), só desiste mais longe: quem atirou de longe ou o bando chamado de longe
    // continua no alvo
    const raioDeDesistencia = provocado ? Math.max(this.config.raioDeDesistencia, mundo.bando.raioProvocado) : this.config.raioDeDesistencia
    const alvo = alvoDoInimigo(this, membros, {
      alvoAtual: this.alvo,
      raioDeDeteccao: this.config.raioDeDeteccao,
      raioDeDesistencia,
      raioDeAtracao: combateDeTeste.ia.raioDeAtracaoDoTanque,
      raioDaProvocacao: combateDeTeste.habilidades.tanque.raio,
    })
    this.alvo = alvo
    if (alvo && perseguia && this.conferirVolta(agora, alvo)) return null
    if (alvo && !perseguia) {
      this.perseguicao.inicioDaPerseguicao = agora
      this.estado = 'perseguindo'
      numeroFlutuante(this.cena, this.x, this.y - this.tamanho, '!', '#ffe14a', 30)
      this.alertarBando(alvo, agora)
    } else if (!alvo && perseguia) {
      this.desistir(agora)
    }
    return alvo
  }

  // Volta a andar à toa: em volta de onde estava (arena) ou de volta para casa, sem olhar para o grupo (Floresta)
  desistir(agora) {
    this.estado = 'passeando'
    this.casa = this.casaFixa ? { ...this.casaFixa } : { x: this.x, y: this.y }
    if (this.casaFixa) this.voltandoAte = agora + mundo.msVoltandoParaCasa
    this.provocadoAte = 0
    this.destinoDoPasseio = null
    this.proximoPasseio = agora + 700
    this.alvo = null
    this.parar()
    numeroFlutuante(this.cena, this.x, this.y - this.tamanho, '?', '#ffffff', 28)
  }

  // Apanhou: se estava à toa, vai atrás de quem do grupo estiver mais perto (até o não hostil revida), mesmo fora
  // do território por um tempo
  aoApanhar(agora) {
    // Parte 58: voltando para casa, não reage (e não leva dano: CenaArena.acertar)
    if (this.voltandoParaCasa) return
    this.perseguicao.ultimoGolpeRecebido = agora ?? this.cena.agora
    this.provocadoAte = (agora ?? this.cena.agora) + mundo.msProvocado
    this.voltandoAte = 0
    const alvo = maisProximo(this, this.cena.membrosDePe)
    if (!this.perseguindo && alvo) {
      this.alvo = alvo
      this.estado = 'perseguindo'
      numeroFlutuante(this.cena, this.x, this.y - this.tamanho, '!', '#ffe14a', 30)
      this.alertarBando(alvo, agora ?? this.cena.agora)
    }
  }

  // Velocidade para ir até o alvo contornando as pedras (caminho na grade)
  velocidadeAte(alvo, velocidade) {
    return this.cena.navegador.velocidadeAte(this, alvo, velocidade, this.cena.agora)
  }

  passear(agora) {
    // Parte 58: voltando para casa (depois de não alcançar quem batia): anda direto, mais rápido; chegando, recupera a
    // vida e esquece quem o atacou (o "reset" dos RPGs; não é cura)
    if (this.voltandoParaCasa) {
      if (chegouEmCasa(this, this.casaFixa ?? this.casa, this.config.raioDoPasseio ?? 60)) {
        this.voltandoParaCasa = false
        this.voltandoAte = agora + 600
        this.vida = this.vidaMaxima
        this.provocadoAte = 0
        this.parar()
        return
      }
      this.avisarVoltando(agora)
      this.andar(this.velocidadeAte(this.casaFixa ?? this.casa, this.config.velocidade * mundo.voltaParaCasa.velocidadeDaVolta))
      return
    }
    // Longe de casa (desistiu de perseguir): volta andando, pelo caminho em volta das pedras
    if (this.casaFixa && this.distanciaAte(this.casa) > this.config.raioDoPasseio * 1.6) {
      this.andar(this.velocidadeAte(this.casa, this.config.velocidade * 0.85))
      return
    }
    if (agora >= this.proximoPasseio) {
      const angulo = Math.random() * Math.PI * 2
      const raio = Math.random() * this.config.raioDoPasseio
      this.destinoDoPasseio = { x: this.casa.x + Math.cos(angulo) * raio, y: this.casa.y + Math.sin(angulo) * raio }
      this.proximoPasseio = agora + 1500 + Math.random() * 1500
    }
    const destino = this.destinoDoPasseio
    if (!destino || this.distanciaAte(destino) < 8) {
      this.parar()
      return
    }
    this.andar(velocidadeDoMovimento(destino.x - this.x, destino.y - this.y, this.config.velocidade * 0.4))
  }

  atualizarDesenho(agora, delta) {
    super.atualizarDesenho(agora, delta)
    this.barra.atualizar(this.x, this.y - this.tamanho * 0.5 - 12, this.vida / this.vidaMaxima)
  }

  definirVisivel(visivel) {
    if (this.visual.visible === visivel) return
    super.definirVisivel(visivel)
    this.barra.definirVisivel(visivel)
  }

  // Some com um "pop" de partículas
  morrer() {
    particulas(this.cena, this.x, this.y, this.cor, 18, 300)
    particulas(this.cena, this.x, this.y, 0xffffff, 8, 200)
    this.destruir()
  }

  destruir() {
    super.destruir()
    this.barra.destruir()
  }
}

export const corDoInimigo = { mobVermelho: coresDaArena.mobVermelho, atirador: coresDaArena.atirador }
