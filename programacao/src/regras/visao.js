// A visão de verdade (Parte 29, 29/11): a tela é o limite do jogo. A largura do mundo que aparece na tela é fixa
// (visao.larguraDoMundo, em dados/balanceamento.js) e o zoom da câmera sai dela; o ALCANCE_VISAO (metade dessa largura)
// é o máximo de todo ataque à distância e de toda visão e perseguição dos mobs. Funções puras.
import { ALCANCE_VISAO, visao } from '../dados/balanceamento.js'
import { tamanhoDaArena } from '../dados/arenaDeTeste.js'

// O zoom da câmera para a tela mostrar sempre a mesma largura do mundo. A tela do jogo tem 1600 px de largura em
// qualquer aparelho (o Phaser ajusta a caixa 16:9 inteira, modo FIT): celular deitado e monitor ultralargo veem a
// mesma largura do mundo.
export function zoomDaVisao(larguraDaTela = tamanhoDaArena.largura, larguraDoMundo = visao.larguraDoMundo) {
  return larguraDaTela / larguraDoMundo
}

// Parte 59: a largura do mundo na tela pela opção da câmera (Perto, Normal, Longe, Muito longe) e, no domínio do chefe,
// afastada pela câmera do chefe. O ALCANCE_VISAO não muda com isto.
export const opcoesDaCamera = Object.keys(visao.distanciasDaCamera)
export function larguraDaCamera(opcao = 'normal', noChefe = false) {
  const base = visao.distanciasDaCamera[opcao] ?? visao.larguraDoMundo
  return noChefe ? base * visao.cameraDoChefe.vezes : base
}
// Em Longe e Muito longe, o círculo do alcance aparece no chão (a tela mostra mais do que os ataques alcançam)
export const mostraCirculoDoAlcance = (opcao) => (visao.distanciasDaCamera[opcao] ?? 0) > visao.larguraDoMundo

// Os campos de uma ficha de mob (ou de um ataque dela) que são alcance ou visão
const camposDeAlcance = ['raioDeDeteccao', 'raioDeDesistencia', 'alcanceDoTiro', 'distanciaMaxima', 'alcance']
// Os ataques do chefe com alcance próprio (pisão, investida, espinhos, arremesso)
const ataquesComAlcance = ['pisao', 'investida', 'espinhos', 'arremesso']

// A ficha de um mob com tudo o que é alcance e visão até o ALCANCE_VISAO: nenhum monstro enxerga, persegue nem ataca
// de fora da tela (vale também para o mob criado pela equipe e para o arqueiro na torre do forte, que vê mais longe).
// A distância mínima do atirador fica abaixo da máxima (ele sempre tem onde ficar).
export function fichaNaVisao(ficha, alcance = ALCANCE_VISAO) {
  if (!ficha) return ficha
  const limitar = (objeto) => {
    const novo = { ...objeto }
    for (const campo of camposDeAlcance) if (Number.isFinite(novo[campo])) novo[campo] = Math.min(novo[campo], alcance)
    return novo
  }
  const nova = limitar(ficha)
  for (const ataque of ataquesComAlcance) if (nova[ataque] && typeof nova[ataque] === 'object') nova[ataque] = limitar(nova[ataque])
  if (Number.isFinite(nova.distanciaMinima) && Number.isFinite(nova.distanciaMaxima) && nova.distanciaMinima >= nova.distanciaMaxima) {
    nova.distanciaMinima = Math.round(nova.distanciaMaxima * 0.6)
  }
  // a desistência nunca fica abaixo da detecção (quem vê, persegue)
  if (Number.isFinite(nova.raioDeDeteccao) && Number.isFinite(nova.raioDeDesistencia)) nova.raioDeDesistencia = Math.max(nova.raioDeDesistencia, nova.raioDeDeteccao)
  return nova
}

// Um alcance qualquer (de flecha, magia ou poder) até o ALCANCE_VISAO
export function alcanceNaVisao(valor, alcance = ALCANCE_VISAO) {
  return Math.min(valor, alcance)
}
