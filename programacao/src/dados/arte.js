// ARTE DO JOGO (TASK-110 a TASK-116; Lista de Arte e Som em documentacao/Lista_de_Arte_e_Som.md).
// Para pôr uma imagem no jogo: salve o arquivo em programacao/src/assets/arte/ (pode usar subpastas) com o nome desta
// lista. O jogo encontra sozinho o que estiver lá (arte/indice.js); não precisa mexer em código. O que não tiver imagem
// continua como hoje (quadrados coloridos e telas cinza). Para conferir o que foi achado: npm run conferir:arte.
//
// O nome do arquivo não liga para maiúsculas, acentos, hífen, sublinhado nem espaço: "Guerreiro_Andando-Baixo.png" vale
// o mesmo que "guerreiro-andando-baixo.png". Formatos: PNG com fundo transparente (WEBP também; JPG só nos fundos).
//
// Animação: uma imagem por animação e direção, com os quadros (quadrados, todos do mesmo tamanho) lado a lado, sem
// espaço entre eles ("guerreiro-andando-baixo.png", 4 quadros de 48 × 48 = 192 × 48). Também valem os quadros soltos,
// numerados: "guerreiro-andando-baixo-1.png", "-2"... Os nomes em inglês do PixelLab também valem (south, north, west,
// east; idle, walk, attack...). Faltou uma direção ou uma animação: o jogo usa a mais parecida (regras/arte.js).
// Os tamanhos são proposta até o grupo decidir (TASK-110); o tamanho na tela é este, qualquer que seja o da imagem.

import { atributos, classes } from './classes.js'
import { arvoreDaClasse } from './arvores.js'
import { acoes, arteDaAcao, arteDaInterface, arteDoLugar, arteDoTipoDeMissao, lugaresDoReino, tiposDeMissaoNaTela } from './interface.js'
import { itens } from './itens.js'

export const direcoes = ['baixo', 'cima', 'esquerda', 'direita']

// Outros nomes aceitos para cada direção e animação (os do PixelLab, em inglês)
export const apelidosDasDirecoes = {
  baixo: ['frente', 'south', 'down'],
  cima: ['costas', 'north', 'up'],
  esquerda: ['west', 'left'],
  direita: ['east', 'right'],
}
export const apelidosDasAnimacoes = {
  parado: ['parada', 'idle', 'breathing'],
  andando: ['andar', 'walk', 'walking', 'run', 'running'],
  aviso: ['avisando', 'warning', 'charge'],
  atacando: ['ataque', 'atacar', 'golpe', 'mordida', 'tiro', 'attack'],
  desmaiado: ['caido', 'desmaio', 'dead', 'death', 'die'],
}

// Velocidade de cada animação (quadros por segundo) e se repete; sem a animação, o jogo usa a da lista "reserva"
// (por ordem). O desmaiado sem imagem usa a parada, cinza e deitada (como o quadrado hoje).
export const animacoes = {
  parado: { quadrosPorSegundo: 3, repetir: true, reserva: [] },
  andando: { quadrosPorSegundo: 8, repetir: true, reserva: ['parado'] },
  aviso: { quadrosPorSegundo: 8, repetir: true, reserva: ['atacando', 'parado'] },
  atacando: { quadrosPorSegundo: 14, repetir: false, reserva: ['parado'] },
  desmaiado: { quadrosPorSegundo: 4, repetir: false, reserva: [] },
}

// Por quanto tempo o boneco mostra a animação de ataque depois de atacar (ms)
export const msDoAtaqueNaTela = 280

