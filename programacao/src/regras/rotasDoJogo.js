// Parte 70 (DW2, "Rotas e navegação"): os endereços das áreas principais do jogo e a tela de cada um. O jogo continua
// trocando de tela pelo estado (estado/estadoDoJogo.js); a rota acompanha a tela e a tela acompanha a rota
// (rotas/useRotasDoJogo.js), sem recarregar a página. Funções puras.
//   /          a tela inicial (o menu)          /reino    o Reino (e os lugares dele)
//   /entrar    o login                          /jogar    o mapa, a preparação e a partida
//   /cadastro  o cadastro                       /conta    a área protegida (o apelido, o recorde, a sessão e o Sair)
//   /ranking   o Salão da Glória (público, sem login)
//   /dev/...   a Administração (rotas/roteador.jsx; a guarda dela confere no banco)
// Qualquer outro endereço mostra a página "Página não encontrada" (rotas/PaginaNaoEncontrada.jsx).

export const rotasDoJogo = ['/', '/entrar', '/cadastro', '/ranking', '/reino', '/jogar', '/conta']

const daTelaInicial = new Set(['telaInicial', 'narrativaInicial', 'selecaoClasse', 'escolherModo'])
const doLogin = new Set(['login', 'esqueciSenha', 'novaSenha', 'confirmeEmail', 'escolherApelido'])
const deJogar = new Set(['mapa', 'fazenda', 'mina', 'lago', 'duelo', 'justa', 'partidaOnline', 'tipoDePartida', 'pontoPartida', 'preparacao', 'partida', 'cutsceneDerrota', 'resumo'])

// A tela que cada endereço abre quando se chega nele pelo endereço (digitado, F5, o Voltar do navegador ou um link)
export const telaDaRota = {
  '/': 'telaInicial',
  '/entrar': 'login',
  '/cadastro': 'criarConta',
  '/ranking': 'salaoGloria',
  '/reino': 'reino',
  '/jogar': 'mapa',
  '/conta': 'minhaConta',
}

// O endereço sem a barra do fim ("/reino/" é "/reino")
export function normalizarCaminho(caminho) {
  const limpo = String(caminho ?? '/').replace(/\/+$/, '')
  return limpo === '' ? '/' : limpo
}

export const rotaConhecida = (caminho) => rotasDoJogo.includes(normalizarCaminho(caminho))

// O endereço de uma tela do jogo
export function rotaDaTela(tela) {
  if (daTelaInicial.has(tela)) return '/'
  if (doLogin.has(tela)) return '/entrar'
  if (tela === 'criarConta') return '/cadastro'
  if (tela === 'salaoGloria') return '/ranking'
  if (tela === 'minhaConta') return '/conta'
  if (deJogar.has(tela)) return '/jogar'
  return '/reino'
}

// Chegou-se a um endereço: o que fazer. Devolve { tela } (abrir essa tela), { redirecionar } (trocar o endereço, sem
// deixar rastro no histórico) ou {} (nada: a tela atual já é desse endereço).
// - a partida em andamento nunca é interrompida pela rota: o endereço volta para /jogar;
// - o Reino e o Jogar precisam de um jogador (convidado ou conta): sem ele, a tela inicial;
// - /conta é protegida: sem conta logada, vai para /entrar.
export function decidirPelaRota({ caminho, tela, temJogador, logado, emPartida }) {
  const rota = normalizarCaminho(caminho)
  if (!rotaConhecida(rota)) return {}
  if (emPartida) return rota === rotaDaTela(tela) ? {} : { redirecionar: rotaDaTela(tela) }
  if (rotaDaTela(tela) === rota) return {}
  if (rota === '/conta' && !logado) return { redirecionar: '/entrar', tela: 'login' }
  if ((rota === '/reino' || rota === '/jogar') && !temJogador) return { redirecionar: '/', tela: 'telaInicial' }
  return { tela: telaDaRota[rota] }
}
