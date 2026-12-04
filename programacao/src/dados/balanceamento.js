// VALORES PROVISÓRIOS de balanceamento (Conceito §19). Nenhum deles muda uma regra, só o tamanho dos números.
// Depois de mudar algo aqui:
//   npm run balanceamento → atualiza o documentacao/Balanceamento.md com as tabelas (XP até o nível 100, taxas, etc.)
//   npm test              → os testes de limite avisam se algum valor ficou absurdo
// Os atributos iniciais de cada classe ficam em dados/classes.js.

// Parte 29 (29/11, pedido do Pablo): A TELA É O LIMITE DO JOGO. A largura do mundo que aparece na tela é fixa (px do
// mundo; a 740 os personagens ficam 10% menores que com o zoom 2,4 da Parte 24); o zoom da câmera sai dela
// (regras/visao.js: 1600 ÷ 740 ≈ 2,16). Tela de outro formato não muda a largura: ninguém ganha alcance com tela maior.
// ALCANCE_VISAO é metade dessa largura, medido a partir de quem ataca (um círculo): o máximo de TODO ataque à
// distância (flecha, magia, poder, tiro de mob) e de toda visão e perseguição dos mobs. Tudo lê daqui.
export const visao = {
  larguraDoMundo: 740,
  // Parte 59: a distância da câmera (opção do jogador, nas Configurações): a largura do mundo na tela em cada opção.
  // O alcance dos ataques e a visão dos monstros NÃO mudam (ALCANCE_VISAO, a metade da Normal). Em Longe e Muito
  // longe, um círculo fraco no chão mostra o alcance máximo.
  distanciasDaCamera: { perto: 600, normal: 740, longe: 920, muitoLonge: 1100 },
  // a câmera do chefe: no domínio do chefe, a câmera afasta sozinha (vezes a largura da opção), devagar, e volta ao sair
  cameraDoChefe: { vezes: 1.3, ms: 1500 },
  // o círculo do alcance (Longe e Muito longe): a cor e o quanto aparece
  circuloDoAlcance: { cor: 0xfff3c4, alfa: 0.16, espessura: 3 },
}
export const ALCANCE_VISAO = visao.larguraDoMundo / 2

// Distância do ponto inicial até a borda de cada bioma (a unidade do mapa se define na etapa 6)
export const distanciaAteABorda = { floresta: 1000, deserto: 1000, tundra: 1000, vulcanico: 1000 }

// XP para passar do nível n para o n + 1 = base × n ^ expoente (arredondado).
// Expoente 1: cresce em linha reta (100, 200, 300...). Acima de 1, cresce cada vez mais rápido.
export const curvaDeXp = { base: 100, expoente: 1 }

// Pontos ganhos a cada nível (RF55)
export const pontosDeAtributoPorNivel = 3
export const pontosDeHabilidadePorNivel = 1

// Maior valor que um atributo pode ter
export const atributoMaximo = 100

// Força do efeito de um atributo: efeito = atributoMaximo × (valor ÷ atributoMaximo) ^ expoente.
// Expoente 1: atributo 100 vale o dobro do 50. Acima de 1, os valores altos valem cada vez mais.
// Usada no dano, na cura e na velocidade desde a Parte 3 (11/2026): atributosNoCombate, logo abaixo.
export const curvaDosAtributos = { expoente: 1.5 }

// Atributos no combate (Parte 3 de 11/2026, PROVISÓRIO; Conceito §6). O dano de cada arma e a força da cura vêm do
// atributo da classe pela curva acima: fator = (1 + efeito(valor) / escala) ÷ (1 + efeito(valor inicial da classe) / escala).
// No valor inicial da classe o fator é 1 (o nível 1 continua como era); com 50, perto de 2; com 100, perto de 3,7.
// danoPelaClasse: qual atributo cada classe usa no dano (o Arqueiro já usa a Força no arco, regras/arco.js).
// Velocidade de andar: base + porPontoDeAgilidade × Agilidade (o grupo começa entre ~180 e ~205 px/s).
export const atributosNoCombate = {
  escala: 30,
  danoPelaClasse: { guerreiro: 'forca', tanque: 'forca', mago: 'inteligencia', sacerdote: 'sabedoria', arqueiro: null },
  curaPelaSabedoria: true,
  velocidade: { base: 170, porPontoDeAgilidade: 1.5 },
}

// Mochila da partida: capacidade = soma da Força do grupo × este valor (RF33)
export const capacidadePorPontoDeForca = 2

// Crítico (Conceito §6: a Agilidade dá a chance de crítico). Aprovado pelo Pablo em 07/10:
// chance = chanceBase + Agilidade × chancePorPontoDeAgilidade (Arqueiro inicial, Agilidade 22: 16%; Agilidade 100: 55%).
// O golpe crítico causa o dano × multiplicador.
// bonusDaClasse (Parte 11, decisão do Pablo de 26/11): o Arqueiro tem o crítico mais alto
export const critico = { chanceBase: 0.05, chancePorPontoDeAgilidade: 0.005, multiplicador: 1.5, bonusDaClasse: { arqueiro: 0.1 } }

// Pontuação base (RF49) = soma de cada parte × o seu peso, mais o bônus de Boss
export const pesosDaPontuacao = { porMonstro: 10, porOuro: 1, porRecurso: 5, porSegundoAtivo: 1 }

// Pontuação base mínima para a Grande Vitória (RF47); alta de propósito
export const minimoDaGrandeVitoria = 1000

// Contratos da Guilda (RF29). O temporário tem nível fixo e dura algumas partidas;
// o permanente cria um personagem no nível 1 que evolui normalmente.
export const contratos = {
  precoDoTemporario: 200,
  partidasDoTemporario: 3,
  nivelDoTemporario: 5,
  precoDoPermanente: 1000,
  // Parte 55 (PROVISÓRIO): o protetor de quem começa com o Sacerdote, de graça (regras/guilda.js, protetorDoSacerdote)
  protetor: { classe: 'guerreiro', partidas: 5, nivel: 3 },
}

// PREPARAÇÃO (Partes 54 e 63, PROVISÓRIO): o nível que cada região pede, para as recomendações (as metas do simulador:
// a Média com o grupo no nível 7, a Difícil no 16; regras/metasDoBalanceamento.js)
export const preparacao = { niveisRecomendados: { media: 7, dificil: 16 } }

// MERCADO E FORJA (Fase 4, TASK-074 e TASK-075). Provisório até o catálogo do grupo (TASK-014).
// - fracaoDaVenda: quem vende um item (no Mercado, ou equipamento na Forja) recebe esta parte do preço, para baixo;
// - rotação das ofertas rotativas (dados/mercado.js): mudam a cada "partidasPorRotacao" partidas jogadas, e aparecem
//   "rotativasAVenda" de cada vez (a regra da rotação é a decisão em aberto da TASK-014).
export const mercado = { fracaoDaVenda: 0.5, partidasPorRotacao: 3, rotativasAVenda: 3 }