// Quem tem desenho na partida: o tamanho na tela (px, o lado do quadro desenhado; a hitbox não muda) e as animações que a
// lista pede (o desmaiado só numa direção). "usa": desenho emprestado de outro (os mobs da arena de teste).
// Personagens (Guia de Arte, 15/10): o PixelLab põe o boneco de 48 px num quadro de 68 × 68 (sobra para a animação), e o
// jogo desenha o quadro 1:1, sem esticar (pixel art esticada em 1,4× ou 0,7× borra).
const animacoesDasClasses = ['parado', 'andando', 'atacando', 'desmaiado']
export const quadroDosPersonagens = 68
export const bonecos = {
  ...Object.fromEntries(classes.map((classe) => [classe.id, { nome: classe.nome, tamanhoNaTela: quadroDosPersonagens, animacoes: animacoesDasClasses }])),
  // Mobs da Floresta e o chefe. Parte 18: a pixel art feita por código no estilo do Pablo (documentacao/arte-amostra/
  // gerador/bichos.py), olhando para a direita (o jogo espelha); o tamanho na tela é o do quadro × 1,25 (a escala única)
  lobo: { nome: 'Lobo', tamanhoNaTela: 40, animacoes: ['andando', 'aviso', 'atacando'] },
  loboAlfa: { nome: 'Lobo Alfa', tamanhoNaTela: 50, animacoes: ['andando', 'aviso', 'atacando'] },
  aranha: { nome: 'Aranha', tamanhoNaTela: 35, animacoes: ['andando', 'aviso', 'atacando'] },
  aranhaMae: { nome: 'Aranha-Mãe', tamanhoNaTela: 55, animacoes: ['andando', 'aviso', 'atacando'] },
  javali: { nome: 'Javali', tamanhoNaTela: 45, animacoes: ['andando', 'aviso', 'atacando'] },
  cervo: { nome: 'Cervo', tamanhoNaTela: 50, animacoes: ['andando', 'atacando'] },
  coelho: { nome: 'Coelho', tamanhoNaTela: 25, animacoes: ['andando'] },
  goblinLanceiro: { nome: 'Goblin lanceiro', tamanhoNaTela: 40, animacoes: ['andando', 'aviso', 'atacando'] },
  goblinArqueiro: { nome: 'Goblin arqueiro', tamanhoNaTela: 40, animacoes: ['andando', 'aviso', 'atacando'] },
  goblinXama: { nome: 'Goblin xamã', tamanhoNaTela: 40, animacoes: ['andando', 'aviso', 'atacando'] },
  orc: { nome: 'Orc', tamanhoNaTela: 55, animacoes: ['andando', 'aviso', 'atacando'] },
  ogro: { nome: 'Ogro (chefe)', tamanhoNaTela: 100, animacoes: ['parado', 'andando', 'aviso', 'atacando'] },
  guardiao: { nome: 'Guardião da Floresta (Boss)', tamanhoNaTela: 128, animacoes: ['parado', 'andando', 'aviso', 'atacando'] },
  // Arena de teste (só no npm run dev): sem arte própria, usam a do lobo e a da aranha
  mobVermelho: { usa: 'lobo' },
  atirador: { usa: 'aranha' },
}

