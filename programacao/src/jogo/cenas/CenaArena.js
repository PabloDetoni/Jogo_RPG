import { ligarRedeNaCena } from '../redeNaCena.js'
import * as Phaser from 'phaser'
import { coresDaArena, faixaDeBaixo, faixas, tamanhoDaArena } from '../../dados/arenaDeTeste.js'
import { arteDaFloresta } from '../../dados/arte.js'
import { ALCANCE_VISAO, combateDeTeste, critico, mundo, visao } from '../../dados/balanceamento.js'
import { nomeDaClasse } from '../../dados/classes.js'
import { controlesDeToque } from '../../dados/interface.js'
import { noiteNaPartida } from '../../dados/noite.js'
import { criacoesNoJogo } from '../../dados/criacoesNoJogo.js'
import DesenhoDaCriacao from '../desenhoDaCriacao.js'
import DesenhoPorPartes, { cabeNoCorpoDosHerois } from '../desenhoPorPartes.js'
import { miraDoToque, pontoNaDirecao } from '../../regras/toque.js'
import {
  segundosDaAjuda,
  segundosDaFuga,
  segundosDeCombateDepoisDoDano,
  segundosParaLevantar,
  segundosRetornoNormal,
  vidaAoSerAjudadoPercentual,
} from '../../dados/regras.js'
import { motivosDoFim } from '../../dados/resultados.js'
import {
  alternarRetorno,
  avancarFuga,
  avancarRetorno,
  comecarFuga,
  custoDaFuga,
  estaEmCombate,
  nivelComOXpDaPartida,
  segundosDaContagem,
  somarTempoAtivo,
  somarXpDoAbate,
  xpParaOProximoNivel,
} from '../../regras/andamentoDaPartida.js'
import { aplicarDano, circuloTocaRetangulo, golpeNoEscudo, fracaoDaRecarga, imuneContra, podeUsar, registrarImunidade, retangulosSeTocam, rolarCritico, vagaNaFormacao, velocidadeDoMovimento, vetorDeEmpurrao } from '../../regras/combate.js'
import { comoPeloResultado, pontuacaoBase } from '../../regras/fimDaPartida.js'
import { fimDaPartidaOnline, proximoParaAssistir } from '../../regras/partidaOnline.js'
import { areaLimpa, avancarAjuda, escolherAjudantes, estaAjudando, fimPorDesmaio, segundosRestantes, vidaAoLevantar } from '../../regras/desmaio.js'
import { classesQueFaltam, membroDeTeste, trocarClasseDoLider } from '../../regras/grupoDaPartida.js'
import { avisoDoMotivo, gastarMana, podeUsarHabilidade, regenerarMana } from '../../regras/habilidades.js'
import { itemDoCatalogo } from '../../dados/itens.js'
import { contaAoPegar, itemDescartado, itemDropado, itemNatural, tempoRestante } from '../../regras/itensNoChao.js'
import { aliadoQueMaisPrecisa, multiplicadorAtivo, recargaComEfeitos, usarItemEm } from '../../regras/itensNaPartida.js'
import { escolherPedra } from '../../regras/arte.js'
import { reducaoPelaDefesa } from '../../regras/equipamento.js'
import { tocarEfeito } from '../../audio/gerenciador.js'
import { efeitoDoAtaque } from '../../regras/som.js'
import { avancarComEventos, avisoDaMissao } from '../../regras/missoes.js'
import { mapaDoBioma } from '../../regras/mapaDaPartida.js'
import { capacidadeDaMochila, descartarDaMochilaDaPartida, guardarNaMochila, itensLevados, pesoTotal } from '../../regras/mochila.js'
import { espalharMobs, fichaDoMob, pontosEmVolta } from '../../regras/mobs.js'
import { fichaNaVisao, larguraDaCamera, mostraCirculoDoAlcance, zoomDaVisao } from '../../regras/visao.js'
import { levaEm, lugaresNaLeva, lugaresNoAcampamento, raioExterno } from '../../regras/acampamento.js'
import { areaEm, codificarNevoa, criarNevoa, criarSorteio, decodificarNevoa, inicioDoPontoDePartida, marcarCelula, regiaoEm, revelarEmVolta } from '../../regras/mundo.js'
import { idsDosNiveisDaIA, nivelDaIA, nivelParaTestar } from '../../regras/nivelDaIA.js'
import { acompanharTravamento, desfazerSobreposicoes, escorregar, linhaLivre, manobraParaDestravar, pontoLivreMaisProximo, separacao, tirarDasParedes } from '../../regras/movimento.js'
import { multiplicadorQueVale, saltoMaximoComDev } from '../../regras/opcoesDeDev.js'
import { zonaNoTerreno } from '../../regras/terreno.js'
import { criarIndice, retangulosEntre, retangulosNaCaixa, retangulosPerto } from '../../regras/vizinhanca.js'
import Aura from '../ataques/aura.js'
import BolaMagica from '../ataques/bolaMagica.js'
import Escudo from '../ataques/escudo.js'
import { golpeDeEspada } from '../ataques/espada.js'
import Flecha from '../ataques/flecha.js'
import { colisaoVolta, liderAtravessa, naFrenteDoLider, saidaDoAliado, velocidadeParaAbrir } from '../../regras/passagemDoLider.js'
import { DesenhoDoArco, cargaAtual, comecarAPuxar, flechaAgora, horaDeSoltar, msDeRecargaDoAtaque, multiplicadorDaVelocidade, podePuxar, puxarParaADistancia, usaArco } from '../arco.js'
import { camadas, criarTexturas, escalaDoTexto, numeroFlutuante, particulas, rastro, tremerTela } from '../efeitos.js'
import AnimalPacifico from '../entidades/AnimalPacifico.js'
import Atirador from '../entidades/Atirador.js'
import BonecoDeTreino from '../entidades/BonecoDeTreino.js'
import GoblinXama from '../entidades/GoblinXama.js'
import GuardiaoDaFloresta from '../entidades/GuardiaoDaFloresta.js'
import Ogro from '../entidades/Ogro.js'
import ItemNoChao from '../entidades/ItemNoChao.js'
import Inimigo from '../entidades/Inimigo.js'
import MobVermelho from '../entidades/MobVermelho.js'
import Personagem from '../entidades/Personagem.js'
import { carregarArte, prepararArte, texturaDaArte } from '../arte.js'
import { efeitosDasHabilidades, temAlvoParaAHabilidade } from '../habilidades/index.js'
import { pensarAliados } from '../iaDosAliados.js'
import { desenharFloresta } from '../mapas.js'
import Navegador from '../navegador.js'

const { personagem, esquiva, ataques, raioDaFormacao, travamento, desmaio, testes } = combateDeTeste
const prazoParaLevantar = segundosParaLevantar * 1000
const msDaAjuda = segundosDaAjuda * 1000
const msDoRetorno = segundosRetornoNormal * 1000
const msDaFuga = segundosDaFuga * 1000
const msDeCombate = segundosDeCombateDepoisDoDano * 1000
const somar = (a, b) => ({ x: a.x + b.x, y: a.y + b.y })
const tiposDeInimigo = { mobVermelho: MobVermelho, atirador: Atirador }
// Os mobs da Floresta são o mob vermelho ou o atirador com outra ficha (balanceamento.js, mundo.mobs)
const classeDoComportamento = { corpoACorpo: MobVermelho, atirador: Atirador, pacifico: AnimalPacifico, xama: GoblinXama }
// Alcance da busca de obstáculos em volta de quem anda (px): o que passa disso não muda nada neste quadro
const alcanceDasParedes = 160

// A cena da partida (o nome "arena" ficou da Fase 1). Desenha e move a partida no mapa escolhido
// (regras/mapaDaPartida.js): a Floresta (Fase 3), com câmera seguindo o Líder, ou a arena de teste da Fase 1, que
// existe só no npm run dev.
// Recebe da tela de Partida a ponte (src/jogo/ponte.js), o grupo (regras/grupoDaPartida.js) e a partida (bioma e
// ponto de partida). Avisa pela ponte a situação (8 vezes por segundo), o andamento (em combate, retornando,
// fugindo: quando muda), as mensagens curtas do HUD e o fim da partida ("fimDaPartida", com os números do Resumo).
export default class CenaArena extends Phaser.Scene {
  constructor() {
    super('arena')
  }

  init({ ponte, grupo, partida = {} }) {
    this.ponte = ponte
    this.grupoInicial = grupo
    // descobertas: o mapa já descoberto deste bioma, do save ({ nevoa, areas }), para o minimapa e o XP das áreas
    this.partida = {
      bioma: partida.bioma ?? 'floresta',
      pontoPartida: partida.pontoPartida ?? 'inicio',
      descobertas: partida.descobertas ?? null,
      levar: partida.levar ?? null,
      missao: partida.missao ?? null, // a missão ativa (Fase 4): a partida avisa quando algo conta para ela
      // Parte 40 (protótipo): o passeio em rede (jogo/redeNaCena.js) e, nele, a Floresta sem os mobs
      rede: Boolean(partida.rede),
      semMobs: Boolean(partida.semMobs),
      // Parte 45: na tela do convidado, a partida é um espelho (os mobs, a vida e o fim vêm do anfitrião)
      espelho: Boolean(partida.espelho),
    }
  }

  // Relógio da partida, em ms: só anda quando a cena roda. Na pausa (e com a aba escondida) ele para, e com ele
  // os 30 s do desmaio, as recargas, a contagem do Q e da fuga e os tempos do Resumo. Todo mundo usa este, nunca
  // o relógio do Phaser (que continua correndo na pausa).
  get agora() {
    return this.relogio
  }

  // A arte que já chegou (src/assets/arte/, dados/arte.js): sem ela, tudo continua em quadrados
  // Ajustes de 14/10: o andamento vai para a tela de carregamento (Partida.jsx), pela ponte
  preload() {
    this.load.on('progress', (fracao) => this.ponte?.avisar('carregamento', { etapa: 'arte', fracao }))
    carregarArte(this)
    // Parte 21: as imagens dos mobs e NPCs criados pela equipe (do armazenamento do Supabase)
    this.load.setCORS('anonymous')
    for (const criado of [...criacoesNoJogo.mobs, ...criacoesNoJogo.npcs]) {
      if (criado.imagem && !this.textures.exists(`criado:${criado.id}`)) this.load.image(`criado:${criado.id}`, criado.imagem)
    }
  }

  create() {
    this.ponte?.avisar('carregamento', { etapa: 'arte', fracao: 1 })
    this.relogio = 0
    criarTexturas(this)
    prepararArte(this)
    // O mapa: a Floresta ou a arena de teste (só no npm run dev)
    this.mapa = mapaDoBioma(this.partida.bioma)
    const { area } = this.mapa
    this.area = area
    this.limites = {
      esquerda: area.x - area.largura / 2,
      direita: area.x + area.largura / 2,
      topo: area.y - area.altura / 2,
      base: area.y + area.altura / 2,
    }
    // Área sem borda (para o Líder não escorregar sozinho ao longo da borda quando o jogador anda contra ela)
    this.semBorda = { x: area.x, y: area.y, largura: 1e7, altura: 1e7 }
    // Onde o grupo nasce: no ponto de partida escolhido (RF32); na arena, no início dela
    this.inicioDoGrupo = this.mapa.comCamera ? inicioDoPontoDePartida(this.mapa.regioes, this.partida.pontoPartida) : { ...this.mapa.inicio }
    // A borda é a beira da área andável: na arena, ninguém anda embaixo do HUD nem da barra de teste; na Floresta,
    // ninguém sai do mapa (e a mata fechada em volta das regiões é parede)
    this.physics.world.setBounds(this.limites.esquerda, this.limites.topo, area.largura, area.altura)
    if (this.mapa.comCamera) desenharFloresta(this, this.mapa)
    else this.desenharChao()

    // Grupos de física: quem bate em quem
    this.obstaculos = this.physics.add.staticGroup()
    this.corposDoGrupo = this.physics.add.group({ collideWorldBounds: true })
    this.corposDosInimigos = this.physics.add.group({ collideWorldBounds: true })
    this.criarObstaculos()
    this.boneco = null
    if (this.mapa.boneco) {
      this.boneco = new BonecoDeTreino(this, this.mapa.boneco.x, this.mapa.boneco.y)
      this.obstaculos.add(this.boneco.corpo)
    }
    // O que ninguém atravessa, para quem anda achar o caminho (aliados e inimigos), e a busca rápida por perto.
    // Os tiros e a linha de tiro olham só as pedras e árvores: o boneco de treino é alvo, não parede.
    this.retangulosDosObstaculos = [...this.mapa.obstaculos, ...(this.boneco ? [this.boneco.retangulo()] : [])]
    this.indiceDasParedes = criarIndice(this.retangulosDosObstaculos)
    this.indiceDasPedras = this.boneco ? criarIndice(this.mapa.obstaculos) : this.indiceDasParedes
    this.navegador = new Navegador(area, this.retangulosDosObstaculos, this.indiceDasParedes)

    this.grupo = [] // Líder e aliados (Personagem) que estão no mapa; o Líder é this.lider
    this.inimigos = []
    this.projeteis = [] // flechas, bolas, auras, tiros e habilidades: tudo que tem atualizar() e destruir()
    this.perdidos = [] // quem a Pedra de Retorno levou: { classe, x, y } (onde caiu, para a taxa na TASK-048)
    this.houveDesmaio = false // para a Grande Vitória (RF47)
    this.terminou = false
    this.invencivel = false
    this.aliadosAjudam = true // barra de teste: desligado, os aliados não levantam ninguém
    this.iaForcada = null // barra de teste: força um nível da IA para todos os aliados (null = pelo nível de cada um)
    this.focoAte = 0 // momento de foco da IA avançada (regras/nivelDaIA.js)
    // Contagem para o roteiro de testes: tiros de cada classe e quantos acabaram numa pedra
    this.contagemDeTiros = { disparados: {}, naPedra: {} }
    // Barra de teste "Testar foco": decisões e erros dos aliados durante o foco, e até quando a vida do Líder fica presa
    this.contagemDoFoco = { decisoes: 0, erros: 0 }
    this.vidaPresaAte = 0

    // Andamento (5c): em combate, retorno com Q, fuga com F e o que a partida ganhou até agora
    this.ultimoDano = null // quando alguém do grupo causou ou recebeu dano pela última vez
    this.emCombate = false
    this.atravessaveis = new Set() // aliados que o Líder atravessa agora (ajustes da partida, 14/10; regras/passagemDoLider.js)
    this.retorno = null // { msRestantes, interrompido } (regras/andamentoDaPartida.js)
    this.fuga = null // { msRestantes }
    this.msAtivos = 0 // tempo ativo: com dano nos últimos 5 s
    this.ganhos = { ouro: 0, monstros: 0, recursos: 0, bonusDeBoss: 0, xpPorClasse: {}, coletados: {} }
    // Para a missão ativa (Fase 4, TASK-078): abates por tipo de mob e áreas visitadas nesta partida (os coletados já
    // estão em ganhos.coletados). Só entram no save no fim (RF12).
    this.eventosDaMissao = { abates: {}, areasVisitadas: [] }
    // Mochila da partida (RF33, TASK-064): a capacidade sai da Força de quem vai, calculada agora e fixa até o fim. Começa
    // com o que foi levado da Mochila do Reino na Preparação (Fase 4, TASK-073).
    this.mochila = { itens: itensLevados(this.partida?.levar), capacidade: capacidadeDaMochila(this.grupoInicial.map((membro) => membro.forca ?? 0)) }
    this.itensNoChao = []
    this.niveisAvisados = {} // classe → último nível avisado no HUD ("subiu de nível")
    this.andamentoAvisado = ''
    this.anguloDaMira = 0
    this.ultimaEsquiva = null
    this.fimDaEsquiva = 0
    this.ultimoRastro = 0

    this.grupoInicial.forEach((membro, indice) => this.adicionarAoGrupo(membro, indice, this.grupoInicial.length))
    for (const inimigo of this.mapa.inimigosIniciais ?? []) this.criarInimigo(inimigo.tipo, inimigo)
    if (this.mapa.populacao && !this.partida.semMobs) this.povoarMundo()
    this.boss = null
    // O chefe da Floresta grande é o Ogro (Parte 6d), no lugarDoChefe. O Guardião da Floresta saiu do mapa (fica no
    // código, fora do beta: criarGuardiao, usado pelo roteiro da arte)
    if (this.mapa.lugarDoChefe && !this.partida.semMobs) this.criarOgro(this.mapa.lugarDoChefe)
    if (this.mapa.recursos && !this.partida.espelho) this.espalharRecursos()
    this.prepararEscudos()
    this.prepararCamera()
    this.prepararNoite()
    this.colocarNpcsCriados()
    this.regiaoDoLider = this.regiaoEm(this.lider)
    this.prepararExploracao()
    this.organizarDesenho()
    // Parte 40: o passeio em rede (os heróis dos outros jogadores chegam pela rede)
    this.rede = this.partida.rede ? ligarRedeNaCena(this) : null

    // Todos batem em todos (Líder, aliados e inimigos): ninguém atravessa ninguém
    const podemColidir = (a, b) => this.podemColidir(a.entidade, b.entidade)
    this.physics.add.collider(this.corposDoGrupo, this.corposDoGrupo, null, podemColidir)
    this.physics.add.collider(this.corposDoGrupo, this.corposDosInimigos, null, podemColidir)
    this.physics.add.collider(this.corposDosInimigos, this.corposDosInimigos, null, podemColidir)
    // As pedras e o boneco vêm por último: se uma batida entre dois corpos empurrou alguém para dentro de
    // uma pedra, a pedra o põe para fora no mesmo quadro
    this.physics.add.collider(this.corposDoGrupo, this.obstaculos)
    this.physics.add.collider(this.corposDosInimigos, this.obstaculos)

    // Teclado (só existe enquanto a Partida está aberta) e mouse. Espaço não rola a página.
    this.teclas = this.input.keyboard.addKeys({
      cima: 'W',
      baixo: 'S',
      esquerda: 'A',
      direita: 'D',
      esquiva: 'SPACE',
      habilidade1: 'ONE',
      habilidade2: 'TWO',
      habilidade3: 'THREE',
      interagir: 'E',
      // Parte 16: as setas também andam
      setaCima: 'UP',
      setaBaixo: 'DOWN',
      setaEsquerda: 'LEFT',
      setaDireita: 'RIGHT',
    })
    // Clique: o ataque da classe. O Arqueiro (ajustes de 14/10) puxa o arco enquanto segura e atira ao soltar
    this.input.on('pointerdown', (ponteiro) => {
      if (!ponteiro.leftButtonDown() || this.lider.caido || this.mochilaAberta) return
      // No toque (Parte 14), o dedo no mapa não ataca: o ataque é o botão dos controles de toque
      if (this.modoToque && ponteiro.wasTouch) return
      if (this.ferramentasDeDev && this.teleporteLigado && this.teclaDeTeletransporte?.isDown) return // T + clique: teletransporte (só no dev ou no modo dev da equipe)
      if (usaArco(this.lider)) {
        if (podePuxar(this.lider, this.agora)) {
          comecarAPuxar(this.lider, this.agora)
          tocarEfeito('arcoPuxar')
        }
      } else this.usarAtaque(this.lider, this.anguloDaMira)
    })
    const soltarDoLider = () => {
      if (this.lider.puxando && this.lider.puxando.msParaSoltar === null) this.soltarFlecha(this.lider, this.anguloDaMira)
    }
    this.input.on('pointerup', soltarDoLider)
    this.input.on('pointerupoutside', soltarDoLider)
    // Controles de toque (Parte 14; telas/partida/ControlesDeToque.jsx): o joystick, o botão de ataque segurado (e o
    // arraste que mira) e os pedidos de um toque (esquiva, E, habilidades, ataque), feitos no próximo quadro
    this.toque = { mover: { x: 0, y: 0 }, atacando: false, arraste: null, pedidos: [] }
    this.desenhoDoArco = new DesenhoDoArco(this)
    // Super velocidade e teletransporte (RF61): só no npm run dev. Dentro do if, o import() some do jogo publicado
    this.superVelocidade = 1
    // Parte 69: o teletransporte começa SEMPRE desligado (o botão "Teleporte" da barra de teste liga; o HUD avisa)
    this.teleporteLigado = false
    if (this.ferramentasDeDev) {
      import('../opcoesDeDev.js').then(({ ligarOpcoesDeDev }) => {
        if (this.sys?.isActive?.() !== false) ligarOpcoesDeDev(this)
      })
    }

    const pararDeOuvir = [
      this.ponte.ouvir('comando', (comando) => this.executarComando(comando)),
      this.ponte.ouvir('pausa', (pausado) => this.definirPausa(pausado)),
      // Parte 59: trocar a distância da câmera nas Configurações (abrem sem pausar) muda o zoom na hora, devagar
      this.ponte.ouvir('camera', () => this.ajustarCamera()),
    ]
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => pararDeOuvir.forEach((parar) => parar()))
    this.events.once(Phaser.Scenes.Events.DESTROY, () => pararDeOuvir.forEach((parar) => parar()))