// EQUIPAMENTO NA PARTIDA (Fase 4, TASK-075): os bônus de atributo somam aos do personagem (até o máximo de cada atributo);
// cada ponto de defesa tira uma parte do dano que o personagem leva, até um teto; a redução de recarga das peças soma,
// até um teto (regras/equipamento.js). Provisório.
export const equipamentoNaPartida = { reducaoPorPontoDeDefesa: 0.02, reducaoMaximaPelaDefesa: 0.5, reducaoDeRecargaMaxima: 0.3 }

// MINIJOGOS DO PLANALTO (Fase 4, TASK-080 e TASK-081; RF54). Provisório até a TASK-016. Uma rodada dura "segundos";
// cada ponto dá 1 do recurso do lugar e "xpPorPonto" de XP (dividido entre todos os permanentes, RF50); "chanceDoRaro"
// é a chance de cada ponto trazer também o item raro. "pontosNoMaximo" barra números absurdos numa rodada.
// Tempos em ms: Fazenda (a planta cresce, fica madura um tempo e murcha), Mina (cliques por pedra) e Lago (espera da
// boia e a janela para fisgar).
// rodadasPorDia (ajustes de 14/10, RF54): rodadas de cada minijogo por dia, renovando à meia-noite de Brasília
// (regras/rodadasDoDia.js). PROVISÓRIO.
export const minijogos = {
  segundos: 30,
  rodadasPorDia: 3,
  pontosNoMaximo: 60,
  fazenda: { xpPorPonto: 4, chanceDoRaro: 0.25, canteiros: 9, msCrescendo: [1500, 5000], msMadura: 1600, msMurcha: 900 },
  mina: { xpPorPonto: 5, chanceDoRaro: 0.15, cliquesPorPedra: 3 },
  lago: { xpPorPonto: 7, chanceDoRaro: 0.1, msEsperando: [1200, 3800], msFisgando: 900, msAssustado: 1500 },
}

// HABILIDADES DA ÁRVORE (Fase 4, TASK-077): cada nível (1 a 5) custa "pontosPorNivel" pontos de habilidade. A cada nível
// acima do 1, os números da ativa sobem nesta fração do valor do nível 1 (dano +15% por nível...) e a recarga cai
// "recargaPorNivel" (regras/habilidadesDaArvore.js). Provisório até as habilidades do grupo (TASK-010).
export const evolucaoDasHabilidades = {
  pontosPorNivel: 1,
  porNivel: { dano: 0.15, cura: 0.15, bonusDeDano: 0.1, reducaoDeDano: 0.08, msDeDuracao: 0.1 },
  recargaPorNivel: 0.04,
}

