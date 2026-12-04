// Os NPCs do Reino (RF57, Parte 9 de 11/2026): quem atende no Mercado, na Forja e na Guilda.
// PROVISÓRIO – substituir pelo do grupo: os nomes, as apresentações e as falas são um rascunho (o Uener revisa). O
// texto fica todo aqui, para o grupo reescrever sem mexer em código.
// - apresentacao: as partes do balão na primeira visita (o tutorial do lugar); depois, uma fala sorteada de "falas";
// - falas (Parte 69): de 10 a 15 por NPC, no jeito dele, com dicas do jogo e da história; o "Próxima fala" passa para a
//   seguinte, em ciclo (regras/npcs.js, proximaFala);
// - menu: cada opção abre uma aba da tela ("aba") com a cor e o símbolo de uma ação (dados/interface.js);
// - aparencia: o boneco em blocos do NPC (o mesmo dos personagens, regras/bonecos.js), com o detalhe do ofício.
export const npcs = {
  comerciante: {
    nome: 'Bartolomeu',
    oficio: 'comerciante',
    lugar: 'mercado',
    apresentacao: [
      'Ora, ora! Um cliente novo! Bartolomeu, a seu dispor: o melhor comerciante deste lado das muralhas.',
      'Aqui você compra poções e aceleradores, vende o que trouxer da Floresta e troca uma coisa por outra.',
      'As ofertas com estrela mudam depois de algumas partidas. Volte sempre, e traga ouro!',
    ],
    falas: [
      'Poções fresquinhas! Quase não explodem!',
      'Pele de lobo? Eu compro. Lobo inteiro, não.',
      'Se o preço parece alto, é porque a qualidade é alta. Quase sempre.',
      'Dizem que tem goblin na Média. Ótimo para o comércio de orelhas.',
      'Um aventureiro sem poção é um aventureiro com pressa de voltar.',
      'Leve uma poção a mais! Na Floresta, o caminho de volta é sempre mais comprido que o de ida.',
      'As ofertas com estrela mudam depois de algumas partidas. Quem espera demais fica olhando a vitrine!',
      'A Igreja compra muita erva de cura comigo. Aquele Sacerdote de vocês sabe o que faz, viu?',
      'Mochila cheia não pega mais nada do chão. Venda o que sobra aqui e volte leve!',
      'Trocar é a arte de dar o que sobra pelo que falta. E eu sou um artista!',
      'Teia da Aranha-Mãe? Gruda que é uma beleza. Traga, que eu dou um jeito de vender.',
      'Ouro que fica na Floresta não volta. Ouro gasto aqui vira coisa boa. Pense nisso!',
    ],
    menu: [
      { id: 'comprar', rotulo: 'Comprar', aba: 'comprar', acao: 'comprar' },
      { id: 'vender', rotulo: 'Vender', aba: 'vender', acao: 'vender' },
      { id: 'trocar', rotulo: 'Trocar', aba: 'trocar', acao: 'trocar' },
    ],
    aparencia: { cor: 0xc9822e, chapeu: 'chapeuDeAba', detalhe: 'bigode' },
  },
  ferreiro: {
    nome: 'Gunnar',
    oficio: 'ferreiro',
    lugar: 'forja',
    apresentacao: [
      'Hmpf. Mais um que quer brincar de herói. Gunnar. Ferreiro. Quarenta anos batendo ferro.',
      'Aqui você equipa o seu grupo, compra e vende equipamento e fabrica peças com o que arrancar dos monstros.',
      'E não me traga equipamento sujo de gosma de aranha. Odeio aranha. Odeio todos eles.',
    ],
    falas: [
      'Monstro bom é monstro virado em couro.',
      'Essa espada aí já viu dias melhores. Você também.',
      'Na minha época, goblin tinha medo de gente.',
      'Fabricar? Traga o material e não me apresse.',
      'Se quebrar, a culpa é sua. Se não quebrar, o mérito é meu.',
      'Lobo anda em bando. Derrube o Alfa primeiro, ou fique conversando com os dentes deles.',
      'Aranha. Odeio aranha. A Mãe delas cospe teia que prende até bota de ferro.',
      'O Ogro lá do fundo quebrou três escudos meus. Três! E ainda devolveram amassados.',
      'Goblin de acampamento tem Xamã. Derrube o Xamã antes, senão eles ficam se remendando.',
      'Equipamento bom pede nível. Não adianta espada grande em braço fraco.',
      'Escudo bom é o que volta inteiro. Pergunte ao seu Tanque.',
      'Na minha época não tinha Caravana. A gente ia a pé e voltava mancando. E reclamava menos.',
    ],
    menu: [
      { id: 'equipar', rotulo: 'Equipar', aba: 'equipar', acao: 'equipar' },
      { id: 'comprar', rotulo: 'Comprar', aba: 'comprar', acao: 'comprar' },
      { id: 'vender', rotulo: 'Vender', aba: 'vender', acao: 'vender' },
      { id: 'fabricar', rotulo: 'Fabricar', aba: 'fabricar', acao: 'fabricar' },
    ],
    aparencia: { cor: 0x8a6a52, chapeu: null, detalhe: 'avental', barba: 0xd9d4cc },
  },
  mestre: {
    nome: 'Mestra Isolda',
    oficio: 'mestre da Guilda',
    lugar: 'guilda',
    apresentacao: [
      'Bem-vindo à Guilda dos Aventureiros. Sou Isolda, a mestra daqui.',
      'No quadro de missões você aceita um trabalho por vez; o progresso conta entre as partidas.',
      'E, quando quiser companhia na Floresta, contrate um aventureiro: por algumas partidas ou para sempre.',
    ],
    falas: [
      'O quadro está cheio hoje. A Floresta anda agitada.',
      'Um grupo bem montado vale mais que uma espada cara.',
      'Missão abandonada tem multa. Escolha com calma.',
      'Ouvi falar de um Ogro no fim da Floresta. Que tal?',
      'Contratei um Tanque ontem. Ele ainda está segurando a porta.',
      'A Igreja patrocina os Sacerdotes. Quem começa com um ganha da Guilda um Guerreiro protetor.',
      'A Floresta tem degraus: a Fácil, a Média, a Difícil e o domínio do Ogro. Respeite a ordem.',
      'Um herói que cai não morre. O grupo pode levantá-lo, se ninguém estiver atacando por perto.',
      'Contrato temporário dura algumas partidas. O permanente é para quem já provou o seu valor.',
      'Honra não se compra no Mercado. Ela se conquista voltando com o grupo inteiro.',
      'O Deserto, a Tundra e o Vulcão continuam fechados. Por ora, a Floresta já basta.',
      'Fugir não é vergonha. Perder o grupo por orgulho, sim.',
    ],
    menu: [
      { id: 'missoes', rotulo: 'Missões', aba: 'missoes', acao: 'aceitar' },
      { id: 'contratos', rotulo: 'Contratos', aba: 'contratoTemporario', acao: 'contratar' },
    ],
    aparencia: { cor: 0x3f5aa8, chapeu: 'chapeuComPena', detalhe: null },
  },
  // Parte 25: o cocheiro da Caravana (na tela da Caravana, antes de cada partida). O menu fica vazio: as paradas estão
  // sempre ao lado, no mapa e na lista
  cocheiro: {
    nome: 'Seu Tobias',
    oficio: 'cocheiro da Caravana',
    lugar: 'caravana',
    apresentacao: [
      'Ôa, ôa! Tobias, cocheiro da Caravana. Eu levo o seu grupo a vários lugares da Floresta, mas só passo pelas zonas seguras: no meio dos bichos, a carroça não entra.',
      'Quanto mais longe, mais caro, e fica bem caro lá pro fundo. O ouro só sai no fim da partida; se der errado no caminho, não cobro nada.',
      'E só levo aonde você já esteve: o que ainda não conhece fica trancado no mapa, com cadeado. Escolha a parada e suba!',
    ],
    falas: [
      'Para onde vamos hoje? O cavalo já comeu.',
      'Zona segura é zona segura. O resto é com você.',
      'Lá pro fundo é caro porque o cavalo também tem medo do Ogro.',
      'Segura firme na curva do rio!',
      'Paga no fim, que eu confio. Quase sempre.',
      'Só paro em zona segura. Já perdi uma roda para um javali, e nunca mais!',
      'Lugar que você ainda não viu fica trancado no meu mapa. Explore, que depois eu levo.',
      'A Floresta vai do pé das montanhas até o mar. Eu já vi as duas pontas. De longe.',
      'O cavalo não gosta do Brejo. Eu também não. Cheira a veneno e a coisa pior.',
      'Se a partida der errado, não cobro nada. Sou cocheiro, não carrasco!',
      'Dizem que o Ogro mora lá no fundo, depois da mata grossa. Eu é que não vou conferir.',
      'A Mestra Isolda diz que grupo com Sacerdote volta mais. Eu acredito: os que voltam pagam!',
    ],
    menu: [],
    aparencia: { cor: 0x426e42, chapeu: 'chapeuDeAba', detalhe: 'bigode' },
  },
}

// O NPC de cada lugar
export const npcDoLugar = (lugar) => Object.entries(npcs).find(([, npc]) => npc.lugar === lugar)?.[0] ?? null