// Chão e obstáculos da Floresta. Os tiles são juntados uma vez numa textura grande (as variações de grama sorteadas), e
// cada região ganha o seu tom: a grama pronta da região ("grama-facil"...) ou a grama comum com a tinta abaixo.
export const arteDaFloresta = {
  // Parte 18: escala única. Cada pixel da arte vira 1,25 px do mundo em tudo (chão, árvores, pedras, personagens de 32 px
  // → 40, o tamanho de um corpo): nenhuma peça fica "mais nítida" que outra.
  escalaDaArte: 1.25,
  fogueiraNaTela: 1, // Parte 29: a fogueira do acampamento do tamanho da base dela (antes 1,6 vez: grande perto dos heróis)
  tamanhoDoTile: 40, // px na tela de cada tile (32 px da arte × 1,25)
  tilesPorBloco: 8, // a textura grande tem 8 × 8 tiles sorteados (repetida pelo chão todo)
  // As variações da grama (a primeira aparece mais): lisa, tufos, florzinhas, pedrinhas, folhas caídas e trevo
  grama: ['grama-1', 'grama-2', 'grama-3', 'grama-4', 'grama-5', 'grama-6', 'grama'],
  flores: 'flores',
  chanceDeFlores: 0.05, // a cada tile do bloco
  mata: 'mata', // tile da mata fechada (a parede em volta); sem ele, a cor escura de hoje
  // O tom de cada região por cima da grama (mais escura quanto mais difícil, sem perder a cor viva)
  tomDaRegiao: { zonaSegura: 0xffffff, facil: 0xffffff, media: 0xe4f2dc, dificil: 0xcde0c4, dominioDoBoss: 0xbccabe },
  arvore: 'arvore',
  // As árvores pela largura da hitbox (px): a primeira com "ate" maior ou igual; a imagem vai na escala da arte
  arvores: [
    { ate: 66, nomes: ['arvore-2', 'arvore-3', 'arvore-1'] },
    { ate: 80, nomes: ['arvore-4', 'arvore-2'] },
    { ate: Infinity, nomes: ['arvore-5'] },
  ],
  // As copas da beira da mata (a parede de árvores em volta das regiões)
  arvoresDaBeira: ['arvore-2', 'arvore-4', 'arvore-1', 'arvore-3', 'arvore-5'],
  arbusto: 'arbusto',
  tronco: 'tronco',
  // A pedra pela largura da hitbox (px): até "media" é a pequena, até "grande" a média, daí para cima a grande
  pedras: { pequena: 'pedra-pequena', media: 'pedra-media', grande: 'pedra-grande', gigante: 'pedra-gigante' },
  larguraDaPedra: { media: 82, grande: 106, gigante: 140 },
  // A água da Floresta em leque (Parte 19): o mar e os rios (3 quadros, trocados a cada msPorQuadro), a folha das 16
  // beiras curvas (pelos cantos), o penhasco sobre o mar e a cachoeira (3 quadros)
  agua: { quadros: ['agua-1', 'agua-2', 'agua-3'], msPorQuadro: 320, beira: 'beira-dagua-1', penhasco: 'penhasco', cachoeira: ['cachoeira-1', 'cachoeira-2', 'cachoeira-3'] },
  ponte: { deitada: 'ponte-deitada', emPe: 'ponte-em-pe' },
  // A cadeia de montanhas (Parte 23): o chão de pedra e os picos (sorteados), só até "faixaDosPicos" px da Floresta (mais
  // longe a câmera nunca chega), um pico a cada "passo" px
  montanha: { picos: ['montanha-1', 'montanha-2', 'montanha-3'], chao: 'chao-de-montanha', faixaDosPicos: 520, passo: 120 },
  // Enfeites soltos no chão (não bloqueiam): um a cada "areaPorEnfeite" px² de região
  enfeites: { nomes: ['cogumelos', 'pedrinha-1', 'pedrinha-2', 'toco', 'arbusto', 'arbusto-2'], areaPorEnfeite: 70000 },
  // Quanto a imagem passa da hitbox (só sem a escala da arte: a arte antiga, esticada)
  folgaDaPedra: 1.08,
  larguraDaArvore: 1.35,
  // A copa na frente do Líder fica transparente (para ninguém sumir atrás dela)
  transparenciaDaCopa: 0.45,
  // Marcas de aviso do Boss no chão (o jogo estica a imagem)
  avisos: { pisao: 'aviso-circulo', investida: 'aviso-faixa', espinhos: 'aviso-linha' },
}