// MUNDO (Fase 3): a Floresta maior que a tela (layout em dados/mundo/floresta.js). Tudo provisório até o layout do
// grupo (TASK-013). Distâncias em px do mapa, tempos em ms.
export const mundo = {
  // Árvores e pedras espalhadas (regras/mundo.js, gerarObstaculos): uma casa a cada "espacamento" px, com desvio;
  // "densidade" é a chance de cada casa ter um obstáculo, por região
  obstaculos: {
    espacamento: 300,
    desvio: 55,
    densidade: { zonaSegura: 0.25, facil: 0.5, media: 0.6, dificil: 0.66, dominioDoBoss: 0.22, neutraDaEntrada: 0.15, neutraDaCurva1: 0.2, neutraDaCurva2: 0.2, neutraDoFim: 0.15, campos: 0.45 },
    arvore: { min: 56, max: 96 },
    pedra: { largura: [70, 120], altura: [50, 90] },
    chanceDePedra: 0.3,
    margem: 40, // distância mínima da mata fechada
    passagemMinima: 90, // px livres entre dois obstáculos (um corpo tem 40)
    raioLivreDoInicio: 260, // nada em volta do início de cada região
    raioLivreDoBoss: 420, // nem no meio do domínio do Boss
  },
  // Parte 23: matas fechadas espalhadas nos Campos (a Floresta do mapa é densa): uma mancha sorteada a cada "espacamento"
  // px (com a chance), longe das regiões, dos rios, das pontes e dos inícios; os Campos viram clareiras e caminhos
  matasEspalhadas: { espacamento: 1150, chance: 0.6, raio: [230, 430], longeDasManchas: 320, longeDosRios: 330, longeDasPontes: 650, longeDosInicios: 700 },
  // Câmera: segue o Líder com esta suavidade (1 = colada, perto de 0 = bem atrasada)
  // O zoom na Floresta sai da largura do mundo visível (visao, no alto do arquivo; Parte 24: 2,4; Parte 29: ≈ 2,16, tudo
  // 10% menor na tela). Os textos do mundo (números de dano, falas) ficam do mesmo tamanho na tela (escalaDoTexto)
  camera: { suavidade: 0.12 },
  // Longe do Líder (e fora da tela), os mobs dormem: não pensam nem andam (60 FPS, TEST-005)
  raioAtivo: 1500,
  // Parte 26: a trava de segurança do desempenho (nada pode travar o jogo, nem com todos os mobs juntos num lugar): só
  // os "mobsAtivos" mais perto do grupo pensam, andam e batem; os outros esperam a vez parados, fora da física. E um teto
  // do que existe ao mesmo tempo: tiros e poderes, explosões de partículas e números de dano
  desempenho: { mobsAtivos: 25, maximoDeProjeteis: 90, maximoDeExplosoes: 24, maximoDeNumeros: 30 },
  // Mobs da Floresta (TASK-062). PROVISÓRIO – substituir pelo do grupo (TASK-012). Os campos são os do mob vermelho e
  // do atirador da arena; "comportamento" diz qual dos dois ele é, "hostil: false" = só reage se for atacado, e
  // "raioDoTerritorio" é até onde ele persegue, contando da casa dele (onde nasceu). Os drops vêm com a coleta (3f).
  mobs: {
    // Lobo: corpo a corpo, o mais comum
    lobo: {
      comportamento: 'corpoACorpo',
      hostil: true,
      cor: 0xd8483e,
      xp: 25,
      ouro: 10,
      vida: 185,
      tamanho: 34,
      velocidade: 150,
      dano: 30,
      raioDeDeteccao: 300,
      raioDeDesistencia: ALCANCE_VISAO,
      raioDoTerritorio: 650,
      alcanceDoBote: 90,
      msDeAviso: 500,
      msDeBote: 200,
      distanciaDoBote: 120,
      recargaMs: 1300,
      empurrao: 340,
      raioDoPasseio: 140,
      drops: [{ item: 'peleDeLobo', chance: 0.6, quantidade: [1, 2] }],
    },
    // Aranha: fica longe e atira teia (como o atirador da arena)
    aranha: {
      comportamento: 'atirador',
      hostil: true,
      cor: 0x9e1b2b,
      xp: 22,
      ouro: 12,
      vida: 130,
      tamanho: 30,
      velocidade: 105,
      raioDeDeteccao: 340,
      raioDeDesistencia: ALCANCE_VISAO,
      raioDoTerritorio: 800,
      distanciaMinima: 200,
      distanciaMaxima: 300,
      msEntreTiros: 1900,
      msDeAviso: 320,
      velocidadeDoTiro: 230,
      raioDoTiro: 7,
      alcanceDoTiro: ALCANCE_VISAO,
      dano: 18,
      empurrao: 160,
      raioDoPasseio: 100,
      drops: [{ item: 'teiaDeAranha', chance: 0.7, quantidade: [1, 2] }],
    },
    // Javali: mais forte e mais lento, golpe pesado e bem avisado
    javali: {
      comportamento: 'corpoACorpo',
      hostil: true,
      cor: 0xb5502e,
      xp: 35,
      ouro: 18,
      vida: 380,
      tamanho: 42,
      velocidade: 125,
      dano: 40,
      raioDeDeteccao: 280,
      raioDeDesistencia: ALCANCE_VISAO,
      raioDoTerritorio: 600,
      alcanceDoBote: 100,
      msDeAviso: 650,
      msDeBote: 240,
      distanciaDoBote: 150,
      recargaMs: 1700,
      empurrao: 480,
      raioDoPasseio: 110,
      drops: [{ item: 'presaDeJavali', chance: 0.5, quantidade: [1, 1] }],
    },
    // Lobo Alfa (Parte 6a): o líder da matilha na Fácil, maior e mais forte; nasce com "matilha" lobos em volta e o
    // bando acorda junto (quem começa a perseguir chama os outros)
    loboAlfa: {
      comportamento: 'corpoACorpo',
      hostil: true,
      cor: 0x6f747c,
      xp: 45,
      ouro: 25,
      vida: 440, // Parte 11: 520 → 440 (as classes novas; meta F3)
      tamanho: 44,
      velocidade: 150,
      dano: 32,
      raioDeDeteccao: 320,
      raioDeDesistencia: ALCANCE_VISAO,
      raioDoTerritorio: 700,
      alcanceDoBote: 100,
      msDeAviso: 550,
      msDeBote: 220,
      distanciaDoBote: 140,
      recargaMs: 1500,
      empurrao: 420,
      raioDoPasseio: 110,
      matilha: { lobos: 2, distancia: 120 },
      drops: [
        { item: 'peleDeLobo', chance: 1, quantidade: [1, 2] },
        { item: 'pelagemDoAlfa', chance: 0.35, quantidade: [1, 1] },
      ],
    },
    // Goblins do acampamento (Parte 6b): vivem dentro da paliçada e acordam juntos. O lanceiro luta de perto com o bote
    // longo da lança; o arqueiro atira de longe; o xamã atira fraco e cura o goblin mais ferido do acampamento
    // ("cura"); "prioridade: true" = a IA média e avançada dos aliados mira nele primeiro
    goblinLanceiro: {
      comportamento: 'corpoACorpo',
      hostil: true,
      cor: 0x6f9a3a,
      xp: 26,
      ouro: 14,
      vida: 280,
      tamanho: 32,
      velocidade: 165,
      dano: 24,
      raioDeDeteccao: 300,
      raioDeDesistencia: ALCANCE_VISAO,
      raioDoTerritorio: 900,
      alcanceDoBote: 115,
      msDeAviso: 480,
      msDeBote: 200,
      distanciaDoBote: 150,
      recargaMs: 1400,
      empurrao: 360,
      raioDoPasseio: 90,
      drops: [{ item: 'orelhaDeGoblin', chance: 0.6, quantidade: [1, 1] }],
    },
    goblinArqueiro: {
      comportamento: 'atirador',
      hostil: true,
      cor: 0x7fa64a,
      xp: 24,
      ouro: 14,
      vida: 200,
      tamanho: 30,
      velocidade: 150,
      raioDeDeteccao: 340,
      raioDeDesistencia: ALCANCE_VISAO,
      raioDoTerritorio: 900,
      distanciaMinima: 180,
      distanciaMaxima: 300,
      msEntreTiros: 1700,
      msDeAviso: 360,
      velocidadeDoTiro: 330,
      raioDoTiro: 5,
      alcanceDoTiro: ALCANCE_VISAO,
      dano: 20,
      empurrao: 140,
      raioDoPasseio: 70,
      drops: [{ item: 'orelhaDeGoblin', chance: 0.6, quantidade: [1, 1] }],
    },
    goblinXama: {
      comportamento: 'xama',
      hostil: true,
      prioridade: true,
      cor: 0x5c8a6a,
      xp: 40,
      ouro: 22,
      vida: 360, // Parte 55: mais vida e mais dano no lugar da cura forte que ele perdeu
      tamanho: 32,
      velocidade: 140,
      raioDeDeteccao: 340,
      raioDeDesistencia: ALCANCE_VISAO,
      raioDoTerritorio: 900,
      distanciaMinima: 200,
      distanciaMaxima: 310,
      msEntreTiros: 2400,
      msDeAviso: 400,
      velocidadeDoTiro: 260,
      raioDoTiro: 7,
      alcanceDoTiro: ALCANCE_VISAO,
      dano: 18,
      empurrao: 120,
      raioDoPasseio: 50,
      // Parte 55 (Pablo: "o Xamã se cura absurdamente rápido"): era 125 a cada 2,2 s (125 de vida por segundo na Média, dez
      // vezes o Sacerdote); agora cura bem menos que o Sacerdote do mesmo nível (regras/curas.test.js)
      cura: { quanto: 8, msEntreCuras: 2200, raio: 450 },
      drops: [
        { item: 'orelhaDeGoblin', chance: 1, quantidade: [1, 1] },
        { item: 'totemDoXama', chance: 0.3, quantidade: [1, 1] },
      ],
    },
    // Parte 6c: o Orc (grande, lento no golpe, bate muito e empurra longe; o chefe do forte e alguns soltos na Difícil)
    // e a Aranha-Mãe (atira teia: quem leva fica preso por teia.msPreso, sem andar nem esquivar)
    orc: {
      comportamento: 'corpoACorpo',
      hostil: true,
      cor: 0x55703f,
      xp: 90,
      ouro: 50,
      vida: 600,
      tamanho: 50,
      velocidade: 150,
      dano: 45,
      raioDeDeteccao: 300,
      raioDeDesistencia: ALCANCE_VISAO,
      raioDoTerritorio: 800,
      alcanceDoBote: 115,
      msDeAviso: 720,
      msDeBote: 260,
      distanciaDoBote: 160,
      recargaMs: 1900,
      empurrao: 560,
      raioDoPasseio: 90,
      drops: [
        { item: 'presaDeOrc', chance: 0.6, quantidade: [1, 1] },
        { item: 'orelhaDeGoblin', chance: 0.5, quantidade: [1, 2] },
      ],
    },
    aranhaMae: {
      comportamento: 'atirador',
      hostil: true,
      cor: 0x5a2a4d,
      xp: 60,
      ouro: 30,
      vida: 450,
      tamanho: 44,
      velocidade: 110,
      raioDeDeteccao: 340,
      raioDeDesistencia: ALCANCE_VISAO,
      raioDoTerritorio: 800,
      distanciaMinima: 210,
      distanciaMaxima: 310,
      msEntreTiros: 2600,
      msDeAviso: 450,
      velocidadeDoTiro: 250,
      raioDoTiro: 11,
      alcanceDoTiro: ALCANCE_VISAO,
      dano: 26,
      empurrao: 120,
      raioDoPasseio: 90,
      teia: { msPreso: 1300 },
      drops: [
        { item: 'teiaDeAranha', chance: 1, quantidade: [2, 3] },
        { item: 'sedaDaMae', chance: 0.35, quantidade: [1, 1] },
      ],
    },
    // Animais pacíficos (Parte 6a): nunca atacam, fogem de mob hostil e do grupo ("raioDeFuga") e ficam na zona neutra
    // deles. XP e ouro quase nada (pedido do Pablo: "ridiculamente baixo"). Os aliados e a aura não miram neles.
    cervo: {
      comportamento: 'pacifico',
      hostil: false,
      cor: 0xd9b48a,
      xp: 1,
      ouro: 1,
      vida: 45,
      tamanho: 34,
      velocidade: 175,
      dano: 0,
      raioDeFuga: 260,
      raioDoTerritorio: 900,
      raioDoPasseio: 180,
      drops: [{ item: 'chifreDeCervo', chance: 0.4, quantidade: [1, 1] }],
    },
    coelho: {
      comportamento: 'pacifico',
      hostil: false,
      cor: 0xb9aea4,
      xp: 1,
      ouro: 1,
      vida: 18,
      tamanho: 22,
      velocidade: 200,
      dano: 0,
      raioDeFuga: 220,
      raioDoTerritorio: 700,
      raioDoPasseio: 120,
      drops: [{ item: 'peDeCoelho', chance: 0.5, quantidade: [1, 1] }],
    },
  },
  // O Boss da Floresta (TASK-065). PROVISÓRIO – substituir pelo do grupo (TASK-012). Fica no domínio dele
  // (raioDoTerritorio a partir do lugar do Boss) e tem três ataques avisados no chão antes do golpe:
  // pisão (área em volta), investida (faixa reta até o alvo) e espinhos (leque de tiros). "bonus" entra na
  // pontuação (RF49); "especial" é a pequena chance de deixar o equipamento especial (RF39).
  boss: {
    nome: 'Guardião da Floresta',
    cor: 0x6e3b1f,
    tamanho: 92,
    vida: 2400,
    velocidade: 95,
    dano: 26,
    xp: 400,
    ouro: 250,
    bonus: 500,
    raioDeDeteccao: 340,
    raioDeDesistencia: ALCANCE_VISAO,
    raioDoTerritorio: 720,
    raioDoPasseio: 60,
    msEntreAtaques: 1500,
    pisao: { alcance: 230, raio: 190, msDeAviso: 900, dano: 26, empurrao: 520 },
    // A investida é o golpe mais forte da Floresta (ajustes na partida, 14/10: era 22, menos que a mordida de um lobo no
    // domínio do Boss): rompe o escudo de um Tanque com a Força do começo (limite 32,5) e é segurada a partir da Força 20
    investida: { alcance: ALCANCE_VISAO, comprimento: 440, largura: 80, msDeAviso: 800, msDaInvestida: 380, dano: 40, empurrao: 480 },
    espinhos: { quantos: 5, abertura: 0.7, msDeAviso: 600, velocidadeDoTiro: 300, raioDoTiro: 9, alcanceDoTiro: ALCANCE_VISAO, dano: 12, empurrao: 200 },
    drops: [{ item: 'cascaAntiga', chance: 1, quantidade: [1, 2] }],
    especial: { item: 'coroaDeRaizes', chance: 0.08 },
  },
  // O Ogro, chefe da Floresta grande (Parte 6d). PROVISÓRIO – substituir pelo do grupo. Os mesmos três golpes
  // avisados do Guardião, com o terceiro trocado pelo arremesso (a pedra cai na marca onde o alvo estava). A investida
  // continua passando do limite do escudo do Tanque do começo (32,5). "bonus" entra na pontuação (RF49); "especial" é a
  // pequena chance do equipamento especial (RF39).
  ogro: {
    nome: 'Ogro',
    cor: 0x55703f,
    tamanho: 96,
    vida: 14000,
    velocidade: 100,
    dano: 30,
    xp: 6000,
    ouro: 3000,
    bonus: 600,
    raioDeDeteccao: 340,
    raioDeDesistencia: ALCANCE_VISAO,
    raioDoTerritorio: 760,
    raioDoPasseio: 60,
    msEntreAtaques: 1500,
    pisao: { alcance: 230, raio: 200, msDeAviso: 900, dano: 90, empurrao: 540 },
    investida: { alcance: ALCANCE_VISAO, comprimento: 440, largura: 90, msDeAviso: 800, msDaInvestida: 380, dano: 110, empurrao: 500 },
    arremesso: { alcance: ALCANCE_VISAO, raio: 120, msDeAviso: 1000, dano: 70, empurrao: 260 },
    drops: [{ item: 'couroDoOgro', chance: 1, quantidade: [1, 2] }],
    especial: { item: 'cintoDoOgro', chance: 0.08 },
  },
  // Vida, dano, XP e ouro dos mobs × este valor, pela dificuldade da região (regras/mobs.js)
  forcaDaRegiao: { segura: 1, neutra: 1, facil: 1, media: 2.2, dificil: 6.5, boss: 6.5 },
  // Parte 8 (11/2026; PROVISÓRIO, para o Pablo discutir): o dano dos mobs cresce menos que a vida (senão a Média
  // derrubava o grupo de uma vez); o XP cresce mais (vale a pena ir mais fundo; a curva de XP foi decidida junto); a
  // velocidade dos mobs hostis fica presa na região: na Fácil, abaixo do Líder do começo (dá para fugir de um lobo); na
  // Média e na Difícil, acima dele (mais de 185 px/s: fugir não resolve sempre)
  danoDaRegiao: { segura: 1, neutra: 1, facil: 1, media: 1.2, dificil: 3, boss: 3 },
  // Parte 11: a cura do xamã cresce menos que a vida na Difícil (com a força de 6,5, uma parte do forte com xamã não
  // caía nem no nível 28: ele curava mais do que o grupo tirava)
  // Parte 55: ninguém cura melhor que o Sacerdote: a cura do xamã cresce pouco com a região (o teste em
  // regras/curas.test.js confere que todo ser que se cura cura menos da metade do Sacerdote do nível da região)
  curaDaRegiao: { segura: 1, neutra: 1, facil: 1, media: 1.1, dificil: 1.4, boss: 1.4 },
  xpDaRegiao: { segura: 1, neutra: 1, facil: 1, media: 3.5, dificil: 4, boss: 4 },
  velocidadeDaRegiao: { facil: { maxima: 165 }, media: { minima: 205 }, dificil: { minima: 220 }, boss: { minima: 220 } },
  // Onde os mobs nascem: longe dos inícios das regiões (o grupo nunca nasce com mob perto), longe uns dos outros e
  // longe da mata; "folga" é o espaço livre em volta de cada um ao nascer (ninguém nasce encostado em ninguém)
  nascimento: { longeDosInicios: 700, distanciaEntreMobs: 140, margem: 90, folga: 24 },
  // A Caravana (RF56; Parte 11, decisão do Pablo de 26/11): cada parada custa perto do ouro de uma partida inteira
  // típica na região perto dela. Partida típica (PROVISÓRIO): o grupo derruba "fracaoDosMobs" dos mobs da região (os
  // soltos, as matilhas e os acampamentos) e, no domínio do chefe, também o chefe. Arredondado para múltiplos de
  // "arredondar"; o início é de graça; uma parada mais longe nunca custa menos que a de antes.
  caravana: { fracaoDosMobs: 0.4, arredondar: 5 }, // Parte 19: o leque tem 1,5 vez os mobs de antes (0,6 → 0,4 mantém o preço)
  // Bando (Parte 6a): quem começa a perseguir chama os do mesmo bando a até este raio (a matilha do Alfa; na 6b, o
  // acampamento goblin acorda junto)
  // raioProvocado: atacado (ou chamado pelo bando), o mob só desiste do alvo além deste raio, e só por msProvocado (o
  // bando chamado não desiste no caminho). Parte 29: a borda da tela mais o raio do alerta (antes 1100); ninguém ATACA
  // de fora da tela (o bote e o tiro continuam até o ALCANCE_VISAO)
  bando: { raioDoAlerta: 500, raioProvocado: ALCANCE_VISAO + 500 },
  // Animais pacíficos (Parte 6a): o raio de fuga × raioFugindo enquanto foge (não fica parando e voltando na borda) e ×
  // raioAtacado por msFugindoAtacado depois de apanhar; passado o susto, fica parado um pouco antes de voltar a passear
  // Acampamento goblin (Parte 6b): o tamanho dos troncos da paliçada, a largura de cada entrada, onde os goblins nascem
  // (longe da fogueira e da paliçada), quanto eles saem para fora da paliçada atrás de alguém (folgaDoTerritorio), o
  // tamanho da fogueira e o espaço sem árvores nem outros mobs em volta (longeDosOutros)
  // Forte goblin (Parte 6c): a espessura dos muros, a largura dos portões, o tamanho de cada pedaço de muro (o desenho
  // aparece por pedaços do mapa), o recuo das torres a partir dos cantos, o tamanho da torre e o alcance a mais dos
  // arqueiros nela (lá de cima eles veem e atiram mais longe; ficam parados; Parte 29: nunca além do ALCANCE_VISAO)
  // folgaDaLeva (Parte 11): quanto cada parte do forte enxerga e persegue para fora da faixa dela; longeDosMuros: onde
  // os goblins de cada parte nascem (longe dos muros e da fogueira)
  // Floresta em leque (Parte 19): a ponte sobre o rio (comprida de margem a margem; larga para o grupo passar) e a pedra
  // gigante que separa as regiões (px). PROVISÓRIO.
  // a ponte (Parte 23): o comprimento cresce com o ângulo do rio (rio torto, travessia mais longa) e a folga das pontas
  rio: { ponte: { comprido: 320, largo: 160, folgaDasPontas: 130 } },
  pedraGigante: { largura: 150, altura: 110 },
  forte: { espessura: 40, larguraDoPortao: 170, pedaco: 180, recuoDaTorre: 75, torre: 84, alcanceNaTorre: 1.3, folgaDaLeva: 150, longeDosMuros: 110 },
  acampamento: { tronco: 34, larguraDaEntrada: 140, longeDaFogueira: 95, longeDaPalicada: 85, folgaDoTerritorio: 220, fogueira: 44, longeDosOutros: 200 },
  pacificos: { raioFugindo: 1.3, raioAtacado: 1.8, msFugindoAtacado: 4000, msParadoDepoisDoSusto: 1200 },
  // Mob que desistiu volta para casa sem olhar para o grupo por este tempo (dá para fugir dele)
  msVoltandoParaCasa: 3500,
  // Parte 58 (PROVISÓRIO): os monstros voltam para casa (regras/voltaParaCasa.js). O limite de perseguição é o
  // território vezes fatorDoLimite (nunca menos que limiteMinimo); sem alcançar quem bate por msSemAlcancar, volta.
  // Voltando, anda velocidadeDaVolta vezes a velocidade dele, não leva dano e, em casa, recupera a vida.
  voltaParaCasa: { msSemAlcancar: 4000, fatorDoLimite: 1.6, limiteMinimo: 600, velocidadeDaVolta: 1.25 },
  // Atacado, o mob persegue mesmo fora do território por este tempo (um tiro de longe não fica sem resposta)
  msProvocado: 5000,
  // Coleta (TASK-064; ajustes de 14/10, regras/itensNoChao.js): E pega o item mais perto a até "alcance" px do Líder.
  // O item natural (os recursos do mapa: cogumelo, erva, madeira) fica até alguém pegar. O dropado (drop de mob e o que o
  // jogador descarta) some msDoItemDropado depois de cair, piscando nos últimos msPiscando (troca a cada msDoPisca).
  // PROVISÓRIO. Troca os 60 s do drop e os 30 s do que não coube: todos os dropados passam a 30 s.
  coleta: { alcance: 80, msDoItemDropado: 30000, msPiscando: 5000, msDoPisca: 150 },
  // Minimapa (RF40): o mapa é dividido em células de "celula" px; o grupo revela tudo a até "raioRevelado" px do Líder
  // janela (Parte 5): o pedaço do mapa em volta do Líder que o minimapa do HUD mostra (o mapa inteiro fica na pausa)
  // celulaDoRastro (Parte 49): o caminho que o grupo já fez, numa grade mais grossa (salvo como a névoa, sem pesar o save)
  minimapa: { celula: 200, raioRevelado: 450, janela: { largura: 3600, altura: 1800 }, celulaDoRastro: 400 },
  // XP da primeira descoberta de cada área (RF40), pela dificuldade da região; dividido como o dos monstros (RF50)
  xpPorArea: { segura: 0, neutra: 10, facil: 30, media: 50, dificil: 80, boss: 120 },
  // Aliado longe ou preso: fora da tela e a mais de "distancia" px do Líder (ou travado) por "ms", reaparece fora da
  // tela, logo além da borda do lado em que estava, e entra andando (o jogador não vê sumiço nem salto)
  aliadoLonge: { distancia: 1100, ms: 3000, alemDaBorda: 70 },
}

