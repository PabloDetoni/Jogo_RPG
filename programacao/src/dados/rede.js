// O MULTIPLAYER EM REDE (Parte 40, protótipo da Fase Extra; o desenho completo em documentacao/Multiplayer.md).
// Um jogador "Abre a sala" (o anfitrião, que manda no jogo) e os outros "Entram na sala" com o código. A conversa passa
// pelo Supabase Realtime (Broadcast para as mensagens, Presence para quem está na sala); sem o Supabase, ou com
// ?rede=local no endereço, pelo BroadcastChannel do navegador (só entre abas do mesmo navegador, para testar).
// Tempos em ms; distâncias em pixels do mundo.
export const rede = {
  // o código da sala: 5 letras, sem as que se confundem (I, O, 0, 1)
  codigo: { tamanho: 5, letras: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' },
  maximoDeJogadores: 5, // heróis no grupo da partida (um por classe)
  // Parte 47: jogadores numa sala (o anfitrião e os convidados). O plano grátis do Realtime aceita 100 mensagens por
  // segundo no projeto, e cada envio conta 1 + 1 por quem recebe: com 5 jogadores andando em combate seriam ~250 por
  // segundo; com 3, no máximo ~90 (a conta em documentacao/Multiplayer.md). Os outros heróis do grupo ficam com a IA.
  jogadoresNaSala: 3,
  // quantas vezes por segundo cada um manda: o anfitrião manda o grupo; o convidado manda o próprio herói. Parado, só
  // de vez em quando (para o plano grátis do Realtime: ver Multiplayer.md)
  msEntreEstados: 100, // anfitrião: 10 por segundo andando (Parte 47: era 12,5; ver jogadoresNaSala)
  msEntreComandos: 100, // convidado: 10 por segundo andando (Parte 47: era 15)
  msParado: 500, // parado: 2 por segundo
  distanciaQueConta: 1.5, // mudou menos que isto (e a mira menos que 0,05 rad): não precisa mandar
  // a interpolação: os outros aparecem este tanto no passado, entre os dois últimos estados que chegaram
  atrasoDaInterpolacao: 150,
  maximoDeAmostras: 20,
  extrapolarAte: 120, // sem estado novo, continua andando no mesmo rumo só este tanto e para
  teletransporteAcima: 160, // a diferença maior que isto: aparece direto no lugar (nasceu, voltou, teletransporte)
  // o anfitrião confere o passo de cada convidado: no máximo a velocidade dele × o tempo × a folga, mais um pouquinho
  folgaDoPasso: 1.6,
  pixelsDeSobra: 10,
  velocidadeMaxima: 420, // nenhum herói anda mais que isto (px/s), nem com o Tônico ligeiro
  // Parte 69: a esquiva do convidado anda 160 px em 0,15 s, bem mais que o passo normal. O anfitrião dá um crédito de
  // "distanciaExtra" px, gasto em até "msDaEsquiva", no máximo uma vez a cada "msEntreEsquivas" (a recarga é 0,8 s).
  // Sem isso, cada esquiva era cortada, o herói do convidado ficava para trás no anfitrião e, passando do limite, o
  // convidado era puxado de volta (o "teleporte enquanto anda")
  esquivaDoConvidado: { distanciaExtra: 190, msDaEsquiva: 350, msEntreEsquivas: 700 },
  // Parte 69: o meu herói, no convidado, só volta para onde o anfitrião diz se a diferença passar disto. O anfitrião mostra
  // o convidado ~150 ms no passado (a interpolação) mais o atraso da rede: andando e esquivando, a diferença normal chega
  // a uns 250 px, e o limite antigo (160) puxava o herói de volta sem motivo
  correcaoDoProprioAcima: 480,
  // sem mensagem do convidado por este tempo, a IA volta a controlar o herói dele; do anfitrião, a partida acaba
  msSemNoticiaDoConvidado: 4000,
  msSemNoticiaDoAnfitriao: 6000,
  // Parte 45: os mobs que vão no estado (só os perto de algum jogador; o plano grátis conta os bytes e as mensagens) e
  // quanto tempo o convidado espera sem ver um mob antes de tirá-lo da tela (ele ficou longe de todos)
  mobsNoEstado: 30,
  raioDosMobs: 520,
  msSemVerOMob: 2500,
  msParaCarregar: 20000, // o prazo começa depois disto: a Floresta pode demorar a abrir num computador e não no outro
  // Parte 47: os itens do chão perto dos convidados (vão no estado só quando mudam, ou de tempos em tempos), quanto o
  // convidado pode estar longe do item para o anfitrião deixar pegar (o raio de pegar do jogo, com a folga da rede), o
  // resumo do ouro e do XP da partida (para a prévia do "Sair com a minha parte") e quanto o convidado espera a parte
  itensNoEstado: 40,
  raioDosItens: 520,
  folgaParaPegar: 60,
  msEntreResumos: 1000,
  msEntreItens: 2000,
  msEsperandoAParte: 6000,
  // o que um convidado pode mandar sobre o próprio herói (o resto o anfitrião ignora)
  limitesDoMembro: { vidaMaxima: [1, 2000], manaMaxima: [0, 2000], velocidade: [60, 260], nivel: [1, 50] },
}

// Parte 44: o cartão "Partida online" da escolha do tipo de partida. No ramo extra (Parte 45) ela existe; no main, só
// depois do "pode subir" do Pablo (até lá, o cartão fica cinza com "Em breve").
export const partidaOnline = { ligada: true }