// Itens no chão (a partida) e nas listas (Mochila, Mercado, Forja): o ícone do item
// Parte 29 (Pablo: "os itens estão enormes"): no chão, o item tem perto de 1/3 da altura de um herói (40 px do mundo).
// tamanhoDoItemNoChao: o lado do ícone (antes 28); semArte: o losango na cor do item, a sombra, o anel do tempo do
// dropado e quanto ele sobe e desce (px do mundo)
export const tamanhoDoItemNoChao = 14
export const itemNoChao = { lado: 9, contorno: 1, brilho: 3, sombra: { largura: 12, altura: 5, abaixo: 7 }, raioDoAnel: 9, espessuraDoAnel: 2, flutuar: 2 }
export const iconeDoItem = (id) => `item-${id}`
export const iconeDoAtributo = (id) => `atributo-${id}`
export const iconeDaHabilidade = (id) => `habilidade-${id}`
export const retratoDaClasse = (classe) => `retrato-${classe}`
// Partes 54, 63 e 64: os heróis grandes (64 × 64, a arte nova): nos pedestais da Preparação e na carroça da Caravana
export const heroiGrande = (classe) => `heroi-grande-${classe}`
// Parte 66: os heróis do ChatGPT nas cenas (com a luz do dia ou da noite) e sentados (a carroça da Caravana)
export const heroiNaCena = (cena, noite, posicao, classe) => `cena-${cena}-${noite ? 'noite' : 'dia'}-${posicao}-${classe}`
export const heroiSentado = (classe) => `sentado-${classe}`
// Partes 60 a 64: as telas ilustradas (assets/arte/cenas/, cópias WEBP da arte em documentacao/arte-chatgpt/telas/): o
// nome do dia e o da noite de cada tela (sem a da noite, o tema escuro escurece a do dia)
export const nomesDasTelasIlustradas = {
  reino: { dia: 'cena-reino-dia', noite: 'cena-reino-noite' },
  mapa: { dia: 'cena-mapa-dia', noite: 'cena-mapa-noite' }, // a noite do Mapa ainda não veio: sem o arquivo, escurece
  telaInicial: { dia: 'cena-tela-inicial-dia', noite: 'cena-tela-inicial-noite' },
  mercado: { dia: 'cena-mercado-dia', noite: 'cena-mercado-noite' },
  forja: { dia: 'cena-forja-dia', noite: 'cena-forja-noite' },
  guilda: { dia: 'cena-guilda-dia', noite: 'cena-guilda-noite' },
  salao: { dia: 'cena-salao-dia', noite: 'cena-salao-noite' },
  arvores: { dia: 'cena-arvore-dia', noite: 'cena-arvore-noite' },
  preparacao: { dia: 'cena-preparacao-dia', noite: 'cena-preparacao-noite' },
}
// O emblema da classe (Guia de Arte, 15/10; como os da Seleção de classe do protótipo): nos lugares pequenos (o HUD da
// partida, as listas), no lugar do quadradinho da cor; nos grandes fica o retrato
export const iconeDaClasse = (classe) => `classe-${classe}`
export const iconeDoOuro = 'ouro'
export const iconeDaPedraDeRetorno = 'pedra-de-retorno'

// Fundo de cada tela: primeiro "fundo-<id da tela>" (por exemplo fundo-mercado), depois o da lista abaixo. A Partida
// não tem fundo (o jogo ocupa tudo).
export const fundosDasTelas = {
  telaInicial: 'fundo-inicio',
  narrativaInicial: 'fundo-inicio',
  login: 'fundo-acesso',
  criarConta: 'fundo-acesso',
  confirmeEmail: 'fundo-acesso',
  esqueciSenha: 'fundo-acesso',
  novaSenha: 'fundo-acesso',
  escolherApelido: 'fundo-acesso',
  selecaoClasse: 'fundo-selecao',
  resumo: 'fundo-resumo',
}

// Cutscene de derrota: as imagens em sequência e quanto tempo cada uma fica (ms)
export const cutsceneDeDerrota = { imagens: ['derrota-1', 'derrota-2', 'derrota-3'], msPorImagem: 2200 }

// Tamanho sugerido de cada grupo (para o npm run conferir:arte avisar de imagem estranha)
export const tamanhosSugeridos = {
  personagem: quadroDosPersonagens,
  mob: 48,
  boss: 128,
  tile: 32,
  icone: 32,
  retrato: 128,
  fundo: { largura: 1920, altura: 1080 },
}

