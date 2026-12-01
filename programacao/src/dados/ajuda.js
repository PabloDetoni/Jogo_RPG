// O "?" de cada tela (Fase 4.5): uma explicação curta de como ela funciona. A tela sem texto aqui não mostra o "?".
// Os números (preços, partidas, multa) aparecem na própria tela; aqui fica só o jeito de usar.

// A dica da primeira visita (ajustes de 14/10): uma frase que diz para que a tela serve. Aparece na primeira vez em cada
// tela (neste navegador) e fecha com "Entendi" ou Esc; o "?" reabre. "Como funciona" abre o texto completo de baixo.
export const dicasDasTelas = {
  telaInicial: 'Bem-vindo! Clique em Iniciar jogo para entrar com a sua conta ou como convidado. Como jogar explica os controles.',
  login: 'Entre com e-mail e senha para aparecer no ranking, ou jogue como convidado (o progresso fica só neste navegador).',
  criarConta: 'Crie a conta com e-mail e senha (8 ou mais). Depois, confirme o e-mail pelo link que chega na caixa de entrada.',
  confirmeEmail: 'Abra o e-mail que enviamos e clique no link. Depois volte ao Login e entre.',
  esqueciSenha: 'Digite o e-mail da conta: chega um link para criar uma senha nova.',
  novaSenha: 'Escolha a senha nova (8 ou mais) e confirme. Depois é só entrar.',
  administracao: 'Só a equipe, no modo dev. Cada aba fala com o banco, que confere o seu papel e registra o que você fizer.',
  escolherModo: 'Só a equipe vê esta tela. Entrar como dev liga as ferramentas de teste e a Administração, sem mexer no seu progresso de verdade.',
  escolherApelido: 'O apelido é o seu nome no ranking: 3 a 16 letras, números ou _. Não dá para trocar depois.',
  narrativaInicial: 'A história do começo. Clique em Continuar para escolher a sua primeira classe.',
  selecaoClasse: 'Clique numa classe para ver o que ela faz. A escolhida vira o seu primeiro personagem e o Líder.',
  reino: 'O Reino é a sua base entre as partidas. Clique num lugar para entrar; Jogar abre o mapa.',
  mochila: 'Tudo o que você tem no Reino. Clique num item para pegar (o botão direito pega a metade) e solte noutro lugar ou na lixeira.',
  // Mercado, Forja e Guilda não têm dica (Parte 11, decisão do Pablo de 26/11): quem explica o lugar na primeira visita
  // é o NPC (dados/npcs.js, a apresentação); o "?" abre o "Como funciona"
  arvores: 'Distribua os pontos de atributo e aprenda habilidades de cada personagem.',
  salaoGloria: 'O ranking dos jogadores com conta, o seu histórico de partidas e as conquistas.',
  mapa: 'Clique na Floresta para jogar. No Planalto: o castelo volta ao Reino; fazenda, mina e lago são minijogos; o estandarte abre a justa a dois.',
  fazenda: 'Minijogo: clique nas plantas maduras antes que murchem.',
  mina: 'Minijogo: clique 3 vezes em cada pedra para quebrar.',
  lago: 'Minijogo: quando a boia afundar, clique rápido.',
  duelo: 'Duelo para 2 jogadores no mesmo teclado: Jogador 1 com A, D, W, S e F; Jogador 2 com as setas e L. Melhor de 3.',
  tipoDePartida: 'Escolha como jogar: só com os seus personagens, com os contratados da Guilda ou online, com outros jogadores (só com conta).',
  partidaOnline: 'Abra uma partida para os amigos entrarem, ou procure as partidas abertas na sua rede. A partida online não vale para o ranking.',
  justa: 'Justa para 2 jogadores no mesmo teclado: acerte as notas na linha para somar força e escolha atacar ou defender antes do choque.',
  salaEmRede: 'Protótipo do multiplayer em rede: um abre a sala e passa o código; os outros entram com ele, cada um no seu computador.',
  passeioEmRede: 'Passeio em rede: cada um anda com o seu herói (W A S D ou as setas). Nada do passeio muda o save.',
  pontoPartida: 'A Caravana: comece no início de graça ou pague para começar mais à frente. Mais longe é mais caro, mais difícil e a fuga custa mais.',
  preparacao: 'Escolha o Líder e o que levar na mochila. Depois, Começar partida.',
  partida: 'WASD ou as setas andam, o mouse mira e o clique ataca. Tab abre o mapa; a tecla das aspas ou I, a mochila. Q volta ao Reino; F foge.',
  resumo: 'Como foi a partida e o que você ganhou. Só o ouro paga taxa; o XP nunca.',
}