    // O React fica sabendo da situação 8 vezes por segundo, não a cada quadro
    this.time.addEvent({ delay: 125, loop: true, callback: () => this.avisarSituacao() })
    this.avisarSituacao()
    if (this.ponte.pausado) this.time.delayedCall(0, () => this.definirPausa(true))
  }

  // ---------- Montagem da arena ----------

  // Arena de teste (só no npm run dev): o campo verde da Fase 1, entre a faixa do HUD e a da barra de teste
  desenharChao() {
    const { largura, altura } = tamanhoDaArena
    const area = this.area
    for (const mancha of this.mapa.manchas) {
      this.add.ellipse(mancha.x, mancha.y, mancha.largura, mancha.altura, coresDaArena.mancha).setDepth(camadas.manchas)
    }
    // Faixas do HUD e da barra de teste: fora da área jogável
    this.add.rectangle(largura / 2, faixas.hud / 2, largura, faixas.hud, coresDaArena.faixa).setDepth(camadas.borda)
    this.add
      .rectangle(largura / 2, altura - faixas.barraDeTeste / 2, largura, faixas.barraDeTeste, coresDaArena.faixa)
      .setDepth(camadas.borda)
    this.add
      .rectangle(area.x, area.y, area.largura - 8, area.altura - 8)
      .setStrokeStyle(8, coresDaArena.borda)
      .setDepth(camadas.borda)
  }

  // A hitbox de cada obstáculo é uma zona invisível; o desenho é separado (na arena, aqui; na Floresta, em
  // jogo/mapas.js, junto com o chão)
  criarObstaculos() {
    for (const pedra of this.mapa.obstaculos) {
      const imagemDaPedra = this.mapa.comCamera ? null : escolherPedra(this.arte.disponiveis, pedra.largura)
      if (imagemDaPedra) {
        this.add.image(pedra.x, pedra.y, texturaDaArte(imagemDaPedra)).setDisplaySize(pedra.largura * arteDaFloresta.folgaDaPedra, pedra.altura * arteDaFloresta.folgaDaPedra).setDepth(pedra.y)
      } else if (!this.mapa.comCamera) {
        this.add.rectangle(pedra.x + 6, pedra.y + 8, pedra.largura, pedra.altura, coresDaArena.sombra, 0.22).setDepth(camadas.sombras)
        this.add
          .rectangle(pedra.x, pedra.y, pedra.largura, pedra.altura, coresDaArena.pedra)
          .setStrokeStyle(2, coresDaArena.contorno)
          .setDepth(pedra.y)
        this.add.rectangle(pedra.x, pedra.y - pedra.altura / 2 + 7, pedra.largura - 12, 6, 0xffffff, 0.25).setDepth(pedra.y + 1)
      }
      this.obstaculos.add(this.add.zone(pedra.x, pedra.y, pedra.largura, pedra.altura).removeFromDisplayList())
    }
  }

  // Na Floresta, a câmera segue o Líder e para nos limites do mapa. Ela mostra o mundo desde o alto da tela (o HUD é
  // translúcido, por cima, ajustes de 14/10) até a faixa de baixo (a barra de teste, só no npm run dev). Na arena, a
  // câmera fica parada (a arena cabe na tela).
  prepararCamera() {
    if (!this.mapa.comCamera) return
    const { largura, altura } = tamanhoDaArena
    const camera = this.cameras.main
    camera.setViewport(0, 0, largura, altura - faixaDeBaixo)
    camera.setBounds(0, 0, this.mapa.tamanho.largura, this.mapa.tamanho.altura)
    // (no leque, Parte 19: o mar em volta; no mapa antigo, a mata)
    camera.setBackgroundColor(this.mapa.borda ? this.mapa.cores.mar : this.mapa.cores.mata)
    // Parte 24: a câmera mais perto, com os pixels inteiros; Parte 29: o zoom mostra sempre a mesma largura do mundo
    // (regras/visao.js), que é também o limite de todo alcance
    camera.setZoom(zoomDaVisao(undefined, larguraDaCamera(this.ponte?.camera, this.noDominioDoChefe())))
    camera.setRoundPixels(true)
    camera.startFollow(this.lider.corpo, true, mundo.camera.suavidade, mundo.camera.suavidade)
    camera.centerOn(this.lider.x, this.lider.y)
    this.desenharCirculoDoAlcance()
  }

  // Parte 59: o Líder está no domínio do chefe? (a câmera do chefe afasta)
  noDominioDoChefe() {
    return Boolean(this.lider && this.regiaoEm?.(this.lider)?.dominioDeBoss)
  }

  // Parte 59: o zoom pela opção da câmera e pelo domínio do chefe, devagar; e o círculo do alcance (Longe e Muito longe)
  ajustarCamera() {
    if (!this.mapa?.comCamera) return
    const camera = this.cameras.main
    const alvo = zoomDaVisao(undefined, larguraDaCamera(this.ponte?.camera, this.noDominioDoChefe()))
    this.tweens.killTweensOf(camera)
    this.tweens.add({ targets: camera, zoom: alvo, duration: visao.cameraDoChefe.ms, ease: 'Sine.InOut' })
    this.desenharCirculoDoAlcance()
  }

  desenharCirculoDoAlcance() {
    const mostrar = mostraCirculoDoAlcance(this.ponte?.camera)
    if (!mostrar) {
      this.circuloDoAlcance?.setVisible(false)
      return
    }
    if (!this.circuloDoAlcance) {
      const { cor, alfa, espessura } = visao.circuloDoAlcance
      this.circuloDoAlcance = this.add.circle(0, 0, ALCANCE_VISAO).setStrokeStyle(espessura, cor, alfa).setFillStyle(cor, alfa * 0.12).setDepth(camadas.sombras - 2)
    }
    this.circuloDoAlcance.setVisible(true)
  }

  // Dia e noite pelo tema (Parte 20): de noite, um véu azul-escuro por cima do mundo (preso à câmera, embaixo do HUD
  // do React) e a luz quente em volta do Líder (a lanterna). Trocar o tema troca devagar (msParaTrocar), sem pausar.
  prepararNoite() {
    const { largura, altura } = tamanhoDaArena
    this.forcaDaNoite = this.ponte?.noite ? 1 : 0
    this.veuDaNoite = this.add.rectangle(largura / 2, altura / 2, largura * 2, altura * 2, noiteNaPartida.cor).setScrollFactor(0).setDepth(camadas.textos - 20)
    if (!this.textures.exists('luz-da-lanterna')) {
      const lado = 256
      const tela = this.textures.createCanvas('luz-da-lanterna', lado, lado)
      const pincel = tela.getContext()
      const luz = pincel.createRadialGradient(lado / 2, lado / 2, 4, lado / 2, lado / 2, lado / 2)
      luz.addColorStop(0, 'rgba(255, 196, 120, 0.9)')
      luz.addColorStop(1, 'rgba(255, 160, 80, 0)')
      pincel.fillStyle = luz
      pincel.fillRect(0, 0, lado, lado)
      tela.refresh()
    }
    this.lanterna = this.add.image(0, 0, 'luz-da-lanterna').setBlendMode(Phaser.BlendModes.ADD).setDepth(camadas.textos - 19)
    this.lanterna.setDisplaySize(noiteNaPartida.lanterna.raio * 2, noiteNaPartida.lanterna.raio * 2)
    this.atualizarNoite(0)
  }

  atualizarNoite(ms) {
    if (!this.veuDaNoite) return
    const alvo = this.ponte?.noite ? 1 : 0
    const passo = ms / noiteNaPartida.msParaTrocar
    this.forcaDaNoite = this.forcaDaNoite < alvo ? Math.min(alvo, this.forcaDaNoite + passo) : Math.max(alvo, this.forcaDaNoite - passo)
    const forca = this.forcaDaNoite
    this.veuDaNoite.setVisible(forca > 0).setAlpha(noiteNaPartida.alfa * forca)
    this.lanterna.setVisible(forca > 0 && Boolean(this.lider)).setAlpha(noiteNaPartida.lanterna.alfa * forca)
    if (this.lider) this.lanterna.setPosition(this.lider.x, this.lider.y)
  }

  // Obstáculos perto de um ponto (busca rápida: o mapa grande tem centenas)
  paredesPerto(ponto, raio = alcanceDasParedes) {
    return retangulosPerto(this.indiceDasParedes, ponto, raio)
  }

  // Obstáculos que podem cortar o caminho reto de a até b
  paredesEntre(a, b, folga = 0) {
    return retangulosEntre(this.indiceDasParedes, a, b, folga + 2)
  }

  // Pedras e árvores (sem o boneco de treino) perto de um ponto e entre dois pontos: para os tiros e a linha de tiro
  pedrasPerto(ponto, raio) {
    return retangulosPerto(this.indiceDasPedras, ponto, raio)
  }

  pedrasEntre(a, b, folga = 0) {
    return retangulosEntre(this.indiceDasPedras, a, b, folga + 2)
  }

  adicionarAoGrupo(membro, indice, total) {
    const vaga = membro.lider ? { x: 0, y: 0 } : vagaNaFormacao(indice - 1, Math.max(1, total - 1), raioDaFormacao)
    const lugar = this.lugarLivre(personagem.tamanho, { x: this.inicioDoGrupo.x + vaga.x, y: this.inicioDoGrupo.y + vaga.y })
    const novo = new Personagem(this, membro, lugar.x, lugar.y)
    // Parte 40: no passeio em rede, o número do herói na sala e se ele vem pela rede (não pensa nem esbarra aqui)
    novo.idNaRede = membro.idNaRede ?? null
    novo.pelaRede = Boolean(membro.pelaRede)
    // Parte 47: de quem é o herói na partida online e se um jogador controla (os outros heróis do anfitrião têm a IA)
    novo.dono = membro.dono ?? null
    novo.controlado = membro.controlado ?? null
    this.corposDoGrupo.add(novo.corpo)
    this.grupo.push(novo)
    if (membro.lider) this.lider = novo
    return novo
  }

  // Inimigo da arena (mob vermelho ou atirador). Nasce com folga em volta: ninguém nasce encostado em ninguém.
  criarInimigo(tipo, ponto) {
    const lugar = this.lugarLivre(combateDeTeste[tipo].tamanho, ponto, null, mundo.nascimento.folga)
    return this.adicionarInimigo(new tiposDeInimigo[tipo](this, lugar.x, lugar.y))
  }

  adicionarInimigo(inimigo) {
    // Parte 45: cada mob do anfitrião tem um número na rede (o convidado o reconhece no estado)
    if (!this.partida.espelho) inimigo.idNaRede = this.proximoIdDeMob = (this.proximoIdDeMob ?? 0) + 1
    this.corposDosInimigos.add(inimigo.corpo)
    this.inimigos.push(inimigo)
    return inimigo
  }

  // Mob da Floresta: a ficha do tipo com a força da região (regras/mobs.js)
  criarMobDoMundo(tipo, idDaRegiao, ponto) {
    const regiao = this.mapa.regioes.find((uma) => uma.id === idDaRegiao)
    const ficha = fichaDoMob(tipo, regiao?.dificuldade)
    const lugar = this.lugarLivre(ficha.tamanho, ponto, null, mundo.nascimento.folga)
    const inimigo = this.adicionarInimigo(new classeDoComportamento[ficha.comportamento](this, lugar.x, lugar.y, { ...ficha, tipo }, ficha.cor))
    inimigo.tipo = tipo
    inimigo.regiao = idDaRegiao
    if (ficha.criado) this.usarDesenhoDaCriacao(inimigo, ficha)
    return inimigo
  }

  // O mob criado pela equipe (Parte 21): a imagem do Ateliê, mexida pelo corpo escolhido, no lugar do quadrado
  usarDesenhoDaCriacao(entidade, ficha) {
    const textura = `criado:${entidade.tipo}`
    if (!this.textures.exists(textura)) return
    entidade.desenhoEmCodigo?.destruir()
    entidade.desenhoEmCodigo = this.desenhoDoCorpo(entidade, textura, ficha)
    entidade.visual.add(entidade.desenhoEmCodigo.grafico)
    entidade.quadrado.setVisible(false)
  }

  // Parte 36: o humanoide desenhado em 32 × 32 (na base humanoide do Pablo) mexe como os heróis, recortado em partes;
  // os outros corpos (e o humanoide de outro tamanho) continuam a imagem inteira mexida pelo corpo
  desenhoDoCorpo(entidade, textura, ficha) {
    const quadro = this.textures.get(textura).get()
    if (ficha.corpo === 'humanoide' && cabeNoCorpoDosHerois(quadro)) return new DesenhoPorPartes(this, entidade, { textura })
    return new DesenhoDaCriacao(this, entidade, { textura, corpo: ficha.corpo, tamanho: ficha.tamanho })
  }

  // Os NPCs criados pela equipe (Parte 21): parados em volta do início do bioma, com o nome e a fala, que aparece quando
  // o Líder chega perto. Não bloqueiam ninguém.
  colocarNpcsCriados() {
    this.npcsCriados = []
    criacoesNoJogo.npcs.forEach((npc, i) => {
      const textura = `criado:${npc.id}`
      if (!this.textures.exists(textura) || !this.mapa.comCamera) return
      const angulo = Math.PI * 0.75 + i * 0.6
      const ponto = this.lugarLivre(34, { x: this.inicioDoGrupo.x + Math.cos(angulo) * 320, y: this.inicioDoGrupo.y + Math.sin(angulo) * 320 })
      const imagem = this.add.image(ponto.x, ponto.y, textura).setOrigin(0.5, 0.85).setScale(arteDaFloresta.escalaDaArte).setDepth(ponto.y)
      const texto = this.add
        .text(ponto.x, ponto.y - 46, `${npc.nome}: ${npc.fala}`, { fontFamily: 'sans-serif', fontSize: '15px', color: '#ffffff', backgroundColor: '#1c2230', padding: { x: 8, y: 5 }, wordWrap: { width: 260 }, align: 'center' })
        .setOrigin(0.5, 1)
        .setDepth(camadas.textos - 4)
        .setScale(escalaDoTexto(this))
        .setVisible(false)
      this.npcsCriados.push({ npc, imagem, texto, x: ponto.x, y: ponto.y })
    })
  }

  // A semente do sorteio de onde os mobs e os recursos nascem: nova a cada partida (RF31). Só no npm run dev, os
  // roteiros do navegador podem fixar uma (window.__sementeDeTeste), para o mesmo mapa sair igual em toda rodada
  // (Parte 0b, 21/11: as conferências que dependiam do sorteio falhavam de vez em quando)
  sementeDoSorteio(qual) {
    const fixa = import.meta.env.DEV ? globalThis.__sementeDeTeste : undefined
    return Number.isInteger(fixa) ? fixa + qual : Math.floor(Math.random() * 2 ** 31)
  }

  // A cada partida o bioma reinicia (RF31): os mobs nascem em lugares novos, nunca perto do início de uma região
  // (o grupo nunca nasce com mob perto, RF32)
  povoarMundo() {
    const { nascimento } = mundo
    const proibidos = [
      ...this.mapa.regioes.map((regiao) => ({ ...regiao.inicio, raio: nascimento.longeDosInicios })),
      // os mobs soltos não nascem nos acampamentos goblin nem encostados neles (Parte 6b)
      ...(this.mapa.acampamentos ?? []).map((acampamento) => ({ ...acampamento.centro, raio: raioExterno(acampamento) + mundo.acampamento.longeDosOutros })),
    ]
    const sorteio = criarSorteio(this.sementeDoSorteio(1))
    const mobs = espalharMobs(this.mapa.regioes, this.mapa.populacao, { proibidos, distanciaEntreMobs: nascimento.distanciaEntreMobs, margem: nascimento.margem }, sorteio)
    for (const mob of mobs) {
      const criado = this.criarMobDoMundo(mob.tipo, mob.regiao, mob)
      if (criado.config.matilha) this.criarMatilha(criado, sorteio)
    }
    this.criarAcampamentos()
  }

  // Os acampamentos goblin (Parte 6b): os goblins nascem dentro, em volta da fogueira; o acampamento todo é um bando
  // (acorda junto) e o território deles (Inimigo.naMinhaArea)
  criarAcampamentos() {
    for (const acampamento of this.mapa.acampamentos ?? []) {
      if (acampamento.levas) {
        this.criarForte(acampamento)
        continue
      }
      const bando = []
      for (const lugar of lugaresNoAcampamento(acampamento, acampamento.populacao, mundo.acampamento)) {
        const goblin = this.criarMobDoMundo(lugar.tipo, acampamento.regiao, lugar)
        goblin.acampamento = acampamento
        goblin.casa = { ...acampamento.centro }
        bando.push(goblin)
      }
      // O forte (Parte 6c): um arqueiro parado em cima de cada torre, que vê e atira mais longe
      if (acampamento.arqueirosNasTorres) {
        for (const torre of acampamento.torres ?? []) {
          const arqueiro = this.criarMobDoMundo('goblinArqueiro', acampamento.regiao, torre)
          arqueiro.acampamento = acampamento
          arqueiro.naTorre = true
          arqueiro.podeSerEmpurrado = false // fixo: não anda nem é empurrado
          arqueiro.colocarEm(torre.x, torre.y)
          const vezes = mundo.forte.alcanceNaTorre
          arqueiro.config = fichaNaVisao({ ...arqueiro.config, raioDeDeteccao: arqueiro.config.raioDeDeteccao * vezes, raioDeDesistencia: arqueiro.config.raioDeDesistencia * vezes, alcanceDoTiro: arqueiro.config.alcanceDoTiro * vezes, distanciaMinima: 0 })
          bando.push(arqueiro)
        }
      }
      for (const goblin of bando) goblin.bando = bando
    }
  }

  // O forte por partes (Parte 11): cada parte (Portão, Pátio, Torre) é um bando e um território; o arqueiro de cada
  // torre fica com a parte do lado dele
  criarForte(forte) {
    const bandos = Object.fromEntries(forte.levas.map((leva) => [leva.id, []]))
    const morador = (goblin, leva) => {
      goblin.acampamento = forte
      goblin.leva = leva
      goblin.casa = { x: goblin.x, y: goblin.y }
      bandos[leva.id].push(goblin)
    }
    for (const leva of forte.levas) {
      for (const lugar of lugaresNaLeva(forte, leva, { longeDosMuros: mundo.forte.longeDosMuros, longeDaFogueira: mundo.acampamento.longeDaFogueira })) {
        morador(this.criarMobDoMundo(lugar.tipo, forte.regiao, lugar), leva)
      }
    }
    if (forte.arqueirosNasTorres) {
      for (const torre of forte.torres ?? []) {
        const arqueiro = this.criarMobDoMundo('goblinArqueiro', forte.regiao, torre)
        arqueiro.naTorre = true
        arqueiro.podeSerEmpurrado = false // fixo: não anda nem é empurrado
        arqueiro.colocarEm(torre.x, torre.y)
        const vezes = mundo.forte.alcanceNaTorre
        arqueiro.config = fichaNaVisao({ ...arqueiro.config, alcanceDoTiro: arqueiro.config.alcanceDoTiro * vezes, distanciaMinima: 0 })
        morador(arqueiro, levaEm(forte, torre) ?? forte.levas[0])
      }
    }
    for (const bando of Object.values(bandos)) for (const goblin of bando) goblin.bando = bando
  }

  // A matilha do Lobo Alfa (Parte 6a): lobos em volta dele, na mesma zona, todos no mesmo bando (acordam juntos)
  criarMatilha(alfa, sorteio) {
    const { lobos, distancia, tipo = 'lobo' } = alfa.config.matilha
    const bando = [alfa]
    for (const ponto of pontosEmVolta(alfa, lobos, distancia, sorteio)) {
      // na mesma zona e longe dos inícios (o grupo nunca nasce com mob perto)
      if (this.regiaoEm(ponto)?.id !== alfa.regiao) continue
      if (this.mapa.regioes.some((r) => Math.hypot(r.inicio.x - ponto.x, r.inicio.y - ponto.y) < mundo.nascimento.longeDosInicios)) continue
      // (Parte 21: no bando de um mob criado, os outros são iguais a ele)
      bando.push(this.criarMobDoMundo(tipo, alfa.regiao, ponto))
    }
    for (const membro of bando) membro.bando = bando
    return bando
  }

  // Recursos no chão de cada região (o bioma reinicia a cada partida, RF31), num lugar livre e longe uns dos outros
  espalharRecursos() {
    const sorteio = criarSorteio(this.sementeDoSorteio(2))
    const pontos = espalharMobs(this.mapa.regioes, this.mapa.recursos, { distanciaEntreMobs: 160, margem: 90 }, sorteio)
    for (const ponto of pontos) {
      const item = itemDoCatalogo(ponto.tipo)
      if (!item) continue
      const lugar = this.lugarLivre(24, ponto, null, 4, false)
      this.itensNoChao.push(new ItemNoChao(this, lugar.x, lugar.y, item, 1, itemNatural()))
    }
  }

  // Um item cai no chão como dropado (drop de mob ou descartado; regras/itensNoChao.js), um pouco espalhado, e some 30 s
  // depois. estado: itemDropado (padrão) ou itemDescartado.
  soltarItem(item, quantidade, ponto, estado = itemDropado(this.agora)) {
    const angulo = Math.random() * Math.PI * 2
    const lugar = this.lugarLivre(20, { x: ponto.x + Math.cos(angulo) * 26, y: ponto.y + Math.sin(angulo) * 26 }, null, 2, false)
    const noChao = new ItemNoChao(this, lugar.x, lugar.y, item, quantidade, estado)
    this.itensNoChao.push(noChao)
    return noChao
  }

  // O item no chão mais perto do Líder, a até o alcance da coleta (ou null)
  itemPerto() {
    let melhor = null
    let menor = mundo.coleta.alcance
    for (const item of this.itensNoChao) {
      const distancia = Math.hypot(item.x - this.lider.x, item.y - this.lider.y)
      if (distancia <= menor) {
        melhor = item
        menor = distancia
      }
    }
    return melhor
  }

  // Tecla E (RF35, TASK-064): pega o item mais perto, se couber na mochila (regras/mochila.js). O que não couber fica no
  // chão como estava (ajustes de 14/10): o natural continua natural; o dropado, com o tempo que tinha.
  coletar(agora) {
    const noChao = this.itemPerto()
    if (!noChao || this.lider.caido) return
    // Parte 47: na tela do convidado, o item que veio do anfitrião é pedido a ele (ele confere quem pegou primeiro)
    if (noChao.pelaRede) {
      this.rede?.pedirParaPegar(noChao, agora)
      return
    }
    const { item } = noChao
    const { itens, noChao: sobra } = guardarNaMochila(this.mochila.itens, { id: item.id, peso: item.peso, quantidade: noChao.quantidade }, this.mochila.capacidade)
    const pegou = noChao.quantidade - (sobra?.quantidade ?? 0)
    this.mochila.itens = itens
    if (pegou > 0) this.contarOPego(item, pegou, contaAoPegar(noChao))
    if (!sobra) {
      this.itensNoChao = this.itensNoChao.filter((outro) => outro !== noChao)
      noChao.destruir(true)
      return
    }
    noChao.quantidade = sobra.quantidade
    const falta = noChao.dropado ? ` (some em ${Math.ceil(tempoRestante(noChao, agora) / 1000)} s)` : ''
    this.mensagem(`Mochila cheia: ${sobra.quantidade} ${item.nome} ficou no chão${falta}`, 'alerta')
  }

  // O que entrou na mochila: conta para os recursos e para a missão (o que foi descartado e pego de novo não conta outra
  // vez, ajustes de 14/10), com o número subindo e o som. Parte 47: o item que o anfitrião deu ao convidado passa aqui.
  contarOPego(item, pegou, conta) {
    if (conta) {
      if (item.tipo === 'recurso') this.ganhos.recursos += pegou
      this.contarParaAMissao(() => {
        this.ganhos.coletados[item.id] = (this.ganhos.coletados[item.id] ?? 0) + pegou
      })
    }
    numeroFlutuante(this, this.lider.x, this.lider.y - 44, `+${pegou} ${item.nome}`, '#e8ffd0', 18)
    tocarEfeito('pegarItem')
  }

  // Parte 47: o item que o anfitrião deu ao convidado entra na mochila da partida dele (o que não couber se perde: o
  // convidado só pede o que cabe)
  receberItem(item, quantidade, conta) {
    const { itens, noChao: sobra } = guardarNaMochila(this.mochila.itens, { id: item.id, peso: item.peso, quantidade }, this.mochila.capacidade)
    this.mochila.itens = itens
    const pegou = quantidade - (sobra?.quantidade ?? 0)
    if (pegou > 0) this.contarOPego(item, pegou, conta)
    return pegou
  }

  // Quanto deste item cabe na mochila da partida agora (Parte 47: o convidado diz ao anfitrião ao pedir para pegar)
  quantoCabe(item, quantidade) {
    const { noChao: sobra } = guardarNaMochila(this.mochila.itens, { id: item.id, peso: item.peso, quantidade }, this.mochila.capacidade)
    return quantidade - (sobra?.quantidade ?? 0)
  }

  // Itens no chão: sobem e descem e somem quando o tempo acaba
  atualizarItensNoChao(agora) {
    if (this.itensNoChao.length === 0) return
    this.itensNoChao = this.itensNoChao.filter((item) => {
      const fica = item.atualizar(agora)
      if (!fica) item.destruir(true)
      return fica
    })
  }

  // Em que região um ponto está (null na arena)
  // (na Floresta grande, quem pisa numa casa andável da beira, fora do polígono, continua na região dessa casa)
  regiaoEm(ponto) {
    if (!this.mapa.regioes.length) return null
    return regiaoEm(this.mapa.regioes, ponto) ?? (this.mapa.terreno ? zonaNoTerreno(this.mapa.terreno, this.mapa.regioes, ponto) : null)
  }

  noDominioDeBoss(ponto) {
    return Boolean(this.regiaoEm(ponto)?.dominioDeBoss)
  }

  // Todo Tanque (Líder ou aliado) tem o escudo; quem deixou de ser Tanque perde o dele
  prepararEscudos() {
    for (const membro of this.grupo) {
      if (membro.classe === 'tanque' && !membro.escudo) membro.escudo = new Escudo(this, membro)
      if (membro.classe !== 'tanque' && membro.escudo) {
        membro.escudo.destruir()
        membro.escudo = null
      }
    }
  }

  get aliados() {
    return this.grupo.filter((membro) => !membro.lider && !membro.pelaRede)
  }

  // Nível da IA de um aliado: o do nível dele (básica, média ou avançada), ou o forçado na barra de teste.
  // "nivel" é o nível usado na chance de erro (forçado: um nível do meio da faixa).
  perfilDaIA(aliado) {
    if (this.iaForcada) return { id: this.iaForcada, nivel: nivelParaTestar(this.iaForcada) }
    return { id: nivelDaIA(aliado.nivel), nivel: aliado.nivel }
  }

  // Quem os inimigos podem atacar: os do grupo que estão de pé
  get membrosDePe() {
    return this.grupo.filter((membro) => !membro.caido)
  }

  // Ponto livre mais próximo para um corpo deste tamanho: dentro da borda, fora das pedras e sem ninguém em cima.
  // Vale para começar a partida, Encher grupo e criar inimigos (ninguém nasce em pedra nem em cima de outro).
  // comCorpos = false: só pedras e borda (a vaga de um aliado em volta do Líder).
  lugarLivre(tamanho, ponto, ignorar = null, folga = 4, comCorpos = true) {
    const ocupados = comCorpos
      ? [...this.grupo, ...this.inimigos, this.boneco]
          .filter((entidade) => entidade && entidade !== ignorar && !entidade.morto)
          .map((entidade) => ({ x: entidade.x, y: entidade.y, raio: entidade.raio }))
      : []
    // A busca vai até 800 px do ponto: só os obstáculos até lá contam
    const regras = { area: this.area, paredes: this.paredesPerto(ponto, 900 + tamanho), ocupados, raio: tamanho / 2, folga }
    return pontoLivreMaisProximo(ponto, regras) ?? { x: ponto.x, y: ponto.y }
  }

  // ---------- A cada quadro ----------

  update(tempo, delta) {
    if (this.terminou) return
    // O relógio da partida anda o tempo do quadro (no máximo 0,1 s, para um engasgo não pular nada)
    const ms = Math.min(delta, 100)
    this.relogio += ms
    const agora = this.agora
    this.atualizarNoite(ms)
    // Parte 26: o modo leve tira os enfeites do chão e as sombras (troca na hora, sem recarregar)
    const leve = Boolean(this.ponte?.modoLeve)
    if (leve !== this.leveAplicado) {
      this.leveAplicado = leve
      for (const enfeite of this.enfeitesDoChao ?? []) enfeite.setAlpha(leve ? 0 : 1)
      for (const entidade of [...this.grupo, ...this.inimigos]) entidade.sombra?.setVisible(!leve && !entidade.boneco && entidade.visual.visible)
    }
    for (const n of this.npcsCriados ?? []) n.texto.setVisible(Math.hypot(this.lider.x - n.x, this.lider.y - n.y) < 240)
    const segundos = Math.min(delta, 50) / 1000
    const lider = this.lider
    this.corrigirSobreposicoes(agora)

    // O mouse no mapa é recalculado a cada quadro: com a câmera andando e o mouse parado, a mira continua certa.
    // No toque (Parte 14), a mira é a do arraste, a automática (o inimigo mais perto) ou para onde anda.
    if (this.modoToque) this.mirarPeloToque(lider)
    else {
      this.mouseNoMundo = this.pontoDoMouse()
      if (!lider.caido) {
        this.anguloDaMira = Math.atan2(this.mouseNoMundo.y - lider.y, this.mouseNoMundo.x - lider.x)
        lider.anguloDaMira = this.anguloDaMira
      }
    }
    lider.atualizarMira(this.anguloDaMira)
    this.atualizarLider(agora)
    this.acompanharRegiao()
    if (this.circuloDoAlcance?.visible) this.circuloDoAlcance.setPosition(this.lider.x, this.lider.y)
    this.explorar()
    pensarAliados(this, agora)
    this.trazerAliadosDeVolta(agora, ms)
    this.acordarOuDormir()
    for (const inimigo of [...this.inimigos]) if (!inimigo.dormindo && !inimigo.emEspera && !inimigo.pelaRede) inimigo.atualizar(agora)
    this.boneco?.atualizar(agora)
    this.atualizarArcos(agora)
    this.rede?.antesDeMover(segundos)
    this.conferirQuemAssisto()
    this.moverTodos(agora, segundos)

    this.projeteis = this.projeteis.filter((projetil) => {
      const continua = projetil.atualizar(agora, segundos)
      if (!continua) projetil.destruir()
      return continua
    })
    for (const membro of this.grupo) membro.escudo?.atualizar()
    this.atualizarTeias(agora)
    this.atualizarItensNoChao(agora)
    this.atualizarMana(segundos)
    this.prenderVidaDoTesteDoFoco(agora)
    this.atualizarDesmaios(agora, ms)
    if (this.terminou) return
    this.atualizarAndamento(agora, ms)
    if (this.terminou) return

    for (const entidade of this.desenhaveis()) entidade.atualizarDesenho(agora, delta)
    if (this.mapa.comCamera) this.esconderForaDaTela()
    this.atualizarCopas()
  }

  // Com a arte das árvores, a copa na frente do Líder fica transparente: ninguém some atrás dela (jogo/mapas.js)
  atualizarCopas() {
    if (!this.copas?.length) return
    const { x, y } = this.lider
    for (const copa of this.copas) {
      const atras = x > copa.x0 && x < copa.x1 && y < copa.base && y > copa.topo
      if (atras === copa.atras) continue
      copa.atras = atras
      copa.imagem.setAlpha(atras ? copa.transparencia : 1)
    }
  }

  // Exploração (RF40): a névoa do minimapa, as áreas já descobertas (do save) e o que esta partida descobriu.
  // Tudo isso só entra no save no fim da partida, como os outros ganhos (RF12).
  prepararExploracao() {
    this.exploracao = null
    if (!this.mapa.comCamera) return
    const { celula } = mundo.minimapa
    const total = Math.ceil(this.mapa.tamanho.largura / celula) * Math.ceil(this.mapa.tamanho.altura / celula)
    const salvas = this.partida.descobertas
    this.exploracao = {
      // A névoa salva só vale para o mesmo desenho do mapa (Parte 5: a Floresta grande é outra grade); as áreas ficam
      nevoa: criarNevoa(this.mapa.tamanho, celula, salvas?.mapa === this.mapa.versaoDoMapa ? decodificarNevoa(salvas?.nevoa, total) : null),
      conhecidas: new Set(salvas?.areas ?? []),
      // Parte 49: o rastro do caminho (a grade grossa), salvo como a névoa
      rastro: criarNevoa(this.mapa.tamanho, mundo.minimapa.celulaDoRastro, salvas?.mapa === this.mapa.versaoDoMapa && salvas?.rastro ? decodificarNevoa(salvas.rastro, Math.ceil(this.mapa.tamanho.largura / mundo.minimapa.celulaDoRastro) * Math.ceil(this.mapa.tamanho.altura / mundo.minimapa.celulaDoRastro)) : null),
      novas: [],
      xp: 0,
      regioes: new Set(),
    }
    this.explorar()
  }

  // A cada quadro: revela o minimapa em volta do Líder; a primeira vez numa área dá XP (dividido como o dos monstros,
  // RF50); a região entra na lista das descobertas (libera o Ponto de partida, RF32)
  explorar() {
    const exploracao = this.exploracao
    if (!exploracao) return
    // (Parte 47: o herói levado pela Pedra não descobre mais nada)
    if (this.lider.perdidoNaRede) return
    revelarEmVolta(exploracao.nevoa, this.lider, mundo.minimapa.raioRevelado)
    marcarCelula(exploracao.rastro, this.lider)
    const regiao = this.regiaoDoLider
    // (Parte 49: também as zonas neutras, pelo id: as paradas da Caravana só liberam onde o grupo já esteve)
    if (regiao && regiao.pontoDePartida !== 'inicio') {
      if (regiao.pontoDePartida) exploracao.regioes.add(regiao.pontoDePartida)
      exploracao.regioes.add(regiao.id)
    }
    const area = areaEm(this.mapa.areas, this.lider)
    if (area && !this.eventosDaMissao.areasVisitadas.includes(area.id)) {
      this.contarParaAMissao(() => this.eventosDaMissao.areasVisitadas.push(area.id))
    }
    if (!area || exploracao.conhecidas.has(area.id)) return
    exploracao.conhecidas.add(area.id)
    exploracao.novas.push(area.id)
    const dificuldade = this.mapa.regioes.find((uma) => uma.id === area.regiao)?.dificuldade
    const xp = mundo.xpPorArea[dificuldade] ?? 0
    if (xp > 0) {
      exploracao.xp += xp
      this.dividirXp(xp)
    }
    this.mensagem(`Área descoberta: ${area.nome}${xp > 0 ? ` (+${xp} XP)` : ''}`, 'bom')
  }

  // O que vai para o minimapa do HUD (8 vezes por segundo)
  situacaoDoMinimapa() {
    if (!this.exploracao) return null
    const vista = this.cameras.main.worldView
    const ponto = (entidade) => ({ x: Math.round(entidade.x), y: Math.round(entidade.y) })
    return {
      nevoa: codificarNevoa(this.exploracao.nevoa.bits),
      rastro: codificarNevoa(this.exploracao.rastro.bits),
      lider: ponto(this.lider),
      aliados: (this.rede ? this.grupo.filter((membro) => !membro.lider) : this.aliados).map(ponto),
      vista: { x: Math.round(vista.x), y: Math.round(vista.y), largura: Math.round(vista.width), altura: Math.round(vista.height) },
    }
  }

  // A região do Líder (HUD, RF53); entrar numa região nova mostra o nome dela
  acompanharRegiao() {
    const regiao = this.regiaoEm(this.lider)
    if (!regiao || regiao === this.regiaoDoLider) return
    const eraDoChefe = Boolean(this.regiaoDoLider?.dominioDeBoss)
    this.regiaoDoLider = regiao
    // Parte 59: a câmera do chefe: entrando no domínio dele, a câmera afasta devagar; saindo, volta
    if (eraDoChefe !== Boolean(regiao.dominioDeBoss)) this.ajustarCamera()
    // No domínio do Boss, a taxa da fuga e dos perdidos sobe (RF48): o jogador fica sabendo ao entrar
    this.mensagem(regiao.dominioDeBoss ? 'Domínio do Boss: aqui a fuga e os perdidos custam mais' : `Região: ${regiao.nome}`, regiao.dominioDeBoss ? 'alerta' : 'aviso')
  }

  // Aliado longe ou preso (Fase 3): fora da tela e longe do Líder (ou travado) por alguns segundos, ele reaparece
  // logo além da borda da tela do lado em que estava, num lugar livre com caminho reto até o Líder, e entra andando.
  // Acontece fora da vista: o jogador só vê o aliado chegando. Caído não volta (continua esperando ajuda).
  trazerAliadosDeVolta(agora, ms) {
    if (!this.mapa.comCamera) return
    const { aliadoLonge } = mundo
    const vista = this.cameras.main.worldView
    for (const aliado of this.aliados) {
      if (aliado.caido || aliado.deslizando) {
        aliado.longeHa = 0
        continue
      }
      const foraDaTela = aliado.x < vista.x - aliado.raio || aliado.x > vista.right + aliado.raio || aliado.y < vista.y - aliado.raio || aliado.y > vista.bottom + aliado.raio
      const longe = Math.hypot(aliado.x - this.lider.x, aliado.y - this.lider.y) > aliadoLonge.distancia
      const preso = (aliado.travamento?.nivel ?? 0) >= 2
      aliado.longeHa = foraDaTela && (longe || preso) ? (aliado.longeHa ?? 0) + ms : 0
      if (aliado.longeHa < aliadoLonge.ms) continue
      const ponto = this.pontoParaVoltar(aliado, vista)
      if (!ponto) continue
      aliado.longeHa = 0
      aliado.colocarEm(ponto.x, ponto.y)
      this.navegador.esquecer(aliado)
      if (aliado.ia) {
        aliado.ia.parado = false
        aliado.ia.quietoAte = 0
      }
    }
  }

  // Um ponto logo além da borda da tela, na direção do aliado (ou perto dela), livre e com caminho reto até o Líder
  pontoParaVoltar(aliado, vista) {
    const lider = this.lider
    const angulo = Math.atan2(aliado.y - lider.y, aliado.x - lider.x)
    const alem = mundo.aliadoLonge.alemDaBorda + aliado.raio
    for (const desvio of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, Math.PI]) {
      const direcao = { x: Math.cos(angulo + desvio), y: Math.sin(angulo + desvio) }
      // Até a borda da tela nessa direção, e um pouco além
      const ateBordaX = direcao.x > 0 ? (vista.right - lider.x) / direcao.x : direcao.x < 0 ? (vista.x - lider.x) / direcao.x : Infinity
      const ateBordaY = direcao.y > 0 ? (vista.bottom - lider.y) / direcao.y : direcao.y < 0 ? (vista.y - lider.y) / direcao.y : Infinity
      const distancia = Math.min(ateBordaX, ateBordaY) + alem
      const alvo = { x: lider.x + direcao.x * distancia, y: lider.y + direcao.y * distancia }
      const lugar = this.lugarLivre(aliado.tamanho, alvo, aliado, 6)
      const naBorda = Math.hypot(lugar.x - alvo.x, lugar.y - alvo.y) < 120
      if (naBorda && this.navegador.livre(lider, lugar, aliado.raio + 1)) return lugar
    }
    return null
  }

  // Quem tem desenho para atualizar neste quadro (os mobs que dormem longe ficam como estão)
  desenhaveis() {
    return [...this.grupo, ...this.inimigos.filter((inimigo) => !inimigo.dormindo), ...(this.boneco ? [this.boneco] : [])]
  }

  // O ponto do mapa embaixo do mouse, pela câmera
  pontoDoMouse() {
    const ponteiro = this.input.activePointer
    const ponto = this.cameras.main.getWorldPoint(ponteiro.x, ponteiro.y)
    return { x: ponto.x, y: ponto.y }
  }

  // Longe do Líder e sem perseguir ninguém, o mob dorme: não pensa nem anda (TEST-005, 60 FPS). Acorda quando o
  // grupo chega perto. Na arena (pequena), ninguém dorme.
  acordarOuDormir() {
    if (!this.mapa.comCamera) return
    const lider = this.lider
    // Parte 45: na partida online, os mobs acordam perto de qualquer jogador (no espelho do convidado, não pensam)
    const jogadores = this.rede ? this.grupo.filter((membro) => membro.lider || membro.pelaRede) : [lider]
    const maisPerto = (inimigo) => Math.min(...jogadores.map((j) => Math.hypot(inimigo.x - j.x, inimigo.y - j.y)))
    for (const inimigo of this.inimigos) {
      if (inimigo.pelaRede) continue
      const longe = maisPerto(inimigo) > mundo.raioAtivo
      const dormir = longe && !inimigo.perseguindo
      if (dormir && !inimigo.dormindo) {
        inimigo.parar()
        inimigo.corpo.body?.setVelocity(0, 0)
        this.navegador.esquecer(inimigo)
      }
      inimigo.dormindo = dormir
    }
    // Parte 26: o teto de mobs ativos. Dos acordados, só os mais perto do grupo pensam e andam; os outros esperam parados
    // (o corpo sai da física: nenhuma conta de colisão com eles) e entram quando os da frente caem. O chefe nunca espera.
    const acordados = this.inimigos.filter((inimigo) => !inimigo.morto && !inimigo.dormindo && !inimigo.pelaRede)
    const teto = mundo.desempenho.mobsAtivos
    if (acordados.length > teto) {
      const distancia = (inimigo) => maisPerto(inimigo)
      acordados.sort((a, b) => (a === this.boss ? -1 : b === this.boss ? 1 : distancia(a) - distancia(b)))
    }
    acordados.forEach((inimigo, n) => {
      const esperar = n >= teto
      if (esperar && !inimigo.emEspera) {
        inimigo.parar()
        inimigo.corpo.body?.setVelocity(0, 0)
      }
      inimigo.emEspera = esperar
    })
    for (const inimigo of this.inimigos) {
      if (inimigo.dormindo || inimigo.morto) inimigo.emEspera = false
      const ligado = !inimigo.morto && !inimigo.dormindo && !inimigo.emEspera
      if (inimigo.corpo.body && inimigo.corpo.body.enable !== ligado) inimigo.corpo.body.enable = ligado
    }
    this.mobsEmEspera = acordados.length > teto ? acordados.length - teto : 0
  }

  // O Guardião da Floresta (fora do beta desde a Parte 5): o roteiro de testes ainda confere os ataques avisados dele
  // O chefe da Floresta grande (Parte 6d): o Ogro, no lugar do chefe, no domínio do fim do mapa
  criarOgro(ponto) {
    const lugar = this.lugarLivre(mundo.ogro.tamanho, ponto, null, mundo.nascimento.folga)
    this.boss = this.adicionarInimigo(new Ogro(this, lugar.x, lugar.y))
    this.boss.tipo = 'ogro'
    this.boss.regiao = 'dominioDoBoss'
    return this.boss
  }

  criarGuardiao(ponto) {
    const lugar = this.lugarLivre(mundo.boss.tamanho, ponto, null, mundo.nascimento.folga)
    this.boss = this.adicionarInimigo(new GuardiaoDaFloresta(this, lugar.x, lugar.y))
    this.boss.tipo = 'guardiao'
    this.boss.regiao = 'dominioDoBoss'
    return this.boss
  }

  // Desenha só o que aparece na tela (com uma folga): os pedaços do chão da Floresta e os mobs longe
  esconderForaDaTela() {
    const vista = this.cameras.main.worldView
    // No modo leve (Parte 14), desenha ainda mais perto da câmera
    const folga = this.ponte?.modoLeve ? controlesDeToque.folgaDoDesenhoNoModoLeve : 200
    const naTela = (x0, y0, x1, y1) => x1 >= vista.x - folga && x0 <= vista.right + folga && y1 >= vista.y - folga && y0 <= vista.bottom + folga
    for (const pedaco of this.pedacosDoChao ?? []) {
      const visivel = naTela(pedaco.x0, pedaco.y0, pedaco.x1, pedaco.y1)
      if (visivel === pedaco.visivel) continue
      pedaco.visivel = visivel
      for (const objeto of pedaco.objetos) objeto.setVisible(visivel)
    }
    for (const inimigo of this.inimigos) {
      const r = inimigo.tamanho
      inimigo.definirVisivel(naTela(inimigo.x - r, inimigo.y - r, inimigo.x + r, inimigo.y + r))
    }
    for (const item of this.itensNoChao) item.definirVisivel(naTela(item.x - 20, item.y - 20, item.x + 20, item.y + 20))
  }

  atualizarLider(agora) {
    const lider = this.lider
    // Caído, ou com a mochila aberta (ajustes da partida, 14/10: o jogo não pausa, mas o Líder não anda, não ataca, não
    // esquiva, não usa habilidade e não coleta), o Líder fica parado
    if (lider.caido || this.mochilaAberta) {
      lider.parar()
      // O que foi apertado agora não vale depois (o E da mochila não pega do chão ao fechar)
      for (const tecla of ['esquiva', 'interagir', 'habilidade1', 'habilidade2', 'habilidade3']) Phaser.Input.Keyboard.JustDown(this.teclas[tecla])
      this.toque.pedidos.length = 0 // o mesmo com os botões de toque
      return
    }
    const t = this.teclas
    let dx = (t.direita.isDown || t.setaDireita.isDown ? 1 : 0) - (t.esquerda.isDown || t.setaEsquerda.isDown ? 1 : 0)
    let dy = (t.baixo.isDown || t.setaBaixo.isDown ? 1 : 0) - (t.cima.isDown || t.setaCima.isDown ? 1 : 0)
    // O joystick do toque (Parte 14) vale quando nenhuma tecla de andar está apertada
    if (this.modoToque && !dx && !dy) {
      dx = this.toque.mover.x
      dy = this.toque.mover.y
    }
    if (this.modoToque) this.fazerPedidosDoToque(agora, dx, dy)
    if (Phaser.Input.Keyboard.JustDown(this.teclas.esquiva)) this.esquivar(agora, dx, dy)
    else if (this.esquivaGuardadaAte > agora && podeUsar(agora, this.ultimaEsquiva, esquiva.recargaMs)) this.esquivar(agora, dx, dy)
    if (Phaser.Input.Keyboard.JustDown(this.teclas.interagir)) this.coletar(agora)
    // Teclas 1, 2 e 3: as habilidades do Líder (TASK-046)
    ;['habilidade1', 'habilidade2', 'habilidade3'].forEach((tecla, indice) => {
      if (Phaser.Input.Keyboard.JustDown(this.teclas[tecla])) this.usarHabilidade(lider, indice, this.miraDoLider())
    })

    if (agora < this.fimDaEsquiva) {
      lider.andar(this.velocidadeDaEsquiva)
      if (agora - this.ultimoRastro > 35) {
        this.ultimoRastro = agora
        rastro(this, lider.x, lider.y, lider.tamanho, lider.cor, lider.boneco?.sprite)
      }
      return
    }
    lider.andar(velocidadeDoMovimento(dx, dy, lider.velocidade ?? personagem.velocidade)) // pela Agilidade (Parte 3)
  }

  // ---------- Toque (Parte 14) ----------

  // As ferramentas de dev (barra de teste, super velocidade, teletransporte): no npm run dev e, no jogo publicado, só
  // para a equipe no modo dev (Parte 15; o React diz pela ponte)
  get ferramentasDeDev() {
    return Boolean(this.ponte?.ferramentasDeDev)
  }

  // O jogo está no toque (celular, tablet)? O React diz pela ponte; com mouse e teclado é sempre false
  get modoToque() {
    return Boolean(this.ponte?.toque)
  }

  // A mira do Líder no toque (regras/toque.js): o arraste, o inimigo mais perto dentro do alcance da mira ou para onde
  // anda. O "ponto" (o Meteoro) é o alvo ou um pouco à frente.
  mirarPeloToque(lider) {
    const mira = miraDoToque({
      lider,
      inimigos: this.inimigos,
      alcance: controlesDeToque.alcanceDaMira[lider.classe] ?? controlesDeToque.distanciaSemAlvo,
      arraste: this.toque.arraste,
      andando: this.toque.mover,
      anguloAnterior: this.anguloDaMira,
    })
    this.mouseNoMundo = mira.alvo ? mira.ponto : pontoNaDirecao(lider, mira.angulo, controlesDeToque.distanciaSemAlvo)
    this.alvoDoToque = mira.alvo
    if (!lider.caido) {
      this.anguloDaMira = mira.angulo
      lider.anguloDaMira = mira.angulo
    }
  }

  // Um botão de toque (ControlesDeToque.jsx → ponte → aqui): { acao, x, y, angulo, indice }
  receberToque({ acao, x = 0, y = 0, angulo = null, indice = 0 }) {
    const toque = this.toque
    if (!toque) return
    if (acao === 'mover') toque.mover = { x: Number(x) || 0, y: Number(y) || 0 }
    if (acao === 'apertarAtaque') {
      toque.atacando = true
      toque.arraste = null
      toque.pedidos.push({ tipo: 'ataque' })
    }
    if (acao === 'mirarAtaque') toque.arraste = Number.isFinite(angulo) ? angulo : null
    if (acao === 'soltarAtaque') {
      toque.atacando = false
      // O arco solta na hora, na direção do arraste (ou da mira de agora)
      const lider = this.lider
      if (lider?.puxando && lider.puxando.msParaSoltar === null) {
        if (Number.isFinite(angulo)) this.anguloDaMira = angulo
        this.soltarFlecha(lider, this.anguloDaMira)
      }
      toque.arraste = null
    }
    if (acao === 'habilidade') toque.pedidos.push({ tipo: 'habilidade', indice, angulo })
    if (acao === 'esquiva') toque.pedidos.push({ tipo: 'esquiva' })
    if (acao === 'interagir') toque.pedidos.push({ tipo: 'interagir' })
    if (acao === 'soltarTudo') {
      toque.mover = { x: 0, y: 0 }
      toque.atacando = false
      toque.arraste = null
    }
  }

  // Os pedidos de um toque, no quadro (com o Líder de pé e a mochila fechada); segurar o ataque repete o golpe (a
  // recarga de sempre); o arco puxa ao apertar e solta ao largar (receberToque)
  fazerPedidosDoToque(agora, dx, dy) {
    const lider = this.lider
    for (const pedido of this.toque.pedidos.splice(0)) {
      if (pedido.tipo === 'esquiva') this.esquivar(agora, dx, dy)
      if (pedido.tipo === 'interagir') this.coletar(agora)
      if (pedido.tipo === 'habilidade') {
        const mira = Number.isFinite(pedido.angulo)
          ? { angulo: pedido.angulo, ponto: pontoNaDirecao(lider, pedido.angulo, controlesDeToque.distanciaSemAlvo) }
          : this.miraDoLider()
        this.usarHabilidade(lider, pedido.indice, mira)
      }
      if (pedido.tipo === 'ataque' && usaArco(lider)) {
        if (podePuxar(lider, agora)) {
          comecarAPuxar(lider, agora)
          tocarEfeito('arcoPuxar')
        }
      } else if (pedido.tipo === 'ataque') this.usarAtaque(lider, this.anguloDaMira)
    }
    if (this.toque.atacando && !usaArco(lider)) this.usarAtaque(lider, this.anguloDaMira)
  }

  // O Líder segura o ataque? (o clique do mouse ou, no toque, o botão de ataque)
  liderSegurandoOAtaque() {
    return this.modoToque ? this.toque.atacando : this.input.activePointer.leftButtonDown()
  }

  // Para onde o Líder mira: o ângulo e o ponto do mouse (o Meteoro cai nele, até o alcance)
  miraDoLider() {
    return { angulo: this.anguloDaMira, ponto: this.mouseNoMundo ?? this.pontoDoMouse() }
  }

  // Esquiva: avanço curto na direção do movimento (parado: na direção da mira), sem levar dano
  esquivar(agora, dx, dy) {
    if (!podeUsar(agora, this.ultimaEsquiva, esquiva.recargaMs)) {
      // Parte 69: pedida perto do fim da recarga, fica guardada e sai assim que der (atualizarLider)
      if (agora - this.ultimaEsquiva >= esquiva.recargaMs - esquiva.msGuardada) this.esquivaGuardadaAte = agora + esquiva.msGuardada
      return
    }
    if (this.lider.presoAte > agora) return // preso na teia não esquiva (Parte 6c)
    this.esquivaGuardadaAte = 0
    const direcao = dx || dy ? { x: dx, y: dy } : { x: Math.cos(this.anguloDaMira), y: Math.sin(this.anguloDaMira) }
    this.velocidadeDaEsquiva = velocidadeDoMovimento(direcao.x, direcao.y, esquiva.distancia / (esquiva.ms / 1000))
    this.ultimaEsquiva = agora
    this.fimDaEsquiva = agora + esquiva.ms
    tocarEfeito('esquiva')
    this.lider.fimDoEmpurrao = 0 // a esquiva tira o Líder do empurrão
    const deitado = Math.abs(this.velocidadeDaEsquiva.x) >= Math.abs(this.velocidadeDaEsquiva.y)
    this.lider.deformar(deitado ? 1.4 : 0.7, deitado ? 0.7 : 1.4, 60, 160)
    particulas(this, this.lider.x, this.lider.y + 16, 0xe8f5d0, 6, 120)
  }

  // A mana volta sozinha (a Sabedoria define a velocidade); a vida não (RF38)
  atualizarMana(segundos) {
    for (const membro of this.grupo) {
      if (!membro.caido) membro.mana = regenerarMana(membro.mana, membro.manaMaxima, membro.manaPorSegundo, segundos)
    }
  }

  // ---------- Movimento de todos (separação, escorregar e destravar) ----------

  // Cada um já disse para onde quer andar (andar/parar). Aqui entra a zona em volta de cada corpo:
  // quem está perto demais se afasta aos poucos; quem é empurrado contra uma pedra escorrega para o lado;
  // quem anda sozinho e não sai do lugar tenta outro jeito (regras/movimento.js).
  moverTodos(agora, segundos) {
    const andantes = this.andantes()
    // Passar pelos aliados (ajustes da partida, 14/10): quem sai da frente do Líder e quem ele atravessa
    const abrirCaminho = this.planejarPassagem()
    const corpos = [...andantes, ...(this.boneco ? [this.boneco] : [])].map((entidade) => ({
      x: entidade.x,
      y: entidade.y,
      raio: entidade.raio,
      peso: entidade.peso,
      fixo: entidade.fixo,
    }))
    const atravessa = (a, b) => (a.lider && this.atravessaveis.has(b)) || (b.lider && this.atravessaveis.has(a))
    const afastamentos = separacao(corpos, combateDeTeste.separacao, (i, j) => i < andantes.length && j < andantes.length && atravessa(andantes[i], andantes[j]))
    this.encerrarSeparacaoSuave(andantes, agora)
    andantes.forEach((entidade, i) => {
      if (entidade.deslizando) return
      const corpo = entidade.corpo.body
      if (entidade.fixo) {
        corpo.setVelocity(0, 0)
        return
      }
      const empurrado = entidade.estaSendoEmpurrado(agora)
      let base = empurrado ? entidade.vetorDoEmpurrao : entidade.querida
      // Preso na teia da Aranha-Mãe (Parte 6c): não anda até soltar (o empurrão do golpe ainda vale)
      if (!empurrado && entidade.presoAte > agora) base = { x: 0, y: 0 }
      // Tônico ligeiro (Fase 4): mais rápido por um tempo, só andando (a esquiva do Líder fica igual)
      const rapido = multiplicadorAtivo(entidade.efeitos, 'velocidade', agora) * multiplicadorDaVelocidade(entidade) // puxando o arco, mais devagar
      if (!empurrado && rapido !== 1 && !(entidade.lider && agora < this.fimDaEsquiva)) base = { x: base.x * rapido, y: base.y * rapido }
      // Super velocidade (só no npm run dev; RF61): o grupo anda mais rápido para testar o mapa grande
      if (this.ferramentasDeDev && this.superVelocidade > 1 && this.grupo.includes(entidade)) {
        const vezes = multiplicadorQueVale(this.superVelocidade, true)
        base = { x: base.x * vezes, y: base.y * vezes }
      }
      // O aliado no caminho do Líder sai para o lado antes do encontro (o grupo "se abre como água")
      if (!empurrado && abrirCaminho.has(entidade)) base = somar(base, abrirCaminho.get(entidade))
      if (entidade.andaSozinho && !empurrado) base = this.destravar(entidade, base, agora, segundos)
      // Os outros corpos encostados contam como parede: quem anda contra eles para ou escorrega para o lado,
      // em vez de empurrá-los (assim ninguém é espremido para dentro de uma pedra nem de outro corpo).
      // O Líder é a exceção com os aliados: ele pode empurrá-los, para nunca ficar preso atrás de um aliado
      // parado (a correção de sobreposição continua valendo).
      const encostados = entidade.lider
        ? andantes.filter((outro) => !this.grupo.includes(outro))
        : andantes.filter((outro) => !(outro.lider && this.atravessaveis.has(entidade)))
      const outros = this.corposEncostados(entidade, [entidade, ...encostados], agora)
      const paredes = this.paredesPerto(entidade)
      // Quem anda sozinho escorrega em tudo (ao longo da parede, mais devagar). O Líder (ajustes da partida, 14/10)
      // para na parede, na borda e nos corpos sem nunca deslizar para o lado: ao longo da parede, só o que o jogador já
      // empurra para o lado, e para nas quinas. Andar para cima encostado na parede não vira deslizar para o lado.
      // (o "segundos" faz cada um olhar à frente o tanto que vai andar neste quadro)
      const final = entidade.andaSozinho
        ? escorregar(somar(base, afastamentos[i]), entidade, [...paredes, ...outros], this.area, 4, segundos)
        : somar(
            escorregar(base, entidade, [...paredes, ...outros], this.area, 4, segundos, { deslizar: false }),
            escorregar(afastamentos[i], entidade, [...paredes, ...outros], this.area, 4, segundos, { deslizar: false }),
          )
      corpo.setVelocity(final.x, final.y)
    })
  }

  // Retângulos dos corpos perto o bastante para encostar (o boneco já está nas paredes). Logo depois do
  // "Juntar todos", quem ainda está no bolo não conta: ali a zona separa todo mundo aos poucos.
  corposEncostados(entidade, andantes, agora) {
    if (entidade.separandoAte > agora) return []
    const alcance = entidade.tamanho + 12
    return andantes
      .filter((outro) => outro !== entidade && !outro.deslizando && outro.separandoAte <= agora)
      .filter((outro) => Math.abs(outro.x - entidade.x) < alcance && Math.abs(outro.y - entidade.y) < alcance)
      .map((outro) => outro.retangulo())
  }

  // Depois da física: quem ficou um dentro do outro num aperto (corpos contra a pedra) é afastado pelo tanto
  // que entrou, sem entrar na pedra (regras/movimento.js). São poucos px por vez, então não dá tranco.
  corrigirSobreposicoes(agora) {
    const andantes = this.andantes()
    if (andantes.length === 0) return
    // Os obstáculos em volta de quem anda (todos ficam perto do Líder; os mobs longe dormem)
    const paredes = this.paredesEmVolta(andantes)
    // Primeiro, quem ficou dentro de uma pedra sai dela (parado, a física o considera "enterrado" e não tira)
    const foraDasPedras = tirarDasParedes(
      andantes.map((entidade) => ({ x: entidade.x, y: entidade.y, raio: entidade.raio })),
      paredes,
      this.area,
    )
    andantes.forEach((entidade, i) => {
      if (entidade.deslizando) return
      const { x, y } = foraDasPedras[i]
      if (Math.abs(x - entidade.x) > 0.01 || Math.abs(y - entidade.y) > 0.01) entidade.corpo.body.reset(x, y)
    })
    const corpos = andantes.map((entidade) => ({
      x: entidade.x,
      y: entidade.y,
      raio: entidade.raio,
      fixo: entidade.fixo,
      ignorar: entidade.deslizando || entidade.separandoAte > agora,
      lider: entidade.lider,
      atravessavel: this.atravessaveis.has(entidade),
    }))
    const posicoes = desfazerSobreposicoes(corpos, paredes, this.area, 8)
    andantes.forEach((entidade, i) => {
      const { x, y } = posicoes[i]
      if (Math.abs(x - entidade.x) > 0.01 || Math.abs(y - entidade.y) > 0.01) entidade.corpo.body.reset(x, y)
    })
  }

  // Parte 26: os mobs que pensam neste quadro (vivos, acordados e fora da espera)
  inimigosAtivos() {
    return this.inimigos.filter((inimigo) => !inimigo.morto && !inimigo.dormindo && !inimigo.emEspera)
  }

  // Quem anda neste quadro: o grupo e os mobs acordados
  andantes() {
    return [...this.grupo.filter((membro) => !membro.pelaRede), ...this.inimigos.filter((inimigo) => !inimigo.morto && !inimigo.dormindo && !inimigo.emEspera && !inimigo.pelaRede)]
  }

  // Os obstáculos na caixa que envolve todos os corpos dados (com folga)
  paredesEmVolta(corpos) {
    let x0 = Infinity
    let y0 = Infinity
    let x1 = -Infinity
    let y1 = -Infinity
    for (const corpo of corpos) {
      x0 = Math.min(x0, corpo.x)
      y0 = Math.min(y0, corpo.y)
      x1 = Math.max(x1, corpo.x)
      y1 = Math.max(y1, corpo.y)
    }
    const folga = alcanceDasParedes
    return retangulosNaCaixa(this.indiceDasParedes, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, largura: x1 - x0 + folga * 2, altura: y1 - y0 + folga * 2 })
  }

  // Passar pelos aliados (ajustes da partida, 14/10; regras/passagemDoLider.js). A cada quadro:
  // - na fuga (F) e no retorno (Q), o Líder atravessa todos os aliados;
  // - quem o Líder já atravessa continua assim até os dois se separarem (aí a colisão volta);
  // - o aliado no caminho sai para o lado; se não tem para onde (encurralado), o Líder atravessa só ele.
  // Devolve a velocidade para abrir caminho de cada aliado que sai da frente. Os mobs não entram: colidem sempre.
  planejarPassagem() {
    const lider = this.lider
    const abrir = new Map()
    const fugindoOuRetornando = Boolean(this.fuga || this.retorno)
    const velocidade = lider.caido ? { x: 0, y: 0 } : lider.querida
    for (const aliado of this.aliados) {
      if (aliado.caido || aliado.deslizando || !this.grupo.includes(aliado)) {
        this.atravessaveis.delete(aliado)
        continue
      }
      const jaAtravessa = this.atravessaveis.has(aliado) && !colisaoVolta(lider, aliado)
      const nivel = this.perfilDaIA(aliado).id
      const noCaminho = naFrenteDoLider(lider, velocidade, aliado, combateDeTeste.passagemDoLider.alcance[nivel] ?? 90)
      let lado = null
      if (noCaminho && !fugindoOuRetornando && !jaAtravessa) {
        const outros = this.andantes()
          .filter((outro) => outro !== aliado && outro !== lider)
          .map((outro) => ({ x: outro.x, y: outro.y, raio: outro.raio }))
        lado = saidaDoAliado(lider, velocidade, aliado, { paredes: this.paredesPerto(aliado), area: this.area, outros })
      }
      const atravessa = liderAtravessa({ fugindoOuRetornando, encurralado: noCaminho && !lado }) || jaAtravessa
      if (atravessa) this.atravessaveis.add(aliado)
      else this.atravessaveis.delete(aliado)
      if (lado && !atravessa) abrir.set(aliado, velocidadeParaAbrir(lider, aliado, lado, nivel))
    }
    return abrir
  }

  // Quem já saiu do bolo do "Juntar todos" (ninguém mais em cima dele) volta a ter a batida dura
  encerrarSeparacaoSuave(andantes, agora) {
    const emCima = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < (a.raio + b.raio) * 0.94
    for (const entidade of andantes) {
      if (entidade.separandoAte > agora && !andantes.some((outro) => outro !== entidade && emCima(entidade, outro))) {
        entidade.separandoAte = 0
      }
    }
  }

  // Batida dura sempre: ninguém passa por cima de ninguém. Duas exceções: logo depois do "Juntar todos",
  // quem ainda está um em cima do outro se separa aos poucos pela zona (sem o tranco da física);
  // e quem está deslizando para o ponto livre passa por todos.
  podemColidir(a, b) {
    if (a.deslizando || b.deslizando) return false
    if (a.pelaRede || b.pelaRede) return false // Parte 40: quem vem pela rede não esbarra em ninguém nesta tela
    // O Líder atravessando um aliado (encurralado, ou na fuga e no retorno): sem colisão entre os dois
    if ((a.lider && this.atravessaveis.has(b)) || (b.lider && this.atravessaveis.has(a))) return false
    const agora = this.agora
    if (a.separandoAte <= agora && b.separandoAte <= agora) return true
    return Math.hypot(a.x - b.x, a.y - b.y) > (a.raio + b.raio) * 0.94
  }

  // Quase não saiu do lugar tentando andar: escorrega para um lado, depois para o outro, dá a volta e,
  // por último, desliza até o ponto livre mais próximo.
  destravar(entidade, base, agora, segundos) {
    entidade.travamento = acompanharTravamento(
      entidade.travamento,
      { agora, segundos, posicao: { x: entidade.x, y: entidade.y }, velocidadeQuerida: base },
      travamento,
    )
    const { nivel } = entidade.travamento
    if (nivel === 0) {
      entidade.manobra = null
      return base
    }
    if (!entidade.manobra || entidade.manobra.nivel !== nivel) {
      const manobra = manobraParaDestravar(nivel, base, travamento.nivelDoPontoLivre)
      if (manobra.tipo === 'pontoLivre') {
        this.deslizarParaPontoLivre(entidade)
        return { x: 0, y: 0 }
      }
      entidade.manobra = { ...manobra, nivel }
    }
    const velocidade = Math.hypot(base.x, base.y)
    return { x: entidade.manobra.direcao.x * velocidade, y: entidade.manobra.direcao.y * velocidade }
  }

  // Último caso: desliza depressa (sem teletransporte) até o lugar livre mais próximo, com folga em volta
  deslizarParaPontoLivre(entidade) {
    // O Líder nunca é reposicionado (ajustes da partida, 14/10): quem manda nele é o jogador
    if (entidade.lider) return
    entidade.travamento = null
    entidade.manobra = null
    const ponto = this.lugarLivre(entidade.tamanho, entidade, entidade, travamento.folgaDoPontoLivre)
    if (Math.hypot(ponto.x - entidade.x, ponto.y - entidade.y) < 4) return
    // O deslize não passa por cima de ninguém: se o caminho cruza outro corpo, ele fica quieto e tenta depois
    const outros = this.andantes()
      .filter((outro) => outro !== entidade)
      .map((outro) => ({ x: outro.x, y: outro.y, largura: outro.tamanho, altura: outro.tamanho }))
    if (!linhaLivre(entidade, ponto, outros, entidade.raio)) {
      if (entidade.ia) entidade.ia.quietoAte = this.agora + combateDeTeste.ia.tremor.msQuieto
      return
    }
    entidade.deslizando = true
    entidade.corpo.body.setVelocity(0, 0)
    entidade.corpo.body.checkCollision.none = true
    this.navegador.esquecer(entidade)
    particulas(this, entidade.x, entidade.y, 0xffffff, 6, 120)
    const caminho = { x: entidade.x, y: entidade.y }
    this.tweens.add({
      targets: caminho,
      x: ponto.x,
      y: ponto.y,
      // Na velocidade do deslize, em linha reta (ajustes de 14/10): nunca um pulo, sempre um movimento que se vê
      duration: Math.max(travamento.msDoDeslize, (Math.hypot(ponto.x - entidade.x, ponto.y - entidade.y) / combateDeTeste.movimento.velocidadeDoDeslize) * 1000),
      ease: 'Linear',
      onUpdate: () => {
        if (!entidade.morto) entidade.corpo.body.reset(caminho.x, caminho.y)
      },
      onComplete: () => {
        entidade.deslizando = false
        if (entidade.morto) return
        entidade.corpo.body.checkCollision.none = false
        particulas(this, entidade.x, entidade.y, 0xffffff, 6, 120)
      },
    })
  }

  // ---------- Ataques e habilidades (Líder e aliados) ----------

  // Ataque de teste da classe (clique do Líder; a IA usa o mesmo). Devolve true se saiu.
  usarAtaque(membro, angulo) {
    if (membro.caido || this.terminou) return false
    const agora = this.agora
    if (!podeUsar(agora, membro.ultimoAtaque, msDeRecargaDoAtaque(membro, ataques[membro.classe].recargaMs))) return false
    membro.ultimoAtaque = agora
    membro.inicioDoGolpe = agora // a animação de ataque, na arte
    membro.anguloDaMira = angulo
    this.contagemDeTiros.disparados[membro.classe] = (this.contagemDeTiros.disparados[membro.classe] ?? 0) + 1
    if (membro.classe === 'guerreiro') golpeDeEspada(this, membro, angulo)
    // Sem puxar (um clique sem segurar), a flecha sai com a carga mínima
    if (membro.classe === 'arqueiro') {
      this.adicionarProjetil(new Flecha(this, membro, angulo, flechaAgora(membro, agora)))
      membro.puxando = null
    }
    if (membro.classe === 'mago') this.adicionarProjetil(new BolaMagica(this, membro, angulo))
    if (membro.classe === 'sacerdote') this.adicionarProjetil(new Aura(this, membro, agora))
    if (membro.classe === 'tanque') membro.escudo?.empurrar()
    if (membro.lider) tocarEfeito(efeitoDoAtaque(membro.classe)) // som (Fase 4): só o ataque do Líder
    return true
  }

  // Só para os roteiros (npm run dev; ajustes da partida, 14/10): uma pedra nova no meio da partida (corredor, canto)
  paredeDeTeste(pedra) {
    if (!import.meta.env.DEV) return
    const nova = { ...pedra, tipo: 'pedra' }
    this.mapa = { ...this.mapa, obstaculos: [...this.mapa.obstaculos, nova] }
    this.add.rectangle(nova.x, nova.y, nova.largura, nova.altura, coresDaArena.pedra).setStrokeStyle(2, coresDaArena.contorno).setDepth(nova.y)
    this.obstaculos.add(this.add.zone(nova.x, nova.y, nova.largura, nova.altura).removeFromDisplayList())
    this.retangulosDosObstaculos = [...this.mapa.obstaculos, ...(this.boneco ? [this.boneco.retangulo()] : [])]
    this.indiceDasParedes = criarIndice(this.retangulosDosObstaculos)
    this.indiceDasPedras = this.boneco ? criarIndice(this.mapa.obstaculos) : this.indiceDasParedes
    this.navegador = new Navegador(this.area, this.retangulosDosObstaculos, this.indiceDasParedes)
  }

  // O máximo que um corpo pode andar num quadro (regras/movimento.js): o monitor dos roteiros usa (ajustes de 14/10)
  // (com a super velocidade do dev, a trava cresce junto; no jogo publicado é sempre a de verdade: regras/opcoesDeDev.js)
  saltoMaximoPorQuadro(ms) {
    return saltoMaximoComDev(ms, { dev: this.ferramentasDeDev, multiplicador: this.superVelocidade })
  }

  // ---------- Arco que carrega (Arqueiro; ajustes de 14/10, jogo/arco.js) ----------

  // Solta a flecha com a carga de agora (o Líder ao largar o clique; o aliado quando puxou o que queria)
  soltarFlecha(membro, angulo) {
    if (!membro.puxando || membro.caido || this.terminou) {
      membro.puxando = null
      return
    }
    const agora = this.agora
    const flecha = flechaAgora(membro, agora)
    membro.ultimaCarga = cargaAtual(membro, agora) // para os roteiros e a depuração: com quanto soltou
    membro.puxando = null
    membro.ultimoAtaque = agora
    membro.inicioDoGolpe = agora
    membro.anguloDaMira = angulo
    this.contagemDeTiros.disparados[membro.classe] = (this.contagemDeTiros.disparados[membro.classe] ?? 0) + 1
    this.adicionarProjetil(new Flecha(this, membro, angulo, flecha))
    if (membro.lider) tocarEfeito(efeitoDoAtaque(membro.classe))
  }

  // O Arqueiro aliado começa a puxar o bastante para a distância do alvo, pelo nível da IA dele
  puxarArcoDoAliado(aliado, distancia) {
    if (!podePuxar(aliado, this.agora)) return
    puxarParaADistancia(aliado, this.agora, distancia, this.perfilDaIA(aliado).id)
  }

  // A cada quadro: quem caiu para de puxar; o aliado solta na hora; o Líder solta se o clique já não está apertado
  // (largou fora da tela ou com uma janela por cima); sem inimigo vivo, o aliado desiste. E o desenho da carga.
  atualizarArcos(agora) {
    const temInimigo = this.inimigos.some((inimigo) => !inimigo.morto)
    for (const membro of this.grupo) {
      if (!membro.puxando) continue
      if (membro.caido) membro.puxando = null
      else if (membro.lider) {
        if (membro.puxando.msParaSoltar === null && !this.liderSegurandoOAtaque()) this.soltarFlecha(membro, this.anguloDaMira)
      } else if (!temInimigo) membro.puxando = null
      else if (horaDeSoltar(membro, agora) && !this.pedraNoTiroDoArco(membro)) this.soltarFlecha(membro, membro.anguloDaMira)
    }
    this.desenhoDoArco.atualizar(this.grupo, this.lider, this.anguloDaMira, agora)
  }

  // A IA que respeita a linha de tiro (média, avançada e a básica sem errar) começou a puxar com a linha livre, mas o
  // arco só solta depois: se agora há pedra entre o Arqueiro e o alvo, ele segura a flecha (e a IA vai para outro
  // lugar) até a linha abrir. Sem alvo vivo, desiste do tiro. (Parte 0b, 21/11: a flecha batia na pedra de vez em quando.)
  pedraNoTiroDoArco(membro) {
    const tiro = membro.ia?.tiroDoArco
    if (!tiro?.respeitaLinha || !tiro.alvo) return false
    if (tiro.alvo.morto) {
      membro.puxando = null
      return true
    }
    const folga = combateDeTeste.ia.folgaDaLinhaDeTiro[membro.classe] ?? 0
    return !linhaLivre(membro, tiro.alvo, this.pedrasEntre(membro, tiro.alvo, folga), folga)
  }

  // A habilidade dá para usar agora? (para a IA decidir; não avisa nada)
  habilidadeDisponivel(membro, indice) {
    const habilidade = indice >= 0 ? membro.habilidades[indice] : null
    const temAlvo = habilidade ? (temAlvoParaAHabilidade[habilidade.efeito]?.(this, membro, habilidade) ?? true) : false
    const agora = this.agora
    return podeUsarHabilidade({ habilidade, mana: membro.mana, agora, ultimoUso: membro.ultimoUsoDaHabilidade[indice], temAlvo }).ok
  }

  // Habilidade da tecla 1, 2 ou 3 (indice 0, 1 ou 2): gasta mana, começa a recarga e faz o efeito.
  // Sem mana, em recarga, tecla vazia ou sem alvo: não sai, e o Líder vê o aviso em cima dele.
  usarHabilidade(membro, indice, mira) {
    if (membro.caido || this.terminou) return false
    const agora = this.agora
    const habilidade = membro.habilidades[indice]
    const temAlvo = habilidade ? (temAlvoParaAHabilidade[habilidade.efeito]?.(this, membro, habilidade) ?? true) : true
    const pode = podeUsarHabilidade({ habilidade, mana: membro.mana, agora, ultimoUso: membro.ultimoUsoDaHabilidade[indice], temAlvo })
    if (!pode.ok) {
      if (membro.lider) numeroFlutuante(this, membro.x, membro.y - 50, avisoDoMotivo[pode.motivo], pode.motivo === 'semMana' ? '#8fd3ff' : '#dddddd', 18)
      return false
    }
    membro.mana = gastarMana(membro.mana, habilidade.custoDeMana)
    // Com o Elixir do foco (Fase 4), a recarga fica mais curta: o último uso conta como se fosse um pouco antes
    const recarga = recargaComEfeitos(habilidade.recargaMs, multiplicadorAtivo(membro.efeitos, 'recarga', agora), membro.reducaoDeRecarga ?? 0)
    membro.ultimoUsoDaHabilidade[indice] = agora - (habilidade.recargaMs - recarga)
    membro.anguloDaMira = mira.angulo
    membro.inicioDoGolpe = agora
    const ponto = habilidade.efeito === 'meteoro' ? this.pontoDoMeteoro(membro, mira.ponto, habilidade.alcance) : mira.ponto
    efeitosDasHabilidades[habilidade.efeito](this, membro, { ...mira, ponto }, habilidade)
    return true
  }

  // A habilidade raiz da classe (a primeira da árvore), em qualquer tecla em que o jogador a tenha posto: é a que a IA
  // dos aliados sabe usar (regras de cada classe em jogo/iaDosAliados.js). Fora das teclas, o aliado não a usa.
  usarHabilidadeDaRaiz(membro, mira) {
    const indice = this.indiceDaRaiz(membro)
    return indice >= 0 ? this.usarHabilidade(membro, indice, mira) : false
  }

  // Em que tecla (0, 1 ou 2) está a habilidade raiz do membro (-1: em nenhuma)
  indiceDaRaiz(membro) {
    return membro.habilidades.findIndex((habilidade) => habilidade?.raiz)
  }

  // O Meteoro cai no ponto mirado, mas no máximo até o alcance e dentro da área jogável
  pontoDoMeteoro(dono, ponto, alcance) {
    const ate = Math.hypot(ponto.x - dono.x, ponto.y - dono.y)
    const fator = ate > alcance ? alcance / ate : 1
    const x = dono.x + (ponto.x - dono.x) * fator
    const y = dono.y + (ponto.y - dono.y) * fator
    const { limites } = this
    return {
      x: Math.min(limites.direita, Math.max(limites.esquerda, x)),
      y: Math.min(limites.base, Math.max(limites.topo, y)),
    }
  }

  adicionarProjetil(projetil) {
    this.projeteis.push(projetil)
    // Parte 26: o teto de tiros e poderes ao mesmo tempo (o mais velho some)
    while (this.projeteis.length > mundo.desempenho.maximoDeProjeteis) this.projeteis.shift().destruir()
  }

  // Quem os ataques do grupo acertam: os inimigos vivos e o boneco
  alvosDoJogador() {
    return [...this.inimigos.filter((inimigo) => !inimigo.morto), ...(this.boneco ? [this.boneco] : [])]
  }

  alvoAtingido(circulo) {
    return this.alvosDoJogador().find((alvo) => circuloTocaRetangulo(circulo, alvo.retangulo()))
  }

  bateEmObstaculo(circulo) {
    const { limites } = this
    const fora =
      circulo.x < limites.esquerda + circulo.raio ||
      circulo.y < limites.topo + circulo.raio ||
      circulo.x > limites.direita - circulo.raio ||
      circulo.y > limites.base - circulo.raio
    return fora || this.tocaObstaculo(circulo)
  }

  tocaObstaculo(circulo) {
    return this.pedrasPerto(circulo, circulo.raio + 4).some((pedra) => circuloTocaRetangulo(circulo, pedra))
  }

  // Um tiro do grupo acabou numa pedra (não na borda): conta, para o roteiro conferir a linha de tiro da IA
  registrarTiroNaPedra(dono, circulo) {
    if (!dono || !this.tocaObstaculo(circulo)) return
    this.contagemDeTiros.naPedra[dono.classe] = (this.contagemDeTiros.naPedra[dono.classe] ?? 0) + 1
  }

  // Golpe do grupo num alvo: dano (mais forte com o fortalecimento da Ressurreição e no crítico, pela Agilidade de
  // quem bate), pisca branco, número, partículas e empurrão. Bater num inimigo deixa o grupo em combate
  // (no boneco de treino, não: dá para treinar e pausar).
  acertar(alvo, dano, origem, forcaDoEmpurrao, autor = null) {
    if (alvo.morto) return
    // Parte 45: na tela do convidado, o golpe no mob só pisca; a vida dele vem do anfitrião
    if (this.partida.espelho && alvo instanceof Inimigo) {
      alvo.piscar()
      return
    }
    const agora = this.agora
    // Parte 58: o mob voltando para casa não leva dano (o aviso "Voltando" aparece em cima dele)
    if (alvo.voltandoParaCasa) {
      alvo.avisarVoltando?.(agora)
      return
    }
    const fortalecido =
      (autor?.fortalecido ? dano * (1 + combateDeTeste.habilidades.sacerdote.bonusDeDano) : dano) * multiplicadorAtivo(autor?.efeitos, 'dano', agora) // Fúria e Bênção (Fase 4)
    const golpe = rolarCritico(fortalecido, autor?.chanceDeCritico ?? 0, critico.multiplicador)
    const { vida, danoFeito } = aplicarDano(alvo.vida, golpe.dano)
    alvo.vida = vida
    alvo.piscar()
    const numero = String(alvo.mostraDanoCheio ? Math.round(golpe.dano) : danoFeito)
    // Som (Fase 4): acerto ou crítico, quando é o grupo que acerta
    if (autor && this.grupo.includes(autor)) tocarEfeito(golpe.critico ? 'critico' : 'acerto')
    if (golpe.critico) {
      numeroFlutuante(this, alvo.x, alvo.y - alvo.tamanho * 0.6, `CRÍTICO ${numero}`, coresDaArena.critico, 26)
      if (autor?.lider) this.mensagem(`Crítico! ${numero} de dano`, 'critico')
    } else {
      numeroFlutuante(this, alvo.x, alvo.y - alvo.tamanho * 0.6, numero)
    }
    particulas(this, alvo.x, alvo.y, alvo.cor, golpe.critico ? 14 : 8, golpe.critico ? 280 : 220)
    if (forcaDoEmpurrao > 0) alvo.empurrar(vetorDeEmpurrao(origem, alvo, forcaDoEmpurrao), 160)
    alvo.aoApanhar?.(agora)
    if (alvo instanceof Inimigo) {
      this.ultimoDano = agora
      if (vida <= 0) this.derrotarInimigo(alvo)
    }
  }

  // Monstro derrotado pelo grupo: o ouro vai para o ouro ganho, e o XP é dividido na hora entre os permanentes de pé
  // (RF50). Quem passar de nível vê o aviso; o nível novo vale a partir da próxima partida (RF12).
  derrotarInimigo(inimigo) {
    const { xp = 0, ouro = 0 } = inimigo.config
    this.ganhos.ouro += ouro
    this.ganhos.monstros += 1
    const tipo = inimigo.tipo ?? (inimigo.ehBoss ? 'guardiao' : 'outro')
    this.contarParaAMissao(() => {
      this.eventosDaMissao.abates[tipo] = (this.eventosDaMissao.abates[tipo] ?? 0) + 1
    })
    if (ouro > 0) {
      numeroFlutuante(this, inimigo.x, inimigo.y - inimigo.tamanho * 1.1, `+${ouro} ouro`, coresDaArena.ouro, 20)
      tocarEfeito('moeda')
    }
    // Boss (TASK-065): o bônus na pontuação (RF49) e a pequena chance do equipamento especial (RF39)
    if (inimigo.ehBoss) {
      this.ganhos.bonusDeBoss += inimigo.config.bonus
      this.mensagem(`${inimigo.config.nome} derrotado! (+${inimigo.config.bonus} pontos)`, 'nivel')
      const { especial } = inimigo.config
      const item = itemDoCatalogo(especial.item)
      if (item && Math.random() < (this.chanceDoEspecialForcada ?? especial.chance)) {
        this.soltarItem(item, 1, inimigo)
        this.mensagem(`O ${inimigo.config.nome} deixou: ${item.nome}!`, 'nivel')
      }
    }
    // Drops (TASK-064): cada um sorteado pela chance dele; caem no chão e somem se ninguém pegar
    for (const drop of inimigo.config.drops ?? []) {
      const item = itemDoCatalogo(drop.item)
      const [minimo, maximo] = drop.quantidade ?? [1, 1]
      if (!item || Math.random() >= (this.chanceDeDropForcada ?? drop.chance)) continue
      this.soltarItem(item, minimo + Math.floor(Math.random() * (maximo - minimo + 1)), inimigo)
    }
    this.matarInimigo(inimigo)
    this.dividirXp(xp)
  }

  // XP de monstro ou de exploração: dividido entre os permanentes de pé (RF50), com o aviso de quem sobe de nível
  dividirXp(xp) {
    const membros = this.grupo.map((membro) => ({
      classe: membro.classe,
      temporario: membro.membro.temporario,
      caido: membro.caido,
      perdido: membro.perdido,
    }))
    this.ganhos.xpPorClasse = somarXpDoAbate(this.ganhos.xpPorClasse, xp, membros, this.lider.classe).xpDaPartida
    this.avisarNiveis()
  }

  // "Subiu de nível" na hora em que o XP da partida passa de um nível (só dos permanentes, que ganham XP)
  avisarNiveis() {
    for (const membro of this.grupo) {
      if (membro.membro.temporario) continue
      const { classe } = membro
      const nivel = nivelComOXpDaPartida({ nivel: membro.membro.nivel, xp: membro.membro.xp ?? 0 }, this.ganhos.xpPorClasse[classe] ?? 0)
      if (nivel <= (this.niveisAvisados[classe] ?? membro.membro.nivel)) continue
      this.niveisAvisados[classe] = nivel
      this.mensagem(`${nomeDaClasse(classe)} subiu para o nível ${nivel}! (vale na próxima partida)`, 'nivel')
      tocarEfeito('nivel')
      numeroFlutuante(this, membro.x, membro.y - 56, `NÍVEL ${nivel}!`, coresDaArena.nivel, 24)
      particulas(this, membro.x, membro.y, 0xffe14a, 14, 240)
    }
  }

  matarInimigo(inimigo) {
    this.rede?.mobMorreu(inimigo)
    this.navegador.esquecer(inimigo)
    inimigo.morrer()
    this.inimigos = this.inimigos.filter((outro) => outro !== inimigo)
  }

  // ---------- Golpes no grupo ----------

  // O primeiro do grupo, de pé, que o círculo (tiro) ou o retângulo (bote) toca
  membroAtingido(circulo) {
    return this.membrosDePe.find((membro) => circuloTocaRetangulo(circulo, membro.retangulo()))
  }

  membroTocado(retangulo) {
    return this.membrosDePe.find((membro) => retangulosSeTocam(retangulo, membro.retangulo()))
  }

  // O escudo de algum Tanque no caminho do tiro
  escudoQueBloqueia(circulo) {
    return this.grupo.find((membro) => membro.escudo?.bloqueiaTiro(circulo))?.escudo ?? null
  }

  // Golpe corpo a corpo: o escudo do Tanque bloqueia o que vem da frente
  // tipo (ajustes de 14/10): 'golpe' (corpo a corpo: o escudo do Tanque segura se vier pela frente) ou 'area' (o pisão
  // do Boss, explosões: atinge o Tanque normalmente). Golpe forte demais para a Força do Tanque (ajustes na partida,
  // 14/10) rompe o escudo: o Tanque leva o dano inteiro (regras/combate.js, golpeNoEscudo).
  inimigoAcerta(inimigo, membro, dano, forcaDoEmpurrao, tipo = 'golpe') {
    const noEscudo = membro.escudo
      ? golpeNoEscudo({ escudoAtivo: membro.escudo.ativo, tipo, naFrente: membro.escudo.bloqueiaGolpe(inimigo), dano, forca: membro.forca })
      : 'passa'
    if (noEscudo === 'bloqueado') {
      const { x, y } = membro.escudo.retangulo()
      this.mostrarBloqueado(x, y)
      inimigo.empurrar(vetorDeEmpurrao(membro, inimigo, forcaDoEmpurrao), 220)
      return 'bloqueado'
    }
    const resultado = this.membroLevaGolpe(membro, dano, inimigo, forcaDoEmpurrao)
    if (noEscudo === 'rompido' && resultado === 'acertou') this.escudoRompido(membro.escudo)
    return resultado
  }

  // Projétil que bate no escudo de um Tanque: segura até o limite pela Força; acima, rompe e o Tanque leva o dano
  // inteiro. O projétil acaba no escudo nos dois casos.
  projetilNoEscudo(escudo, dano, origem, forcaDoEmpurrao, x, y, atacante = null) {
    if (golpeNoEscudo({ escudoAtivo: escudo.ativo, tipo: 'projetil', naFrente: true, dano, forca: escudo.dono.forca }) !== 'rompido') {
      this.mostrarBloqueado(x, y)
      return
    }
    if (this.membroLevaGolpe(escudo.dono, dano, origem, forcaDoEmpurrao, atacante ?? origem) === 'acertou') this.escudoRompido(escudo)
  }

  // "Escudo rompido!" em cima do escudo, que treme; e o aviso no HUD (a primeira vez que se vê, para entender)
  escudoRompido(escudo) {
    const { x, y } = escudo.retangulo()
    tocarEfeito('bloqueio')
    numeroFlutuante(this, x, y - 26, 'Escudo rompido!', coresDaArena.escudoRompido, 20)
    particulas(this, x, y, 0xffb070, 10, 220)
    escudo.tremer()
    this.mensagem(`Escudo rompido: golpe forte demais para a Força do ${escudo.dono.lider ? 'seu ' : ''}Tanque`, 'alerta')
  }

  // Quem é do grupo leva o golpe (Líder ou aliado). Não leva quem está caído ou imune depois de apanhar;
  // o Líder também não leva esquivando ou com o Invencível ligado. Frágil leva mais; provocando, menos.
  // atacante (Parte 3): quem bateu. A imunidade depois de apanhar vale só contra ele (cercado volta a ser perigoso);
  // a imunidade geral (fimDaImunidade, a da Ressurreição) continua valendo contra todos.
  membroLevaGolpe(membro, dano, origem, forcaDoEmpurrao, atacante = origem) {
    const agora = this.agora
    // Parte 47: na tela do convidado, os golpes dos mobs são só a animação (a vida vem do anfitrião)
    if (this.partida.espelho) return membro.caido ? 'protegido' : 'acertou'
    const protegido =
      membro.caido ||
      agora < membro.fimDaImunidade ||
      imuneContra(membro.imunidades, atacante, agora) ||
      (membro.lider && (this.invencivel || agora < this.fimDaEsquiva))
    if (protegido) return 'protegido'
    let danoFinal = dano
    if (membro.fragil) danoFinal *= 1 + desmaio.danoExtraFragil
    if (membro.provocando) danoFinal *= 1 - (membro.reducaoDaProvocacao ?? combateDeTeste.habilidades.tanque.reducaoDeDano)
    danoFinal *= multiplicadorAtivo(membro.efeitos, 'protecao', agora) // Muralha (Fase 4)
    danoFinal *= 1 - reducaoPelaDefesa(membro.defesa ?? 0) // a defesa do equipamento (Fase 4)
    const { vida, danoFeito } = aplicarDano(membro.vida, danoFinal)
    membro.vida = vida
    membro.piscar()
    numeroFlutuante(this, membro.x, membro.y - membro.tamanho * 0.6, `-${danoFeito}`, membro.lider ? coresDaArena.danoNoLider : '#ffc2c2', membro.lider ? 26 : 20)
    particulas(this, membro.x, membro.y, membro.cor, 8, 200)
    membro.empurrar(vetorDeEmpurrao(origem, membro, forcaDoEmpurrao), personagem.msDeEmpurrao)
    membro.imunidades = registrarImunidade(membro.imunidades, atacante, agora, personagem.msDeImunidade)
    membro.fimDoPiscarDeDano = agora + personagem.msDeImunidade // só o desenho pisca
    this.ultimoDano = agora
    if (membro.lider) {
      tremerTela(this, 90, 0.004)
      tocarEfeito('dano')
    }
    if (vida <= 0) {
      // Parte 37 (o Painel da Administração): quem derrubou por último (o tipo do mob, ou do dono do tiro)
      this.derrubadoPor = atacante?.tipo ?? atacante?.dono?.tipo ?? this.derrubadoPor ?? null
      this.desmaiar(membro)
    }
    return 'acertou'
  }

  // Atalho usado pelo roteiro de testes no navegador
  liderLevaGolpe(dano, origem, forcaDoEmpurrao) {
    return this.membroLevaGolpe(this.lider, dano, origem, forcaDoEmpurrao)
  }

  mostrarBloqueado(x, y) {
    tocarEfeito('bloqueio')
    numeroFlutuante(this, x, y - 22, 'BLOQUEADO', coresDaArena.bloqueado, 22)
    particulas(this, x, y, 0xffffff, 6, 160)
  }

  // ---------- Desmaio e resgate (TASK-044) ----------

  // Sem vida: desmaia e abre os 30 s. Se era o último de pé, é Derrota na hora.
  desmaiar(membro) {
    tocarEfeito('desmaio')
    membro.cair()
    membro.caidoDesde = this.agora
    this.houveDesmaio = true
    this.navegador.esquecer(membro)
    numeroFlutuante(this, membro.x, membro.y - 50, 'DESMAIOU', coresDaArena.danoNoLider, 24)
    this.mensagem(membro.lider ? 'O Líder desmaiou!' : `${nomeDaClasse(membro.classe)} desmaiou`, 'alerta')
    this.verificarFim()
    this.avisarSituacao()
  }

  // A cada quadro, para cada caído: os 30 s, a ajuda de 5 s (área limpa) e a Pedra de Retorno
  atualizarDesmaios(agora, ms) {
    // Parte 45: quem cai, quem levanta e quem a Pedra leva vem do anfitrião; aqui só a contagem em cima de quem caiu
    if (this.partida.espelho) {
      for (const caido of this.grupo.filter((membro) => membro.caido)) caido.mostrarDesmaio({ segundos: segundosRestantes(caido.caidoDesde, agora, prazoParaLevantar), fracaoDaAjuda: 0, ajudando: false, limpa: true })
      return
    }
    for (const caido of this.grupo.filter((membro) => membro.caido)) {
      const segundos = segundosRestantes(caido.caidoDesde, agora, prazoParaLevantar)
      if (segundos === 0) {
        // (Parte 47: na partida online, o Líder de cada um também é levado pela Pedra e a partida continua para os outros)
        if (caido.lider && !this.rede) {
          this.verificarFim()
          return
        }
        this.perder(caido)
        continue
      }
      const limpa = areaLimpa(caido, this.inimigos, desmaio.raioDaAreaLimpa)
      // Com "Aliados ajudam: não" (barra de teste), só o Líder conta como ajudante
      const ajudando = this.grupo.some(
        (membro) =>
          (membro.lider || this.aliadosAjudam) &&
          estaAjudando(membro, caido, { raioDaAjuda: desmaio.raioDaAjuda, velocidadeQuerida: membro.querida }),
      )
      // Só conta o tempo depois do desmaio (o primeiro quadro pode ter começado antes da queda)
      const passou = Math.min(ms, agora - caido.caidoDesde)
      caido.progressoDaAjuda = avancarAjuda(caido.progressoDaAjuda, { temAjudante: ajudando, limpa, ms: passou })
      if (caido.progressoDaAjuda >= msDaAjuda) {
        this.levantar(caido, { vida: vidaAoLevantar(caido.vidaMaxima, vidaAoSerAjudadoPercentual), fimDaFragilidade: agora + desmaio.msDeFragilidade })
        continue
      }
      caido.mostrarDesmaio({ segundos, fracaoDaAjuda: caido.progressoDaAjuda / msDaAjuda, ajudando, limpa })
    }
  }

  // Volta de pé (pela ajuda: pouca vida e frágil; pela Ressurreição: vida cheia, imune e fortalecido)
  levantar(membro, { vida, fimDaFragilidade = 0, fimDaImunidade = 0, fimDoFortalecimento = 0 }) {
    membro.levantar(vida)
    tocarEfeito('levantar')
    membro.fimDaFragilidade = fimDaFragilidade
    membro.fimDaImunidade = Math.max(membro.fimDaImunidade, fimDaImunidade)
    membro.fimDoFortalecimento = fimDoFortalecimento
    numeroFlutuante(this, membro.x, membro.y - 50, 'DE PÉ!', coresDaArena.numeroDeCura, 24)
    particulas(this, membro.x, membro.y, 0x9dff9d, 12, 220)
    this.mensagem(`${membro.lider ? 'O Líder' : nomeDaClasse(membro.classe)} está de pé`, 'bom')
    if (membro.lider && this.assistindo) this.pararDeAssistir() // Parte 47: levantado, volta a jogar normal
    this.avisarSituacao()
  }

  // Sem ajuda em 30 s: a Pedra de Retorno leva o personagem ao Reino. Ele vira perdido e sai do mapa,
  // e o lugar onde caiu fica guardado (a taxa de cada perdido sai da distância até o ponto inicial, RF48).
  perder(membro) {
    // Parte 47: na partida online, o herói de quem joga nesta tela fica (escondido): o jogador assiste ou sai
    if (this.rede && membro.lider) {
      this.perderOLider()
      return
    }
    // (o herói de outro jogador levado pela Pedra é perdido dele, não de quem abriu a partida: não entra na taxa daqui)
    this.perdidos.push({ classe: membro.classe, x: Math.round(membro.x), y: Math.round(membro.y), noDominioDeBoss: this.noDominioDeBoss(membro), daRede: Boolean(membro.pelaRede) })
    if (membro.pelaRede) this.rede?.foraDaPartida(membro.idNaRede)
    this.efeitoDaPedra(membro)
    membro.perdido = true
    membro.escudo?.destruir()
    membro.escudo = null
    this.navegador.esquecer(membro)
    this.grupo = this.grupo.filter((outro) => outro !== membro)
    membro.destruir()
    this.verificarFim()
    this.avisarSituacao()
  }

  // A luz azul da Pedra de Retorno levando alguém
  efeitoDaPedra(membro) {
    const brilho = this.add.circle(membro.x, membro.y, membro.tamanho, 0x9fd8ff, 0.7).setDepth(camadas.textos - 4)
    this.tweens.add({ targets: brilho, scale: 2.5, alpha: 0, duration: 500, onComplete: () => brilho.destroy() })
    particulas(this, membro.x, membro.y, 0x9fd8ff, 20, 260)
    numeroFlutuante(this, membro.x, membro.y - 50, 'PERDIDO', '#9fd8ff', 24)
    this.mensagem(membro.lider ? 'Você foi levado pela Pedra de Retorno' : `${nomeDaClasse(membro.classe)} foi levado pela Pedra de Retorno: perdido`, 'perdido')
    tocarEfeito('perdido')
  }

  // Parte 47: na partida online, a Pedra levou o herói de quem joga nesta tela. Ele vira perdido (a taxa de perdido no
  // fim dele, onde caiu) e sai do mapa, mas o objeto fica escondido (a câmera, o teclado e o HUD continuam olhando para
  // ele): o jogador assiste até o fim ou sai com a parte dele. Os outros jogadores continuam a partida.
  perderOLider() {
    const lider = this.lider
    if (lider.perdidoNaRede) return
    this.perdidos.push({ classe: lider.classe, x: Math.round(lider.x), y: Math.round(lider.y), noDominioDeBoss: this.noDominioDeBoss(lider) })
    this.efeitoDaPedra(lider)
    lider.perdidoNaRede = true
    lider.caido = true
    lider.escudo?.destruir()
    lider.escudo = null
    lider.definirVisivel(false)
    lider.barra.definirVisivel(false)
    lider.barraDeMana.definirVisivel(false)
    lider.textoDoDesmaio.setVisible(false)
    lider.anelDaAjuda.clear()
    lider.mira.setVisible(false)
    lider.marca.setVisible(false)
    if (lider.corpo.body) {
      lider.corpo.body.setVelocity(0, 0)
      lider.corpo.body.enable = false
    }
    this.navegador.esquecer(lider)
    this.grupo = this.grupo.filter((outro) => outro !== lider)
    this.rede?.foraDaPartida(lider.idNaRede)
    this.verificarFim()
    this.avisarSituacao()
  }

  // ---------- Parte 47: assistir (a câmera segue outro jogador; Tab ou as setas trocam) ----------
  candidatosParaAssistir() {
    const outros = this.grupo.filter((membro) => membro !== this.lider)
    const jogadores = outros.filter((membro) => membro.controlado)
    return (jogadores.length > 0 ? jogadores : outros).map((membro) => ({ id: membro.idNaRede, caido: membro.caido, membro }))
  }

  assistir(passo = 1) {
    const candidatos = this.candidatosParaAssistir()
    const id = proximoParaAssistir(candidatos, this.assistindo?.idNaRede ?? null, passo)
    const alvo = candidatos.find((c) => c.id === id)?.membro
    if (!alvo) {
      this.pararDeAssistir()
      return
    }
    this.assistindo = alvo
    if (this.mapa.comCamera) this.cameras.main.startFollow(alvo.corpo, true, mundo.camera.suavidade, mundo.camera.suavidade)
    this.avisarSituacao()
  }

  pararDeAssistir() {
    this.assistindo = null
    if (this.mapa.comCamera) this.cameras.main.startFollow(this.lider.corpo, true, mundo.camera.suavidade, mundo.camera.suavidade)
    this.avisarSituacao()
  }

  // quem eu assistia saiu da partida (a Pedra levou ou saiu com a parte): passa para o próximo
  conferirQuemAssisto() {
    if (this.assistindo && !this.grupo.includes(this.assistindo)) this.assistir(1)
  }

  // "Sair com a minha parte" (o botão de quem desmaiou ou foi levado). O anfitrião, saindo, acaba a partida para todos
  // (o retorno forçado: cada um recebe a sua parte; quem estava de pé não paga taxa de perdido). O convidado pede a
  // parte dele ao anfitrião e acaba só a partida dele (redeNaCena), como um Líder que não foi levantado.
  sairComAParte() {
    if (!this.rede) return
    this.terminar({ como: 'liderNaoLevantado', motivo: this.rede.papel === 'anfitriao' ? 'Quem abriu a partida saiu: a partida acabou para todos.' : 'Você saiu da partida com a sua parte.' })
  }

  // Todos caídos → Derrota; Líder caído há 30 s → Retorno forçado (regras/desmaio.js).
  // Vale também durante a fuga: se todos caem antes dos 5 s, é Derrota (RF46).
  verificarFim() {
    if (this.partida.espelho) return // Parte 45: o fim do convidado vem do anfitrião
    // Parte 47: na partida online, acaba quando todos caíram ou quando não sobrou nenhum jogador (a Pedra levou todos)
    const fim = this.rede ? fimDaPartidaOnline(this.grupo) : fimPorDesmaio(this.grupo, this.agora, prazoParaLevantar)
    if (fim) this.terminar({ como: fim.como, motivo: fim.motivo })
  }

  // Fim da partida: manda para o React tudo o que as regras da etapa 4 precisam (o React faz as contas e salva).
  // como: 'retornoNormal' (Q), 'fuga' (F), 'liderNaoLevantado' ou 'todosDesmaiaram'. resultado e motivo: só os
  // botões de teste forçam. Posições em px da arena; quem está caído agora conta como perdido (RF48).
  terminar({ como, resultado, motivo }) {
    if (this.terminou) return
    this.terminou = true
    for (const membro of this.grupo) membro.corpo.body?.setVelocity(0, 0)
    for (const inimigo of this.inimigos) inimigo.corpo.body?.setVelocity(0, 0)
    const lugar = (membro) => ({ classe: membro.classe, x: Math.round(membro.x), y: Math.round(membro.y), noDominioDeBoss: this.noDominioDeBoss(membro) })
    const fimDaPartida = {
      como,
      resultado,
      motivo,
      houveDesmaio: this.houveDesmaio,
      // Parte 37: onde a partida acabou (a região do Líder) e o mob que derrubou alguém por último (o Painel)
      regiaoDoFim: this.regiaoDoLider?.id ?? null,
      derrubadoPor: this.derrubadoPor ?? null,
      // (Parte 47: na partida online, só os heróis desta tela: o de outro jogador é perdido dele)
      perdidos: this.perdidos.filter((perdido) => !perdido.daRede),
      caidosNoFim: this.grupo.filter((membro) => membro.caido && !membro.pelaRede).map(lugar),
      lider: lugar(this.lider),
      // A taxa conta do ponto inicial do bioma até a borda do mapa (RF48)
      inicio: { ...this.mapa.inicio },
      distanciaAteABorda: this.mapa.distanciaAteABorda,
      ouroGanho: this.ganhos.ouro,
      monstros: this.ganhos.monstros,
      recursos: this.ganhos.recursos, // recursos coletados, para a pontuação (RF49)
      bonusDeBoss: this.ganhos.bonusDeBoss, // Boss derrotado (RF49)
      // A mochila da partida: vai para a Mochila do Reino em todos os resultados (RF50); "coletados" é só o que se pegou
      // nesta partida (o Resumo mostra), sem o que veio da Mochila do Reino
      itens: this.mochila.itens.map((item) => ({ id: item.id, quantidade: item.quantidade })),
      coletados: Object.entries(this.ganhos.coletados).map(([id, quantidade]) => ({ id, quantidade })),
      // O que conta para a missão ativa (Fase 4): entra no save no fim, como o resto (RF12)
      eventos: { abates: { ...this.eventosDaMissao.abates }, coletados: { ...this.ganhos.coletados }, areasVisitadas: [...this.eventosDaMissao.areasVisitadas] },
      xpPorClasse: { ...this.ganhos.xpPorClasse },
      // O mapa descoberto (Fase 3): entra no save no fim, em qualquer resultado (RF50)
      descobertas: this.exploracao && {
        bioma: this.mapa.id,
        mapa: this.mapa.versaoDoMapa ?? null,
        nevoa: codificarNevoa(this.exploracao.nevoa.bits),
        rastro: codificarNevoa(this.exploracao.rastro.bits),
        areas: [...this.exploracao.conhecidas],
        areasNovas: [...this.exploracao.novas],
        regioes: [...this.exploracao.regioes],
        xpDeExploracao: this.exploracao.xp,
      },
      segundosAtivos: Math.floor(this.msAtivos / 1000),
      segundosTotais: Math.floor(this.agora / 1000),
    }
    // Parte 45: na partida online, o anfitrião manda a parte de cada um e fica com a dele
    this.ponte.avisar('fimDaPartida', this.rede ? this.rede.aoTerminar(fimDaPartida) : fimDaPartida)
  }

  // Parte 45: o convidado saiu da partida online; o herói dele (do save dele) sai junto
  removerDoGrupo(membro) {
    this.navegador.esquecer?.(membro)
    membro.destruir()
    this.grupo = this.grupo.filter((outro) => outro !== membro)
  }

  // Parte 45: o mob longe de todos os jogadores sai da tela do convidado (o anfitrião não manda mais ele)
  removerMobDaRede(inimigo) {
    this.navegador.esquecer?.(inimigo)
    inimigo.destruir()
    this.inimigos = this.inimigos.filter((outro) => outro !== inimigo)
  }

  // ---------- Em combate, retorno com Q e fuga com F (TASK-040, TASK-041) ----------

  // A cada quadro: em combate (dano nos últimos 5 s ou mob perseguindo), tempo ativo e as contagens do Q e da fuga
  atualizarAndamento(agora, ms) {
    const perseguidores = this.inimigos.filter((inimigo) => !inimigo.morto && inimigo.perseguindo).length
    this.emCombate = estaEmCombate({ agora, ultimoDano: this.ultimoDano, perseguidores }, msDeCombate)
    this.msAtivos = somarTempoAtivo(this.msAtivos, { agora, ultimoDano: this.ultimoDano, ms }, msDeCombate)

    // Retorno normal: em combate volta a 15 s e espera; fora dele, corre
    const antes = this.retorno
    const retorno = avancarRetorno(this.retorno, { emCombate: this.emCombate, ms }, msDoRetorno)
    this.retorno = retorno.retorno
    if (antes && !antes.interrompido && this.retorno?.interrompido) this.mensagem('Em combate: o retorno voltou a 15 s', 'alerta')
    this.avisarAndamento()
    if (retorno.terminou) {
      this.terminar({ como: 'retornoNormal' })
      return
    }

    // Fuga: corre até em combate; se o Líder cair, continua (o fim por desmaio vem antes, em atualizarDesmaios)
    const fuga = avancarFuga(this.fuga, ms)
    this.fuga = fuga.fuga
    if (fuga.terminou) this.terminar({ como: 'fuga' })
  }

  // O React precisa saber na hora (não 8 vezes por segundo) quando o grupo entra ou sai de combate: o Esc depende disso
  avisarAndamento() {
    const andamento = { emCombate: this.emCombate, retornando: Boolean(this.retorno), fugindo: Boolean(this.fuga) }
    const chave = JSON.stringify(andamento)
    if (chave === this.andamentoAvisado) return
    this.andamentoAvisado = chave
    this.ponte.avisar('andamento', andamento)
  }

  // Tecla Q: começa a contagem de 15 s fora de combate; Q de novo cancela (RF45).
  // "soComecar" (Voltar ao Reino da pausa): nunca cancela uma contagem que já está correndo.
  alternarRetorno(soComecar = false) {
    if (soComecar && this.retorno) return
    const { retorno, aviso } = alternarRetorno(this.retorno, { emCombate: this.emCombate, fugindo: Boolean(this.fuga) }, msDoRetorno)
    this.retorno = retorno
    if (aviso === 'cancelado') this.mensagem('Retorno ao Reino cancelado', 'aviso')
    if (aviso === 'emCombate') this.mensagem('Em combate: não dá para voltar ao Reino agora', 'alerta')
    this.avisarAndamento()
  }

  // Fuga confirmada (o segundo F): 5 s, mesmo em combate. Uma por partida; o retorno com Q para (RF46).
  fugir() {
    if (this.fuga) return
    this.fuga = comecarFuga(this.fuga, msDaFuga)
    this.retorno = null
    this.mensagem('A Pedra de Retorno vai levar o grupo ao Reino', 'alerta')
    tocarEfeito('fuga')
    particulas(this, this.lider.x, this.lider.y, 0x9fd8ff, 16, 240)
    this.avisarAndamento()
  }

  // A teia da Aranha-Mãe (Parte 6c): prende quem levou o tiro por "ms" (não anda nem esquiva), com a teia desenhada em
  // cima dele e o aviso. Quem já está preso não tem o tempo aumentado (não dá para prender para sempre).
  prender(membro, ms) {
    const agora = this.agora
    if (membro.caido || membro.presoAte > agora) return
    membro.presoAte = agora + ms
    numeroFlutuante(this, membro.x, membro.y - membro.tamanho, 'PRESO!', '#e8e0f0', 22)
    if (membro.lider) this.mensagem('Preso na teia! Espere soltar', 'alerta')
    if (!this.textures.exists('teia')) {
      const desenho = this.make.graphics({}, false)
      desenho.lineStyle(2, 0xffffff, 0.9)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        desenho.lineBetween(32, 32, 32 + Math.cos(a) * 30, 32 + Math.sin(a) * 30)
      }
      for (const r of [10, 19, 28]) desenho.strokeCircle(32, 32, r)
      desenho.generateTexture('teia', 64, 64)
      desenho.destroy()
    }
    this.teias ??= []
    this.teias.push({ membro, imagem: this.add.image(membro.x, membro.y, 'teia').setDisplaySize(membro.tamanho * 1.5, membro.tamanho * 1.5).setAlpha(0.85).setDepth(membro.y + 50) })
  }

  // A teia acompanha quem está preso e some quando ele solta (ou cai)
  atualizarTeias(agora) {
    if (!this.teias?.length) return
    this.teias = this.teias.filter(({ membro, imagem }) => {
      if (membro.caido || !(membro.presoAte > agora)) {
        imagem.destroy()
        return false
      }
      imagem.setPosition(membro.x, membro.y).setDepth(membro.y + 50)
      return true
    })
  }

  // Mensagem curta no HUD (crítico, nível, desmaio, perdido, retorno...). O React mostra e tira depois de 2,5 s.
  mensagem(texto, tipo = 'aviso') {
    this.ponte.avisar('mensagem', { texto, tipo })
  }

  // Quem vai ajudar quem (o Sacerdote primeiro; o Líder caído primeiro), para a IA dos aliados.
  // Com "Aliados ajudam: não" na barra de teste, ninguém vai (para ver os 30 s inteiros).
  tarefasDeAjuda(dePe) {
    const caidos = this.grupo.filter((membro) => membro.caido)
    if (caidos.length === 0 || !this.aliadosAjudam) return new Map()
    const pares = escolherAjudantes(
      caidos.map((caido) => ({ id: caido, x: caido.x, y: caido.y, lider: caido.lider, caidoDesde: caido.caidoDesde })),
      dePe.map((aliado) => ({ id: aliado, x: aliado.x, y: aliado.y, classe: aliado.classe })),
    )
    return new Map(pares.map(({ ajudante, caido }) => [ajudante, caido]))
  }

  // ---------- Barra de teste (comandos do React) ----------

  // Missão ativa (Fase 4, TASK-078): o que conta para ela vai para eventosDaMissao; se o progresso subiu, o HUD avisa
  eventosParaAMissao() {
    return { ...this.eventosDaMissao, coletados: this.ganhos.coletados }
  }

  contarParaAMissao(registrar) {
    const missao = this.partida.missao
    const antes = missao ? avancarComEventos(missao, this.eventosParaAMissao()).progresso : 0
    registrar()
    const aviso = missao && avisoDaMissao(missao, antes, this.eventosParaAMissao())
    if (aviso) this.mensagem(aviso, 'bom')
  }

  // Usa um item da mochila da partida no Líder (em = 'lider') ou no aliado de pé que mais precisa dele (em = 'aliado').
  // A regra (regras/itensNaPartida.js) diz o que muda; quando não dá (desmaiado, vida cheia), nada é gasto.
  usarItem(id, em) {
    const pilha = this.mochila.itens.find((item) => item.id === id)
    const item = itemDoCatalogo(id)
    if (!pilha || !item) return
    const alvo = em === 'aliado' ? aliadoQueMaisPrecisa(this.aliados, item, this.lider) : this.lider
    if (!alvo) {
      this.mensagem('Nenhum aliado de pé para usar o item', 'aviso')
      return
    }
    const resultado = usarItemEm(item, alvo, this.agora)
    if (!resultado.ok) {
      this.mensagem(resultado.texto, 'aviso')
      return
    }
    const { vida, mana, efeito } = resultado.mudancas
    if (vida !== undefined) alvo.vida = vida
    if (mana !== undefined) alvo.mana = mana
    if (efeito) alvo.efeitos = { ...alvo.efeitos, [efeito.tipo]: efeito }
    pilha.quantidade -= 1
    if (pilha.quantidade <= 0) this.mochila.itens = this.mochila.itens.filter((outro) => outro !== pilha)
    numeroFlutuante(this, alvo.x, alvo.y - 44, resultado.texto, vida !== undefined ? '#7dff9a' : '#8fd3ff', 18)
    this.mensagem(`${item.nome} em ${alvo === this.lider ? 'você' : nomeDaClasse(alvo.classe)}: ${resultado.texto}`, 'aviso')
  }

  // Descartar da mochila da partida (ajustes de 14/10): a quantidade sai da mochila e cai no chão perto do Líder como item
  // dropado (some em 30 s). Pegar de novo não conta outra vez para a missão nem para os recursos.
  descartarItem(id, quantidade) {
    const item = itemDoCatalogo(id)
    const resultado = descartarDaMochilaDaPartida(this.mochila.itens, id, quantidade)
    if (!item || !resultado.ok) return
    this.mochila.itens = resultado.itens
    this.soltarItem(item, resultado.quantidade, this.lider, itemDescartado(this.agora))
    this.mensagem(`Você descartou ${resultado.quantidade} ${item.nome} · no chão por ${Math.round(mundo.coleta.msDoItemDropado / 1000)} s`, 'aviso')
  }

  executarComando(comando) {
    if (this.terminou) return
    // Teclas e pedidos do jogo (não são de teste): Q, Voltar ao Reino da pausa e a fuga confirmada
    if (comando.tipo === 'alternarRetorno') this.alternarRetorno()
    if (comando.tipo === 'comecarRetorno') this.alternarRetorno(true)
    if (comando.tipo === 'fugir') this.fugir()
    // Mochila da partida (Fase 4, TASK-047; ajustes da partida, 14/10): Tab abre no meio da tela, sem pausar; o Líder
    // fica parado (o arco que ele puxava desarma, sem atirar). E usa no Líder e R no aliado que mais precisa.
    if (comando.tipo === 'mochilaAberta') {
      this.mochilaAberta = Boolean(comando.aberta)
      if (this.mochilaAberta) this.lider.puxando = null
    }
    if (comando.tipo === 'usarItem') this.usarItem(comando.id, comando.em)
    if (comando.tipo === 'descartarItem') this.descartarItem(comando.id, comando.quantidade)
    if (comando.tipo === 'toque') this.receberToque(comando)
    // Parte 47: quem desmaiou na partida online assiste os outros jogadores ou sai com a parte dele
    if (comando.tipo === 'assistir') this.assistir(comando.passo ?? 1)
    if (comando.tipo === 'pararDeAssistir') this.pararDeAssistir()
    if (comando.tipo === 'sairComAParte') this.sairComAParte()
    // Barra de teste: só no npm run dev (no jogo publicado a faixa mostra só as teclas e nenhum comando de teste vale)
    if (this.ferramentasDeDev) this.comandoDeTeste(comando)
    if (this.terminou) return
    this.avisarSituacao()
  }

  comandoDeTeste(comando) {
    if (comando.tipo === 'forcarFim') this.forcarFim(comando.resultado)
    if (comando.tipo === 'testarFoco') this.testarFoco()
    // Mexem no que a partida ganhou (que só vai para o save no fim, pelo caminho normal)
    if (comando.tipo === 'subirNivel') this.subirNivelDeTeste()
    if (comando.tipo === 'ganharOuro') this.ganhos.ouro += testes.ouroDoBotao
    if (comando.tipo === 'trocarClasse') this.trocarClasse(comando.classe)
    if (comando.tipo === 'encherGrupo') this.encherGrupo()
    if (comando.tipo === 'criarInimigo') this.criarInimigoLonge(comando.inimigo)
    if (comando.tipo === 'juntarTodos') this.juntarTodos()
    // Opções de desenvolvedor (RF61): o arquivo delas só carrega no npm run dev (jogo/opcoesDeDev.js)
    if (comando.tipo === 'superVelocidade') this.opcoesDeDev?.trocarSuperVelocidade(comando.multiplicador)
    if (comando.tipo === 'alternarTeleporte' && this.ferramentasDeDev) this.teleporteLigado = !this.teleporteLigado
    if (comando.tipo === 'teletransportar' && this.teleporteLigado) this.opcoesDeDev?.teletransportar(comando.ponto)
    if (comando.tipo === 'recarregarHabilidades') this.recarregarHabilidades()
    if (comando.tipo === 'alternarInvencivel') this.invencivel = !this.invencivel
    // (Parte 47: na partida online, no anfitrião, derruba primeiro o herói de outro jogador, para testar o desmaio dele)
    if (comando.tipo === 'derrubarAliado') {
      const outroJogador = this.rede && !this.partida.espelho ? this.grupo.find((m) => m.pelaRede && m.controlado && !m.caido) : null
      this.derrubar(outroJogador ?? this.aliados.find((aliado) => !aliado.caido))
    }
    if (comando.tipo === 'derrubarLider') this.derrubar(this.lider)
    if (comando.tipo === 'alternarAjuda') this.aliadosAjudam = !this.aliadosAjudam
    if (comando.tipo === 'trocarIA') this.trocarIA(comando.nivel)
    if (comando.tipo === 'encherMochila') this.encherMochila()
    if (comando.tipo === 'piorCenario') this.piorCenario()
    if (comando.tipo === 'alternarDropEspecial') this.chanceDoEspecialForcada = this.chanceDoEspecialForcada === 1 ? undefined : 1
  }

  // TEST-005 (só no npm run dev): o pior cenário do beta, para medir o FPS. Grupo de 5 no meio da região Difícil (a com
  // mais mobs) e todos os mobs vivos dela acordados em volta, perseguindo. O FPS aparece na barra de teste.
  piorCenario() {
    if (!this.mapa.comCamera) return
    const regiao = this.mapa.regioes.find((uma) => uma.id === 'dificil')
    const centro = this.lugarLivre(this.lider.tamanho, { x: (regiao.x0 + regiao.x1) / 2, y: (regiao.y0 + regiao.y1) / 2 }, this.lider, 8, false)
    this.lider.colocarEm(centro.x, centro.y)
    this.cameras.main.centerOn(centro.x, centro.y)
    this.encherGrupo()
    this.aliados.forEach((aliado, indice) => {
      const vaga = vagaNaFormacao(indice, this.aliados.length, raioDaFormacao)
      const lugar = this.lugarLivre(aliado.tamanho, { x: centro.x + vaga.x, y: centro.y + vaga.y }, aliado)
      aliado.colocarEm(lugar.x, lugar.y)
    })
    const daRegiao = this.inimigos.filter((inimigo) => inimigo.regiao === 'dificil' && !inimigo.morto)
    daRegiao.forEach((inimigo, indice) => {
      const angulo = (indice / daRegiao.length) * Math.PI * 2
      const distancia = 450 + (indice % 3) * 120
      const lugar = this.lugarLivre(inimigo.tamanho, { x: centro.x + Math.cos(angulo) * distancia, y: centro.y + Math.sin(angulo) * distancia }, inimigo, mundo.nascimento.folga)
      inimigo.colocarEm(lugar.x, lugar.y)
      inimigo.casaFixa = { x: lugar.x, y: lugar.y }
      inimigo.casa = { x: lugar.x, y: lugar.y }
      inimigo.dormindo = false
      inimigo.voltandoAte = 0
      inimigo.provocadoAte = this.agora + 120000 // persegue o grupo o tempo todo (até o cervo)
    })
    this.mensagem(`Teste: pior cenário (grupo de ${this.grupo.length} e ${daRegiao.length} mobs da Difícil)`, 'aviso')
  }

  // Teste da mochila cheia (só no npm run dev): enche com madeira até não caber mais nada de peso 1
  encherMochila() {
    const madeira = itemDoCatalogo('madeira')
    const livre = this.mochila.capacidade - pesoTotal(this.mochila.itens)
    const quantas = Math.floor(livre / madeira.peso)
    if (quantas > 0) this.mochila.itens = guardarNaMochila(this.mochila.itens, { id: madeira.id, peso: madeira.peso, quantidade: quantas }, this.mochila.capacidade).itens
    const resto = this.mochila.capacidade - pesoTotal(this.mochila.itens)
    if (resto > 0) this.mochila.itens = guardarNaMochila(this.mochila.itens, { id: 'cogumelo', peso: 1, quantidade: resto }, this.mochila.capacidade).itens
    this.mensagem('Teste: mochila cheia', 'aviso')
  }

  // Os 4 botões de resultado: acabam a partida já, com os números reais dela e o resultado pedido
  // (a taxa segue o jeito de cada um: Grande Vitória e Vitória pelos perdidos, Retorno forçado como fuga,
  // Derrota como todos desmaiam)
  forcarFim(resultado) {
    const como = comoPeloResultado[resultado]
    this.terminar({ como, resultado, motivo: `${motivosDoFim[como]} (botão de teste)` })
  }

  // Botão "Subir nível" (só no npm run dev): cada permanente de pé ganha, na partida, o XP que falta para o próximo
  // nível. O aviso aparece na hora, e o nível novo vai para o save no fim, como o XP de um monstro.
  subirNivelDeTeste() {
    for (const membro of this.grupo) {
      if (membro.membro.temporario || membro.caido) continue
      const ganho = this.ganhos.xpPorClasse[membro.classe] ?? 0
      const falta = xpParaOProximoNivel({ nivel: membro.membro.nivel, xp: membro.membro.xp ?? 0 }, ganho)
      this.ganhos.xpPorClasse = { ...this.ganhos.xpPorClasse, [membro.classe]: ganho + falta }
    }
    this.avisarNiveis()
  }

  // Situação de teste do momento de foco (pendência da 5b.1): IA avançada para todos, grupo cheio, Líder com 25% da
  // vida (presa assim por 20 s, para a cura do Sacerdote não acabar com o foco) e Invencível, e 3 mobs perto.
  // A barra de teste mostra quantas decisões os aliados tomaram em foco e quantas foram erradas.
  testarFoco() {
    const { foco } = testes
    if (this.lider.caido) return
    this.trocarIA('avancada')
    this.encherGrupo()
    this.invencivel = true
    this.vidaPresaAte = this.agora + foco.msPreso
    this.lider.vida = Math.max(1, Math.floor(this.lider.vidaMaxima * foco.vidaDoLider))
    this.contagemDoFoco = { decisoes: 0, erros: 0 }
    for (let i = 0; i < foco.mobs; i++) {
      const angulo = ((i - (foco.mobs - 1) / 2) * Math.PI) / 5
      const ponto = { x: this.lider.x + Math.cos(angulo) * foco.distancia, y: this.lider.y + Math.sin(angulo) * foco.distancia }
      const inimigo = this.criarInimigo('mobVermelho', ponto)
      particulas(this, inimigo.x, inimigo.y, inimigo.cor, 12, 200)
    }
    this.mensagem('Teste do foco: IA avançada, Líder com 25% da vida por 20 s', 'aviso')
  }

  // Durante o teste do foco, a vida do Líder não passa de 25%
  prenderVidaDoTesteDoFoco(agora) {
    if (agora >= this.vidaPresaAte || this.lider.caido) return
    this.lider.vida = Math.min(this.lider.vida, Math.max(1, Math.floor(this.lider.vidaMaxima * testes.foco.vidaDoLider)))
  }

  // Seletor da barra de teste: pelo nível de cada um → básica → média → avançada → pelo nível...
  // (ou direto num nível, quando o comando diz qual)
  trocarIA(nivel) {
    const opcoes = [null, ...idsDosNiveisDaIA]
    this.iaForcada = nivel !== undefined ? nivel : opcoes[(opcoes.indexOf(this.iaForcada) + 1) % opcoes.length]
    for (const aliado of this.aliados) {
      aliado.ia.proximaDecisao = 0
      aliado.ia.parado = false
    }
  }

  // Teste do desmaio: tira toda a vida de quem está de pé (passa por cima do Invencível)
  derrubar(membro) {
    if (!membro || membro.caido) return
    membro.vida = 0
    membro.piscar()
    this.desmaiar(membro)
  }

  // O Líder continua sendo o mesmo quadrado; se um aliado já era da classe nova, ele fica com a antiga.
  // Ninguém muda de lugar, então ninguém fica em cima de ninguém.
  trocarClasse(classe) {
    const lider = this.lider
    if (lider.caido || lider.classe === classe) return
    const classeAntiga = lider.classe
    const novos = trocarClasseDoLider(
      this.grupo.map((membro) => membro.membro),
      classe,
    )
    for (const aliado of this.aliados) {
      if (aliado.classe === classe) aliado.definirMembro(novos.find((membro) => !membro.lider && membro.classe === classeAntiga))
    }
    lider.definirMembro(novos.find((membro) => membro.lider))
    this.prepararEscudos()
    particulas(this, lider.x, lider.y, lider.cor, 12, 200)
  }

  // Um aliado de cada classe que falta, só na memória da partida (o save não muda).
  // Cada um nasce num lugar livre perto da vaga dele em volta do Líder.
  encherGrupo() {
    const faltam = classesQueFaltam([...this.grupo.map((membro) => membro.membro), ...this.perdidos])
    const total = this.aliados.length + faltam.length
    for (const classe of faltam) {
      const vaga = vagaNaFormacao(this.aliados.length, total, raioDaFormacao)
      const lugar = this.lugarLivre(personagem.tamanho, { x: this.lider.x + vaga.x, y: this.lider.y + vaga.y })
      const novo = new Personagem(this, membroDeTeste(classe), lugar.x, lugar.y)
      this.corposDoGrupo.add(novo.corpo)
      this.grupo.push(novo)
      particulas(this, novo.x, novo.y, novo.cor, 10, 180)
    }
    this.prepararEscudos()
  }

  // Teste da separação: põe os aliados e os inimigos no mesmo ponto do Líder.
  // A zona em volta de cada um afasta todos aos poucos.
  juntarTodos() {
    const ponto = { x: this.lider.x, y: this.lider.y }
    const separandoAte = this.agora + 2000
    this.lider.separandoAte = separandoAte
    for (const entidade of [...this.aliados, ...this.inimigos]) {
      entidade.colocarEm(ponto.x, ponto.y)
      entidade.separandoAte = separandoAte
      this.navegador.esquecer(entidade)
    }
    particulas(this, ponto.x, ponto.y, 0xffffff, 14, 220)
  }

  // Teste das habilidades: mana cheia e nenhuma recarga para todo o grupo (a Ressurreição demora 3 min)
  recarregarHabilidades() {
    for (const membro of this.grupo) {
      membro.mana = membro.manaMaxima
      membro.ultimoUsoDaHabilidade = [null, null, null]
      particulas(this, membro.x, membro.y, 0x5ab4ff, 8, 160)
    }
  }

  // Aparece no ponto de surgimento mais longe do Líder
  criarInimigoLonge(tipo) {
    const distancia = (ponto) => Math.hypot(ponto.x - this.lider.x, ponto.y - this.lider.y)
    // Na Floresta, perto da borda da tela, na direção da mira (Parte 29: dentro do ALCANCE_VISAO, aparece na tela)
    const longe = ALCANCE_VISAO * 0.9
    const pontos = this.mapa.pontosDeSurgimento ?? [
      { x: this.lider.x + Math.cos(this.anguloDaMira) * longe, y: this.lider.y + Math.sin(this.anguloDaMira) * longe },
    ]
    const ponto = pontos.reduce((maisLonge, outro) => (distancia(outro) > distancia(maisLonge) ? outro : maisLonge))
    const inimigo = this.criarInimigo(tipo, ponto)
    particulas(this, inimigo.x, inimigo.y, inimigo.cor, 12, 200)
  }

  // Parte 35 (desempenho): o chão (tudo o que fica abaixo das sombras: os tiles, as manchas, os enfeites, a água, as
  // cachoeiras; as camadas até camadas.borda) vai para uma camada própria. Os personagens mudam de profundidade a cada
  // quadro (para ficar na frente ou atrás das árvores), e o Phaser reordenava a lista inteira da cena (mais de 35 mil
  // objetos na Floresta); agora reordena só o que fica em cima do chão. A ordem do desenho continua a mesma: dentro da
  // camada, cada peça mantém a profundidade dela, e a camada inteira fica embaixo das sombras.
  organizarDesenho() {
    this.camadaDoChao = this.add.layer().setDepth(camadas.borda)
    const doChao = this.children.list.filter((objeto) => objeto !== this.camadaDoChao && objeto.depth <= camadas.borda)
    this.camadaDoChao.add(doChao)
  }

  definirPausa(pausado) {
    if (pausado) this.scene.pause()
    else this.scene.resume()
  }

  avisarSituacao() {
    if (this.terminou) return
    const agora = this.agora
    const lider = this.lider
    const recargaDe = (membro, indice) => {
      const habilidade = membro.habilidades[indice]
      if (!habilidade) return null
      return {
        id: habilidade.id,
        nome: habilidade.nome,
        custo: habilidade.custoDeMana,
        recarga: fracaoDaRecarga(agora, membro.ultimoUsoDaHabilidade[indice], habilidade.recargaMs),
        semMana: membro.mana < habilidade.custoDeMana,
      }
    }
    this.ponte.avisar('situacao', {
      classe: lider.classe,
      vida: lider.vida,
      vidaMaxima: lider.vidaMaxima,
      mana: Math.floor(lider.mana),
      manaMaxima: lider.manaMaxima,
      caido: lider.caido,
      segundosParaLevantar: lider.caido ? segundosRestantes(lider.caidoDesde, agora, prazoParaLevantar) : null,
      recargaDoAtaque: fracaoDaRecarga(agora, lider.ultimoAtaque, msDeRecargaDoAtaque(lider, ataques[lider.classe].recargaMs)),
      cargaDoArco: lider.puxando ? cargaAtual(lider, agora) : null, // o arco do Arqueiro puxando (ajustes de 14/10)
      recargaDaEsquiva: fracaoDaRecarga(agora, this.ultimaEsquiva, esquiva.recargaMs),
      habilidades: lider.habilidades.map((_, indice) => recargaDe(lider, indice)),
      // (Parte 45: na partida online, o HUD mostra também os heróis dos outros jogadores)
      aliados: (this.rede ? this.grupo.filter((membro) => !membro.lider) : this.aliados).map((aliado) => ({
        classe: aliado.classe,
        vida: aliado.vida,
        vidaMaxima: aliado.vidaMaxima,
        caido: aliado.caido,
        segundosParaLevantar: aliado.caido ? segundosRestantes(aliado.caidoDesde, agora, prazoParaLevantar) : null,
        fragil: aliado.fragil,
        ia: this.perfilDaIA(aliado).id,
      })),
      perdidos: this.perdidos.filter((perdido) => !perdido.daRede).map((perdido) => perdido.classe),
      houveDesmaio: this.houveDesmaio,
      // Parte 47: na partida online, quem desmaiou (a contagem, assistir, sair com a parte e a prévia dela)
      online: this.rede ? this.rede.situacaoParaOHud() : null,
      invencivel: this.invencivel,
      superVelocidade: this.ferramentasDeDev ? this.superVelocidade : 1,
      teleporte: Boolean(this.ferramentasDeDev && this.teleporteLigado),
      aliadosAjudam: this.aliadosAjudam,
      iaForcada: this.iaForcada,
      // O foco só existe na IA avançada: o HUD mostra "Foco!" quando algum aliado de pé está nela
      emFoco: this.focoAte > agora && this.aliados.some((aliado) => !aliado.caido && this.perfilDaIA(aliado).id === 'avancada'),
      contagemDoFoco: { ...this.contagemDoFoco },
      // Andamento e números da partida (5c)
      tempo: Math.floor(agora / 1000),
      pontuacao: pontuacaoBase({
        monstros: this.ganhos.monstros,
        ouroGanho: this.ganhos.ouro,
        recursos: this.ganhos.recursos,
        bonusDeBoss: this.ganhos.bonusDeBoss,
        segundosAtivos: Math.floor(this.msAtivos / 1000),
      }),
      // A barra grande do Boss (TASK-065): aparece quando ele persegue o grupo ou o Líder está no domínio dele
      boss:
        this.boss && !this.boss.morto && (this.boss.perseguindo || this.noDominioDeBoss(lider))
          ? { nome: this.boss.config.nome, vida: Math.max(0, Math.round(this.boss.vida)), vidaMaxima: this.boss.vidaMaxima }
          : null,
      ouroGanho: this.ganhos.ouro,
      monstros: this.ganhos.monstros,
      custoDaFuga: custoDaFuga(
        { lider, inicio: this.mapa.inicio, ouroGanho: this.ganhos.ouro, noDominioDeBoss: this.noDominioDeBoss(lider) },
        this.mapa.distanciaAteABorda,
      ),
      minimapa: this.situacaoDoMinimapa(),
      // Mochila da partida e o item que o E pegaria agora (TASK-064)
      mochila: {
        peso: pesoTotal(this.mochila.itens),
        capacidade: this.mochila.capacidade,
        itens: this.mochila.itens.map((item) => ({ id: item.id, quantidade: item.quantidade })),
      },
      itemPerto: (() => {
        const perto = this.mochilaAberta ? null : this.itemPerto()
        if (!perto) return null
        const cabe = pesoTotal(this.mochila.itens) + perto.item.peso <= this.mochila.capacidade
        return { id: perto.item.id, nome: perto.item.nome, quantidade: perto.quantidade, cabe }
      })(),
      // A região atual (HUD, RF53)
      regiao: this.mapa.comCamera
        ? { nome: this.regiaoDoLider?.nome ?? '—', dificuldade: this.regiaoDoLider?.dificuldade ?? null, dominioDeBoss: Boolean(this.regiaoDoLider?.dominioDeBoss) }
        : { nome: this.mapa.nome, dificuldade: null, dominioDeBoss: false },
      emCombate: this.emCombate,
      retorno: this.retorno && { segundos: segundosDaContagem(this.retorno.msRestantes), interrompido: this.retorno.interrompido },
      fuga: this.fuga && { segundos: segundosDaContagem(this.fuga.msRestantes) },
      fps: Math.round(this.game.loop.actualFps),
      tamanhoDoGrupo: this.grupo.length,
      dropEspecialForcado: this.chanceDoEspecialForcada === 1,
      inimigos: this.inimigos.length,
    })
  }
}