// COMBATE DE TESTE (Fase 1, parte 5a): a arena com quadrados. Tudo aqui é provisório.
// Distâncias em pixels da arena (1600 × 900), tempos em milissegundos, velocidades em pixels por segundo.
export const combateDeTeste = {
  // Vida máxima = Vitalidade do personagem × este valor (Guerreiro 120, Tanque 180, Arqueiro 60...)
  vidaPorPontoDeVitalidade: 10,
  // Taxa por distância na arena (5c): o ponto inicial do bioma é onde o Líder nasce, e a "borda" fica a esta
  // distância dele (px da arena; o canto mais longe da arena fica a ~1400 px). Muda na etapa 6, com o mapa de verdade.
  distanciaAteABorda: 1400,
  // HUD (5c): quanto tempo cada mensagem curta fica na tela e quantas aparecem juntas
  // Ajustes de 14/10: no máximo 3 mensagens; as do mesmo tipo que chegam a menos de msParaJuntar ms viram uma linha só
  hud: { msDaMensagem: 2500, mensagensNoMaximo: 3, msParaJuntar: 300 },
  // Botões de teste (5c). "+ouro" soma ao ouro ganho na partida (para chegar à Grande Vitória sem jogar horas).
  // Teste do foco: o Líder fica com esta fração da vida (abaixo do limite do foco) por msPreso, com mobs perto.
  // superVelocidade (RF61, Parte 1 de 11/2026, só no npm run dev): o botão da barra de teste passa por estes multiplicadores
  testes: { ouroDoBotao: 300, foco: { vidaDoLider: 0.25, msPreso: 20000, mobs: 3, distancia: 260 }, superVelocidade: { multiplicadores: [1, 3, 6] } },
  // Líder e aliados. Imunidade: tempo sem levar dano depois de apanhar (RF36)
  personagem: { tamanho: 40, velocidade: 220, msDeImunidade: 500, msDeEmpurrao: 150 },
  // Esquiva (Espaço): avanço curto, sem gastar mana e sem levar dano durante o avanço
  // msGuardada (Parte 69): a esquiva pedida um pouco antes do fim da recarga (no toque, o dedo é impaciente) sai assim que
  // ela fica pronta, em vez de ser perdida
  esquiva: { distancia: 160, ms: 150, recargaMs: 800, msGuardada: 300 },
  // Desmaio e resgate (TASK-044). Os 30 s, os 5 s e os 10% da vida vêm de dados/regras.js (RF43).
  // Área limpa (aprovada pelo Pablo em 06/10): nenhum inimigo vivo a menos de raioDaAreaLimpa de quem caiu.
  // Ajuda: alguém de pé, parado (sem tentar andar), a até raioDaAjuda de quem caiu. Sem tecla.
  // Quem é levantado pela ajuda fica frágil: leva danoExtraFragil a mais (0,5 = +50%) por msDeFragilidade.
  desmaio: { raioDaAreaLimpa: 250, raioDaAjuda: 60, msDeFragilidade: 10000, danoExtraFragil: 0.5 },
  // Mana (TASK-046): máxima = base + Inteligência × porInteligencia; volta sozinha:
  // regeneracaoBase + Sabedoria × regeneracaoPorSabedoria por segundo. A vida não volta sozinha.
  mana: { base: 20, porInteligencia: 5, regeneracaoBase: 0.5, regeneracaoPorSabedoria: 0.15 },
  // IA dos aliados (TASK-043). Corrente: se o Líder passa de raioDaCorrente, todos largam a luta e voltam
  // até ficarem a raioDeVolta dele. Só lutam com inimigos a até raioDeCombate do Líder.
  // Arqueiro e Mago atacam de longe, dentro da faixa de distância. Mobs a até raioDeAtracaoDoTanque do
  // Tanque vão nele.
  ia: {
    raioDaCorrente: 420,
    raioDeVolta: 160,
    raioDeCombate: 380,
    distanciaDoArqueiro: { minima: 220, maxima: 320 },
    distanciaDoMago: { minima: 220, maxima: 320 },
    // IA básica: Arqueiro e Mago ficam mais perto da luta ("todo mundo vai para o meio")
    distanciaCurtaDoArqueiro: { minima: 120, maxima: 180 },
    distanciaCurtaDoMago: { minima: 140, maxima: 200 },
    raioDeAtracaoDoTanque: 260,
    // Sacerdote (regra do Pablo de 08/10): cura sempre que alguém não está com a vida cheia, o mais ferido primeiro.
    // empate: diferença de vida (em fração) que conta como empate (aí vai o Líder). urgenciaPorAtacante: na avançada,
    // cada inimigo mirando num ferido conta como essa fração a menos de vida. distanciaParaCurar: na avançada, fica
    // atrás do ferido, a essa fração do raio da aura (protegido do mob).
    sacerdote: { empate: 0.05, urgenciaPorAtacante: 0.1, distanciaParaCurar: 0.55 },
    // Parte 55 (PROVISÓRIO): o protetor do Sacerdote vai no monstro que chega a raioDaAmeaca dele e não se afasta mais
    // que raioMaximo
    protetor: { raioDaAmeaca: 260, raioMaximo: 240 },
    // Desvio de quem está parado no caminho (08/10): a média vê o corpo parado só quando quase encosta e dá um passo
    // para o lado; a avançada vê de longe e contorna. A básica não desvia (escorrega e destrava). Em px.
    desvio: { media: { alcance: 45, folga: 6 }, avancada: { alcance: 140, folga: 10 } },
    // Parados (5b.1): cada aliado para em qualquer ponto entre a distância mínima e a máxima do Líder e só
    // volta a andar quando o Líder passa da máxima + folga. Na IA média e na avançada, para a até
    // toleranciaDaVaga px da vaga do X (posição mais arrumada).
    zonaConfortavel: { minima: 50, maxima: 130, folga: 50, toleranciaDaVaga: 40 },
    // Tremor: se numa janela anda mais que "razao" vezes o que sai do lugar (e sai menos que
    // deslocamentoMaximo), fica quieto por msQuieto (parado na formação: até o Líder sair da zona)
    tremor: { msDaJanela: 600, razao: 3, deslocamentoMaximo: 12, caminhoMinimo: 15, msQuieto: 1200 },
    // A cada msEntreDecisoes, cada aliado sorteia se vai errar "a decisão do momento" (não muda a cada quadro)
    msEntreDecisoes: 3000,
    // Linha de tiro: folga em volta do tiro (px) e quantos pontos em volta do alvo testar para achar um livre
    folgaDaLinhaDeTiro: { arqueiro: 6, mago: 16 },
    pontosParaLinhaDeTiro: 16,
    // IA avançada: formação de combate (distâncias em px)
    // tanqueNoPosto: o Tanque está "na frente" se estiver a até essa distância do lugar dele; senão o Guerreiro avançado
    // não fica esperando (vai proteger o Líder)
    formacaoDeCombate: { tanqueAteOMob: 60, guerreiroAoLado: 55, distanciaEntreArqueiroEMago: 120, sacerdoteAtras: 70, tanqueNoPosto: 90 },
    // Média: chance de o Sacerdote ficar mais para trás em cada decisão
    chanceDoSacerdoteAtras: 0.5,
    // Avançada: chance de recuar andando ao ver o aviso de golpe (os aliados não esquivam: a esquiva é só do Líder)
    chanceDeRecuarDoAviso: 0.5,
    // Momento de foco (avançada): quando o Líder fica abaixo de vidaDoLider ou alguém cai, por msDeDuracao
    // os aliados quase não erram (erro) e recuam mais do aviso (chanceDeRecuar)
    foco: { msDeDuracao: 8000, vidaDoLider: 0.3, erro: 0.02, chanceDeRecuar: 0.9 },
  },
  // Níveis da IA dos aliados (5b.1), pelo nível do próprio personagem. A chance de errar uma decisão cai de
  // erroNoComeco (primeiro nível da faixa) a erroNoFim (último). Nunca chega a 0: ninguém é perfeito.
  niveisDaIA: [
    { id: 'basica', nome: 'básica', ateONivel: 29, erroNoComeco: 0.45, erroNoFim: 0.3 },
    { id: 'media', nome: 'média', ateONivel: 69, erroNoComeco: 0.3, erroNoFim: 0.15 },
    { id: 'avancada', nome: 'avançada', ateONivel: 100, erroNoComeco: 0.15, erroNoFim: 0.05 },
  ],
  // Habilidades de TESTE (tecla 1), uma por classe, até a TASK-010. Nomes em dados/habilidades.js.
  habilidades: {
    // Giro: golpe em volta de si
    guerreiro: { custoDeMana: 20, recargaMs: 5000, dano: 35, raio: 100, empurrao: 320 },
    // Tiro perfurante: atravessa os inimigos até a borda da tela (ALCANCE_VISAO; para em pedra)
    arqueiro: { custoDeMana: 25, recargaMs: 6000, dano: 60, velocidade: 1400, raio: 8, alcance: ALCANCE_VISAO, empurrao: 220 },
    // Meteoro: cai onde o mouse aponta (até o alcance) depois do aviso no chão
    mago: { custoDeMana: 35, recargaMs: 8000, dano: 50, raio: 130, alcance: ALCANCE_VISAO, msDeQueda: 700, empurrao: 400 },
    // Provocação: os mobs no raio vão no Tanque, que leva (1 - reducaoDeDano) do dano enquanto dura
    tanque: { custoDeMana: 15, recargaMs: 10000, raio: 300, msDeDuracao: 4000, reducaoDeDano: 0.5 },
    // Ressurreição (Conceito §7): levanta os caídos no raio com vida cheia, imunidade e fortalecimento
    sacerdote: {
      custoDeMana: 60,
      recargaMs: 180000,
      raio: 120,
      msDeImunidade: 2000,
      msDeFortalecimento: 8000,
      bonusDeDano: 0.2,
    },
  },
  // Grupo: distância das vagas em volta do Líder
  raioDaFormacao: 80,
  // ARCO QUE CARREGA (Arqueiro; ajustes de 14/10, regras/arco.js). PROVISÓRIO. Segurar o clique puxa; soltar atira.
  // - Agilidade → tempo da carga cheia: msMinimoParaCarregar + (msParaCarregarSemAgilidade − mínimo) × (1 − agi/100)^curva
  //   (linear e suave, nunca abaixo do mínimo); a recarga depois de soltar é fracaoDaRecarga desse tempo;
  // - Força → dano da carga cheia: danoBase + danoPorForca × Força; carga zero dá fracaoMinimaDoDano dele;
  // - alcance de fracaoMinimaDoAlcance × alcanceMaximo (carga zero) até alcanceMaximo; velocidade de mínima a máxima;
  // - puxando, quem atira anda com multiplicadorDaVelocidadePuxando da velocidade;
  // - ia: o Arqueiro aliado (folga no alcance, erro da média, a básica às vezes pouco e às vezes demais).
  arco: {
    msParaCarregarSemAgilidade: 1100,
    msMinimoParaCarregar: 450,
    curvaDaAgilidade: 1, // 1 = linha reta: cada ponto tira o mesmo tanto (6,5 ms), até o mínimo no 100
    fracaoDaRecarga: 0.6,
    danoBase: 62,
    danoPorForca: 1.2,
    fracaoMinimaDoDano: 0.3,
    alcanceMaximo: ALCANCE_VISAO,
    fracaoMinimaDoAlcance: 0.35,
    velocidadeMinima: 450,
    velocidadeMaxima: 1000,
    multiplicadorDaVelocidadePuxando: 0.55,
    ia: { folgaDoAlcance: 1.1, erroDaMedia: 0.15, chanceDePoucoDaBasica: 0.5, poucoDaBasica: [0.3, 0.75], msDemaisDaBasica: [250, 700] },
  },
  // Ninguém é teletransportado (ajustes da partida, 14/10): num quadro, um corpo anda no máximo velocidadeMaxima × o
  // tempo do quadro (a coisa mais rápida do jogo: a esquiva, a investida do Boss, o maior empurrão), mais
  // correcaoMaximaPorQuadro px de correção (sair de dentro da parede ou de outro corpo). Quem anda sozinho escorrega
  // ao longo da parede a fatorDoEscorregar da velocidade; o deslize do anti-travamento anda a velocidadeDoDeslize.
  // PROVISÓRIO.
  movimento: { velocidadeMaxima: 1200, correcaoMaximaPorQuadro: 12, fatorDoEscorregar: 0.7, velocidadeDoDeslize: 330 },
  // Passar pelos aliados (ajustes da partida, 14/10; regras/passagemDoLider.js). PROVISÓRIO. O aliado no caminho do
  // Líder começa a sair para o lado a "alcance" px do encontro, a "forca" × a velocidade de andar, pelo nível da IA (a
  // avançada mais cedo e mais firme). folgaDoCaminho: a largura a mais do caminho; distanciaParaSair: quanto ao lado ele
  // precisa caber para não estar encurralado; folgaParaVoltar: a colisão volta quando os corpos se separam por isso.
  passagemDoLider: {
    alcance: { basica: 60, media: 90, avancada: 130 },
    forca: { basica: 0.8, media: 0.95, avancada: 1.1 },
    folgaDoCaminho: 6,
    distanciaParaSair: 34,
    folgaParaVoltar: 4,
  },
  // Corpo que colide (ajustes de 14/10, pedido do Pablo: os personagens se esbarravam demais): bem menor que o desenho,
  // no meio dele. Meio lado = fracaoDoTamanho × tamanho do desenho (40 → 12,8 px, um quadrado de 25,6 px). A área que
  // recebe golpes continua do tamanho do desenho (Entidade.retangulo). PROVISÓRIO.
  corpo: { fracaoDoTamanho: 0.32 },
  // Zona em volta de cada corpo (ninguém fica em cima de ninguém). A zona de dois corpos vai até a soma dos raios dos
  // corpos que colidem (corpo, acima) + folga; dentro dela, os dois se afastam aos poucos, até "forca" px/s quando um está em cima do outro.
  // O Líder é mais pesado: quando ele esbarra, quem sai do caminho são os aliados.
  // 5b.1: folga de 1 px = a separação só age quando dois corpos se encostam de verdade (nunca para "arrumar")
  separacao: { folga: 1, forca: 320, pesoDoLider: 4, pesoDoInimigo: 1.5 },
  // Quem anda sozinho e quase não sai do lugar: a cada janela, se andou menos que a fração do que queria,
  // o travamento sobe um nível (escorrega, escorrega para o outro lado, dá a volta e, no último nível,
  // desliza depressa até o ponto livre mais próximo, com essa folga em volta).
  // Abaixo da velocidade mínima (px/s) ele não está "tentando andar" (por exemplo, freando ao chegar na vaga).
  travamento: {
    msDaJanela: 600,
    fracaoMinima: 0.25,
    velocidadeMinima: 60,
    nivelDoPontoLivre: 4,
    msDoDeslize: 150,
    folgaDoPontoLivre: 12,
  },
  // Caminho em volta das pedras: a arena vira uma grade de quadradinhos deste tamanho (px)
  // Mapa maior que areaMaximaDaGradeUnica (px²): grade local em cada busca, com folgaDaGradeLocal px em volta (Parte 5)
  // Parte 26: no máximo "recalculosPorQuadro" buscas de caminho por quadro, somando todos (quem fica sem a vez usa o
  // caminho que já tinha ou vai reto; a colisão segura); e o alvo precisa andar "alvoMudou" px para refazer o caminho
  caminho: { celula: 20, msEntreRecalculos: 500, areaMaximaDaGradeUnica: 40000000, folgaDaGradeLocal: 700, recalculosPorQuadro: 3, alvoMudou: 90, alcanceDaBusca: 1600 },
  // Ataque de teste de cada classe (clique esquerdo). "empurrao" = velocidade do empurrão no alvo
  ataques: {
    // Parte 11 (decisão do Pablo de 26/11, pelo Conceito): no nível 1, o Guerreiro e o Arqueiro dão perto de 55 de dano
    // por segundo, o Mago perto de 28 por alvo (em área), o Tanque perto de 15 e o Sacerdote perto de 8
    guerreiro: { dano: 21, alcance: 70, aberturaGraus: 120, recargaMs: 400, empurrao: 260 },
    // Arqueiro (ajustes de 14/10): o dano, a velocidade e a recarga da flecha vêm do arco que carrega (arco, abaixo);
    // daqui ficam o tamanho da flecha, o empurrão e o alcance que a IA usa para se posicionar (o máximo do arco)
    arqueiro: { dano: 18, velocidade: 900, alcance: ALCANCE_VISAO, raio: 5, recargaMs: 350, empurrao: 140 },
    mago: {
      dano: 40,
      velocidade: 350,
      alcance: ALCANCE_VISAO,
      // Parte 33 (Pablo: "a bolinha da magia está grande"): a bola e a explosão a 65% do tamanho de antes (10, 26 e 90),
      // o desenho e a área de acerto juntos
      raioInicial: 6.5,
      raioFinal: 17,
      raioDaExplosao: 58,
      recargaMs: 1500,
      empurrao: 320,
    },
    // Aura de cura (regra do Pablo de 08/10: cura sem pausa enquanto alguém estiver ferido): a recarga é igual à
    // duração, então uma aura nova sai assim que a anterior acaba, sem pausa e sem duas ao mesmo tempo. 5 por pulso a
    // cada 0,5 s = 10 de vida por segundo. Não gasta mana (é o ataque de clique, RF36).
    // danoPorPulso (Parte 3 de 11/2026, PROVISÓRIO): a aura também machuca de leve os inimigos dentro dela
    // Parte 55 (Pablo, 02/12): o Sacerdote não ataca (danoPorPulso 0: a aura não machuca mais; no futuro, a cura vai
    // causar dano necrótico só nos mortos-vivos, regras/curas.js, desligado) e a cura ficou 23% mais lenta (um pulso
    // a cada 0,65 s em vez de 0,5 s: 7,7 de vida por segundo no começo, em vez de 10)
    sacerdote: { raio: 150, curaPorPulso: 5, danoPorPulso: 0, msEntrePulsos: 650, msDeDuracao: 3000, recargaMs: 3000 },
    tanque: {
      larguraDoEscudo: 70,
      espessuraDoEscudo: 16,
      distanciaDoEscudo: 40,
      aberturaDoBloqueioGraus: 100,
      raioDoArcoDefendido: 70, // Parte 24: o arco transparente na frente do Tanque (só desenho)
      dano: 9,
      alcanceDoEmpurrao: 90,
      recargaMs: 600,
      empurrao: 560,
      // Escudo contra golpe forte (ajustes na partida, 14/10; aprovado pelo Pablo como PROVISÓRIO; regras/combate.js,
      // golpeNoEscudo): segura golpe e projétil de frente com dano até base + porForca × Força do Tanque (Força 15 do
      // começo: 32,5; Força 100: 160). Acima, o escudo rompe e o Tanque leva o dano inteiro; o escudo treme por
      // msDoTremor.
      limiteDoEscudo: { base: 10, porForca: 1.5 },
      msDoTremor: 380,
    },
  },
  // Mob vermelho: persegue dentro do raio de detecção e desiste longe do raio de desistência.
  // xp e ouro: o que ele dá ao ser derrotado (5c; aprovado pelo Pablo em 07/10)
  mobVermelho: {
    xp: 20,
    ouro: 12,
    vida: 60,
    tamanho: 36,
    velocidade: 140,
    dano: 12,
    raioDeDeteccao: 300,
    raioDeDesistencia: ALCANCE_VISAO,
    alcanceDoBote: 90,
    msDeAviso: 500,
    msDeBote: 200,
    distanciaDoBote: 120,
    recargaMs: 1200,
    empurrao: 380,
    raioDoPasseio: 120,
  },
  // Atirador: fica entre a distância mínima e a máxima do Líder e atira bolinhas lentas
  atirador: {
    xp: 25,
    ouro: 15,
    vida: 40,
    tamanho: 34,
    velocidade: 110,
    raioDeDeteccao: 340,
    raioDeDesistencia: ALCANCE_VISAO,
    distanciaMinima: 200,
    distanciaMaxima: 300,
    msEntreTiros: 1800,
    msDeAviso: 300,
    velocidadeDoTiro: 220,
    raioDoTiro: 7,
    alcanceDoTiro: ALCANCE_VISAO,
    dano: 8,
    empurrao: 180,
    raioDoPasseio: 100,
  },
  // Boneco de treino: não ataca e recupera toda a vida depois de um tempo sem apanhar
  boneco: { vida: 300, tamanho: 44, msParaRecuperar: 3000 },
}

// Atalho para a Caravana (regras/caravana.js)
export const caravana = mundo.caravana