// No toque (celular e tablet, Parte 14): as dicas que falam de teclas e do mouse. As outras só trocam "clique" por
// "toque" (regras/toque.js, textoParaOToque).
export const dicasNoToque = {
  mochila: 'Tudo o que você tem no Reino. Toque num item para pegar (segurar pega a metade) e toque noutro lugar ou na lixeira.',
  mapa: 'Toque na Floresta para jogar. No Planalto, o castelo volta ao Reino e a fazenda, a mina e o lago abrem os minijogos.',
  duelo: 'Duelo para 2 jogadores no mesmo aparelho: cada um usa o joystick e o botão de poder do seu lado. Melhor de 3.',
  justa: 'Justa para 2 jogadores no mesmo aparelho: cada um toca as 4 pistas da sua metade e os botões Atacar e Defender.',
  partida: 'O polegar esquerdo anda (o joystick aparece onde encostar); o botão grande ataca o inimigo mais perto (arraste para mirar; o Arqueiro segura e solta). Em cima: mochila, mapa, pausa e "Mais" (voltar, fugir, mudo).',
}

export const ajudaDasTelas = {
  reino: [
    'O Reino é a sua base entre as partidas. Cada lugar faz uma coisa:',
    'Guilda: aceitar missões e contratar personagens. Mercado: comprar, vender e trocar itens. Forja: equipar os personagens e fabricar equipamento.',
    'Mochila: tudo o que você tem. Árvores: distribuir pontos de atributo e aprender habilidades. Jogar: abrir o mapa e começar uma partida.',
    'Em cima ficam o seu Líder, o ouro e a missão que você está fazendo.',
  ],
  mochila: [
    'Aqui ficam todos os itens que você tem no Reino. Cada quadradinho é um item: o número no canto é a quantidade, e a cor da borda é a raridade (cinza comum, verde incomum, azul raro, laranja especial).',
    'Mexa nos itens com o mouse, como num inventário: o clique pega a pilha inteira, o botão direito pega a metade; clique noutro quadradinho para pôr (ou trocar de lugar). O detalhe ao lado mostra o último item clicado; passar o mouse mostra um resumo.',
    'Os botões de cima apagam os itens de outros tipos, sem tirar ninguém do lugar. A arrumação vale enquanto a tela está aberta.',
    'Para descartar, solte o item da mão na lixeira (ou use Descartar… no detalhe): o jogo pergunta antes, e o item some para sempre. Cancelar devolve para a grade. Para ganhar ouro com ele, venda no Mercado.',
  ],
  mercado: [
    'Comprar: escolha uma oferta e veja quanto ouro fica depois. As ofertas com ★ mudam com as partidas jogadas.',
    'Vender: a sua Mochila, com quanto o Mercado paga por cada item (metade do preço). Equipamento se vende na Forja.',
    'Trocar: você dá os itens da esquerda e recebe os da direita, sem ouro. O que falta aparece em vermelho.',
    'Catálogo: tudo o que existe no beta e de onde vem. O que você ainda não encontrou aparece apagado.',
  ],
  forja: [
    'Equipar: escolha o personagem e clique num dos 7 espaços em volta do boneco. Ao lado aparecem os itens da Mochila que servem ali; antes de equipar, o jogo mostra os atributos antes e depois (verde sobe, vermelho desce).',
    'Arma e escudo são só da própria classe; capacete, peitoral, calças, botas e manoplas servem para todas.',
    'Comprar e Vender: equipamento comum à venda, e a Forja paga metade do preço pelo que você vende.',
    'Fabricar: a receita mostra os materiais (tem/precisa), o ouro e o resultado. O botão só acende quando você tem tudo.',
  ],
  guilda: [
    'Missões: o quadro tem um cartaz por missão. Aceite uma (só uma por vez); o progresso conta a partir daí e soma entre as partidas. Cumprida, Entregar dá a recompensa; Abandonar custa uma multa.',
    'Contrato temporário: o personagem vai junto por algumas partidas, com nível e equipamento fixos; não ganha XP nem pode ser Líder.',
    'Contrato permanente: o personagem fica para sempre, começa no nível 1, ganha XP e pode ser Líder.',
  ],
  arvores: [
    'Cada personagem tem os seus pontos. Em Atributos, use + e − (o pentágono mostra como fica) e Aplicar para fixar; só o pergaminho de redefinição devolve os pontos.',
    'Em Habilidades, cada ponto evolui uma habilidade até o nível 5; a próxima do ramo libera quando a anterior chega ao 5. Até 3 ativas vão nas teclas 1 a 3.',
  ],
  salaoGloria: [
    'O ranking mostra só jogadores com conta. Os 3 primeiros ficam em destaque, e a sua linha também (com conta).',
    'Minhas partidas (com conta) é o seu histórico. Conquistas mostra o progresso de cada uma e o que ela dá.',
  ],
  mapa: [
    'Clique num lugar do mapa (passe o mouse para ver o nome). No beta, só a Floresta (embaixo à esquerda) está aberta; a Tundra, o Vulcânico e o Deserto aparecem com cadeado.',
    'No Planalto, no meio: o castelo volta ao Reino; a Fazenda (os campos e o moinho), a Mina (a entrada na montanha) e o Lago (com a cachoeira) são minijogos rápidos: dão recursos e XP, sem taxa e sem contar como partida, com algumas rodadas por dia.',
  ],
  pontoPartida: [
    'A Caravana leva o grupo a uma zona neutra mais à frente no bioma (nunca dentro de uma região). O início é de graça.',
    'O preço cresce com a distância. Ele só sai do seu ouro no fim da partida; se a partida cair (aba fechada, queda), nada é cobrado.',
    'Quanto mais longe, mais difíceis os mobs e maior a taxa da fuga.',
  ],
  preparacao: [
    'Escolha o Líder (só personagens permanentes) e o que vai na mochila da partida.',
    'À esquerda, o que dá para levar da Mochila do Reino; clique para passar 1 para a direita (a mochila da partida). Clique na direita para devolver.',
    'A barra mostra o peso: a capacidade vem da Força do grupo, e o que você coletar na partida também ocupa. Os itens só saem da Mochila do Reino no fim da partida, e só o que foi usado.',
  ],
  selecaoClasse: ['Clique numa classe para ver o papel dela e o pentágono dos atributos. Escolher é para sempre: ela vira o seu primeiro personagem e o Líder.'],
  resumo: ['O resultado da partida, o tempo, a pontuação e o que você ganhou. Só o ouro paga taxa; o XP nunca.'],
  fazenda: ['Clique nas plantas maduras (douradas) antes que murchem. Cada uma dá trigo e XP; às vezes vem algo raro.'],
  mina: ['Clique 3 vezes em cada pedra para quebrar. Cada pedra dá minério de ferro e XP; às vezes vem um cristal.'],
  lago: ['Quando a boia afundar, clique rápido. Antes da hora, o peixe foge. Cada peixe dá XP; às vezes vem uma pérola.'],
  duelo: [
    'O duelo para 2 jogadores no mesmo aparelho (o multiplayer local): quem zerar a vida do outro ganha a rodada; quem ganhar 2 rodadas vence.',
    'Jogador 1: A e D andam, W pula, S agacha e F solta o poder. Jogador 2: as setas andam, pulam e agacham e L solta o poder. No celular, cada um usa o joystick e o botão de poder do seu lado.',
    'Dois toques rápidos para um lado: dash (para a frente, ele empurra e machuca). Segurar para trás: defende. Segurar o poder carrega um poder forte, que quebra a defesa. Poder contra poder: os dois somem.',
    'É só diversão: não dá XP nem ouro, não entra no ranking e não gasta as rodadas do dia.',
  ],
  justa: [
    'A justa para 2 jogadores no mesmo aparelho (o multiplayer local): dois cavaleiros, um em cada ponta da arena. A cada rodada as notas caem no ritmo; cada acerto na linha soma força (bem no meio, um acerto perfeito, soma mais). Errar não tira força, só quebra a sequência.',
    'Jogador 1: as pistas W A S D, E ataca e R defende. Jogador 2: as setas, N ataca e M defende (também valem o ponto (.) para atacar, a tecla depois dele (; no teclado brasileiro, / no americano) para defender, o Ctrl e o Shift da direita e o 1 e o 2 do teclado numérico). No celular, cada um toca as pistas da sua metade e os botões Atacar e Defender.',
    'Atacar ou defender: aperte quantas vezes quiser durante a rodada; vale a última, e ela fica escondida até o choque. Sem escolher, você defende.',
    'No choque: ataque contra ataque, os dois levam a força do outro; defesa contra defesa, nada; ataque contra defesa, o ataque com mais força quebra a defesa e tira a diferença (com menos ou a mesma força, a defesa segura). A cada rodada as notas caem mais rápido. Quem zerar a vida do outro vence.',
    'É só diversão: não dá XP nem ouro, não entra no ranking e não gasta as rodadas do dia.',
  ],
  tipoDePartida: [
    'Partida normal: você e os seus personagens; os aliados lutam com a IA. Os contratados da Guilda ficam no Reino e o contrato não gasta.',
    'Partida com NPCs: o mesmo, com os contratados da Guilda junto (cada contrato temporário gasta uma partida). Sem ninguém contratado, o cartão fica cinza.',
    'Partida online: com outros jogadores, cada um no seu computador. Só com conta e logado; não vale para o ranking.',
  ],
  partidaOnline: [
    'Abrir partida: você é o anfitrião e o Líder do grupo. Os amigos pedem para entrar e você aceita ou recusa; dá para tirar alguém antes de começar.',
    'Procurar partidas: a lista das partidas abertas na mesma rede (a mesma internet de casa). Escolha uma classe que ninguém da sala escolheu e peça para entrar. Também dá para entrar pelo código de 5 letras.',
    'Cada um ganha no próprio save o XP do seu herói e a sua parte do ouro. A partida online não vale para o ranking.',
  ],
  salaEmRede: [
    'O protótipo do multiplayer em rede (Parte 40, só no npm run dev). Um jogador "Abre a sala": ele é o anfitrião e manda no jogo. O jogo mostra um código de 5 letras.',
    'Os outros, cada um no seu computador (ou numa janela anônima), "Entram na sala" com o código. Com todos na lista, o anfitrião começa o passeio.',
    'No passeio, todos andam juntos pela Floresta (ainda sem monstros), cada um com o seu herói. O passeio não dá nem tira nada do save.',
  ],
  passeioEmRede: [
    'Ande com W A S D ou as setas. Os heróis dos outros jogadores aparecem andando suave (um pouquinho no passado, entre os dois últimos lugares que chegaram).',
    'Se um convidado sair, a IA volta a controlar o herói dele. Se quem abriu a sala sair, o passeio acaba para todos, sem perder nada.',
  ],
}
