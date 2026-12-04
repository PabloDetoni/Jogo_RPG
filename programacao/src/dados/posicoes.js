// Posições de tudo o que aparece nas telas, em porcentagem da caixa 16:9.
// x vai de 0 (esquerda) a 100 (direita); y vai de 0 (topo) a 100 (base).
// O número é o CENTRO do elemento. "grande: true" deixa o botão maior; "principal: true" pinta a ação principal da tela
// (o vermelho e dourado do JOGAR, visual novo de 20/10; o "grande" também é principal).
// Quando a arte entrar, ajuste só os números daqui.
// "toque" (Parte 14): outro lugar só no celular e no tablet, onde o texto é maior ({ x, y } e "altura", a altura máxima
// em % da tela: o bloco rola por dentro quando não cabe). Sem "toque", o lugar é o mesmo do computador.
// Dentro das janelas (Configurações, Pausa, Como jogar) os botões ficam em coluna, sem posição.

export const posicoes = {
  // Valem para todas as telas
  titulo: { x: 50, y: 11 },
  trilha: { x: 50, y: 3.6 }, // "Reino › Forja › Equipar" (ajustes de 14/10)
  dica: { x: 50, y: 22 }, // a dica da primeira visita, logo abaixo do título
  cantos: {
    // Parte 16: os botões do canto ganharam o símbolo (mais largos): um pouco mais para dentro
    salaoGloria: { x: 10, y: 11, toque: { x: 12.5 } },
    configuracoes: { x: 91.2, y: 11, toque: { x: 87.5 } },
    ajuda: { x: 81.6, y: 11, toque: { x: 73.5, y: 12.5 } }, // o "?" (Fase 4.5): como a tela funciona; no toque, um pouco abaixo da trilha
  },
  avisos: { x: 50, y: 30 }, // mensagens por cima da tela (partida descartada, aba ocupada...)
  avisosDeConquista: { x: 86, y: 22 }, // conquista nova (Fase 4.5): no canto, some sozinha, não tapa as abas

  // ---------- Acesso ----------
  telaInicial: {
    // Parte 61: o nome no céu e os botões no chão de terra do acampamento (os heróis e a fogueira ficam no meio)
    nome: { x: 50, y: 30, toque: { y: 30 } }, // o nome do jogo, grande (Parte 13: dados/jogo.js), abaixo da dica da primeira visita
    iniciarJogo: { x: 50, y: 89, grande: true, toque: { x: 38, y: 91 } }, // o botão principal (vermelho e dourado, como o JOGAR)
    comoJogar: { x: 50, y: 97, toque: { x: 68, y: 91 } },
  },
  // Fase 2: as mensagens (e-mail confirmado, senha errada, conta em uso...) ficam logo abaixo do título
  login: {
    mensagem: { x: 50, y: 19 },
    continuar: { x: 50, y: 27, toque: { y: 22 } }, // "Continuar como ...": a conta que o Supabase lembra neste navegador
    email: { x: 50, y: 36, toque: { y: 34 } },
    senha: { x: 50, y: 47, toque: { y: 50 } },
    entrar: { x: 50, y: 57, principal: true, toque: { y: 62.5 } },
    reenviar: { x: 72, y: 57, toque: { x: 78, y: 62.5 } }, // só com o e-mail ainda não confirmado (RF04)
    criarConta: { x: 38, y: 67, toque: { x: 36, y: 74 } },
    esqueciSenha: { x: 62, y: 67, toque: { x: 64, y: 74 } },
    jogarComoConvidado: { x: 50, y: 78, toque: { y: 85 } },
    avisoConvidado: { x: 50, y: 86, toque: { x: 57, y: 94.5 } },
    voltar: { x: 10, y: 90, toque: { y: 25 } },
  },
  // Parte 70: a confirmação da senha (os 4 campos, cada um com a mensagem do Zod embaixo)
  criarConta: {
    mensagem: { x: 50, y: 17 },
    email: { x: 50, y: 27, toque: { y: 26 } },
    senha: { x: 50, y: 38, toque: { y: 39 } },
    confirmacao: { x: 50, y: 49, toque: { y: 52 } },
    apelido: { x: 50, y: 60, toque: { y: 65 } },
    regras: { x: 50, y: 71.5, toque: { y: 76 } },
    criarConta: { x: 50, y: 80, principal: true, toque: { y: 85 } },
    voltarAoLogin: { x: 10, y: 90, toque: { y: 92 } },
  },
  confirmeEmail: {
    mensagem: { x: 50, y: 38 },
    resposta: { x: 50, y: 52 },
    reenviar: { x: 50, y: 62 },
    voltarAoLogin: { x: 10, y: 90 },
  },
  esqueciSenha: {
    boasVindas: { x: 50, y: 23 }, // Parte 53
    email: { x: 50, y: 36 },
    enviar: { x: 50, y: 50 },
    mensagem: { x: 50, y: 62 },
    voltarAoLogin: { x: 10, y: 90 },
  },
  // Aberta pelo link de senha nova do e-mail (RF06)
  novaSenha: {
    explicacao: { x: 50, y: 22 },
    senha: { x: 50, y: 34 },
    repetir: { x: 50, y: 46 },
    salvar: { x: 50, y: 58 },
    mensagem: { x: 50, y: 69 },
    voltarAoLogin: { x: 10, y: 90 },
  },
  // Conta sem apelido (criada fora do jogo, ou o apelido foi tomado entre o cadastro e a confirmação)
  // Parte 15: "Jogar normalmente" ou "Entrar como dev" (só a equipe)
  escolherModo: {
    saudacao: { x: 50, y: 30 },
    opcoes: { x: 50, y: 60 },
  },
  // Parte 15: a Administração (abas no alto, o conteúdo rola por dentro)
  administracao: {
    conteudo: { x: 50, y: 21, toque: { altura: 70 } },
    voltarAoReino: { x: 10, y: 92 },
  },
  escolherApelido: {
    explicacao: { x: 50, y: 24 },
    apelido: { x: 50, y: 38 },
    confirmar: { x: 50, y: 50 },
    mensagem: { x: 50, y: 61 },
    voltarAoLogin: { x: 10, y: 90 },
  },
  narrativaInicial: {
    texto: { x: 50, y: 45 },
    continuar: { x: 50, y: 75 },
  },
  // Clicar numa classe mostra a descrição e o pentágono dela; "Escolher" confirma (TASK-071)
  selecaoClasse: {
    instrucao: { x: 50, y: 21 },
    guerreiro: { x: 18, y: 31 },
    mago: { x: 34, y: 31 },
    tanque: { x: 50, y: 31 },
    sacerdote: { x: 66, y: 31 },
    arqueiro: { x: 82, y: 31 },
    detalhe: { x: 50, y: 61 },
    escolher: { x: 50, y: 89, grande: true },
  },

  // ---------- Reino ----------
  // Partes 60 e 61: o Reino é a imagem ilustrada (dados/cenasIlustradas.js, com os polígonos de clique); as peças do
  // Pablo em camadas saíram.

  // npc: a conversa com o NPC do lugar (Parte 9); falarComNpc: o botão que volta à conversa
  guilda: {
    abas: { x: 50, y: 25 },
    conteudo: { x: 50, y: 29.5, toque: { altura: 55 } }, // preso pelo topo (ConteudoComAbas noTopo): as cartas e o quadro não sobem nas abas
    voltarAoReino: { x: 10, y: 90 },
    npc: { x: 50, y: 55 },
    falarComNpc: { x: 27, y: 90, toque: { x: 34 } },
  },
  mercado: {
    abas: { x: 50, y: 25 },
    conteudo: { x: 50, y: 57, toque: { y: 56, altura: 56 } },
    voltarAoReino: { x: 10, y: 90 },
    npc: { x: 50, y: 55 },
    falarComNpc: { x: 27, y: 90, toque: { x: 34 } },
  },
  forja: {
    abas: { x: 50, y: 25 },
    conteudo: { x: 50, y: 57, toque: { y: 58, altura: 52 } },
    voltarAoReino: { x: 10, y: 90 },
    npc: { x: 50, y: 55 },
    falarComNpc: { x: 27, y: 90, toque: { x: 34 } },
  },
  mochila: {
    conteudo: { x: 50, y: 53, toque: { altura: 62 } },
    voltarAoReino: { x: 10, y: 90 },
  },
  arvores: {
    abas: { x: 50, y: 25 },
    conteudo: { x: 50, y: 30, toque: { altura: 54 } }, // preso pelo topo (ConteudoComAbas noTopo)
    voltarAoReino: { x: 10, y: 90 },
  },
  // Parte 70 (DW2): a área protegida (/conta)
  minhaConta: {
    conteudo: { x: 50, y: 48 },
    sair: { x: 62, y: 88, principal: true },
    voltar: { x: 10, y: 90 },
  },
  salaoGloria: {
    abas: { x: 50, y: 25 },
    conteudo: { x: 50, y: 29.5, toque: { altura: 54 } }, // Parte 16: preso pelo topo (ConteudoComAbas noTopo), como a Guilda
    voltar: { x: 10, y: 90 },
  },

  // ---------- Mapa e partida ----------
  // Parte 61: o Mapa é a imagem ilustrada (dados/cenasIlustradas.js, com os polígonos dos biomas e do Planalto)
  mapa: {
    arenaDeTeste: { x: 8, y: 93, toque: { x: 10, y: 91 } }, // só no npm run dev (em % da tela, como os botões)
  },
  // Usada pelas telas de Fazenda, Mina e Lago
  minijogo: {
    mensagem: { x: 50, y: 45 },
    voltarAoMapa: { x: 10, y: 90 },
  },
  pontoPartida: {
    bioma: { x: 50, y: 21 },
    // a Caravana (Parte 7): o mapa e a lista das paradas; Parte 25: o cocheiro à esquerda
    paradas: { x: 65, y: 56, toque: { x: 67, y: 56, altura: 70 } },
    cocheiro: { x: 17, y: 49, toque: { x: 17, y: 53, altura: 62 } },
    inicio: { x: 50, y: 32 },
    facil: { x: 50, y: 43 },
    media: { x: 50, y: 53 },
    dificil: { x: 50, y: 63 },
    muitoDificil: { x: 50, y: 73 },
    voltarAoMapa: { x: 10, y: 90 },
  },
  preparacao: {
    tituloLider: { x: 25, y: 25 },
    lideres: { x: 25, y: 50 },
    mochila: { x: 70, y: 48, toque: { y: 49.5, altura: 60 } }, // no toque, rola por dentro (não encosta no "?" nem no Começar)
    comecarPartida: { x: 80, y: 88, grande: true },
    voltarAoReino: { x: 10, y: 90 },
    voltarAoMapa: { x: 27, y: 90, toque: { x: 33 } },
  },
  // HUD (faixa de cima) e barra de teste (faixa de baixo) têm a altura de dados/arenaDeTeste.js.
  // Configurações fica dentro da faixa do HUD, no canto direito (menor que nas outras telas), para não cobrir a área
  // jogável. As contagens do Q e da fuga e as mensagens ficam logo abaixo do HUD (HudDaPartida.jsx).
  partida: {
    configuracoes: { x: 92.4, y: 3.2, toque: { x: 90, y: 6.5 } }, // em cima à direita, logo acima do minimapa (ajustes de 14/10)
    dica: { x: 50, y: 68 }, // a dica da primeira partida, em cima da barra de ações
  },
  cutsceneDerrota: {
    mensagem: { x: 50, y: 45 },
    continuar: { x: 50, y: 75 },
  },
  resumo: {
    resultado: { x: 50, y: 25 },
    pendente: { x: 83, y: 27 }, // Parte 70: a pontuação de quem jogou sem conta (no toque, o botão "registrar")
    registrar: { x: 50, y: 88, toque: { x: 50 } },
    detalhes: { x: 50, y: 55 },
    jogarNovamente: { x: 38, y: 88, toque: { x: 18 } },
    voltarAoReino: { x: 62, y: 88, principal: true, toque: { x: 82 } },
  },
}