// Tudo o que a lista pede, por grupo, para o npm run conferir:arte mostrar o que já chegou e o que falta
export function arteEsperada() {
  const grupos = []
  const nomesDoBoneco = (id) => {
    const boneco = bonecos[id]
    return boneco.animacoes.flatMap((animacao) => (animacao === 'desmaiado' ? [`${id}-desmaiado`] : direcoes.map((direcao) => `${id}-${animacao}-${direcao}`)))
  }
  grupos.push({ grupo: 'Personagens (faixas de animação)', tipo: 'personagem', nomes: classes.flatMap((classe) => nomesDoBoneco(classe.id)) })
  grupos.push({ grupo: 'Retratos das classes', tipo: 'retrato', nomes: classes.map((classe) => retratoDaClasse(classe.id)) })
  grupos.push({ grupo: 'Ícones das classes (emblemas)', tipo: 'icone', nomes: classes.map((classe) => iconeDaClasse(classe.id)) })
  grupos.push({ grupo: 'Monstros da Floresta (faixas de animação)', tipo: 'mob', nomes: ['lobo', 'aranha', 'javali', 'cervo'].flatMap(nomesDoBoneco) })
  grupos.push({ grupo: 'Boss: Guardião da Floresta', tipo: 'boss', nomes: [...nomesDoBoneco('guardiao'), ...Object.values(arteDaFloresta.avisos)] })
  grupos.push({
    grupo: 'Floresta: chão e obstáculos',
    tipo: 'tile',
    nomes: [
      ...new Set([
        ...arteDaFloresta.grama.filter((nome) => nome !== 'grama'),
        arteDaFloresta.mata,
        ...arteDaFloresta.arvores.flatMap((uma) => uma.nomes),
        arteDaFloresta.arbusto,
        arteDaFloresta.tronco,
        ...Object.values(arteDaFloresta.pedras),
        ...arteDaFloresta.enfeites.nomes,
      ]),
    ],
  })
  grupos.push({ grupo: 'Telas (fundos)', tipo: 'fundo', nomes: [...new Set([...Object.values(fundosDasTelas), ...cutsceneDeDerrota.imagens])] })
  grupos.push({
    grupo: 'Telas ilustradas (dia e noite)',
    tipo: 'fundo',
    nomes: Object.values(nomesDasTelasIlustradas).flatMap((nomes) => [nomes.dia, nomes.noite].filter(Boolean)),
  })
  grupos.push({ grupo: 'Ícones: atributos, ouro e Pedra de Retorno', tipo: 'icone', nomes: [...atributos.map((atributo) => iconeDoAtributo(atributo.id)), iconeDoOuro, iconeDaPedraDeRetorno] })
  grupos.push({
    grupo: 'Ícones: habilidades do beta',
    tipo: 'icone',
    nomes: classes.flatMap((classe) => arvoreDaClasse(classe.id).filter((habilidade) => habilidade.noBeta).map((habilidade) => iconeDaHabilidade(habilidade.id))),
  })
  grupos.push({ grupo: 'Interface: molduras, botões, quadradinhos, barras e selos (Fase 4.5)', tipo: 'interface', nomes: Object.values(arteDaInterface).map((parte) => parte.nome) })
  grupos.push({
    grupo: 'Interface: símbolos das ações, dos tipos de missão e dos lugares do Reino',
    tipo: 'icone',
    nomes: [...Object.keys(acoes).map(arteDaAcao), ...Object.keys(tiposDeMissaoNaTela).map(arteDoTipoDeMissao), ...Object.keys(lugaresDoReino).map(arteDoLugar)],
  })
  grupos.push({
    grupo: 'Ícones: itens',
    tipo: 'icone',
    nomes: Object.values(itens)
      .filter((item) => item.raridade !== 'teste')
      .map((item) => iconeDoItem(item.id)),
  })
  return grupos
}

// A mira do Líder (o triângulo que aponta para o mouse). Parte 29 (Pablo: "comicamente grande"): metade do tamanho,
// fina e colada no corpo. distancia: × o tamanho do personagem, do meio dele até a mira; comprimento e meiaAltura em px
// do mundo; contorno: a espessura da borda
export const miraDoLider = { distancia: 0.72, comprimento: 8, meiaAltura: 4, contorno: 1 }
