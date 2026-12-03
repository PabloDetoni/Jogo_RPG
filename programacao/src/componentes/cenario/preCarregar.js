import { urlDaArte } from '../../arte/indice.js'
import { nomesDasTelasIlustradas } from '../../dados/arte.js'

// Partes 60 a 64: as imagens das telas ilustradas (uns 500 KB cada) carregam antes de a tela abrir: a do Reino
// enquanto o jogador está nas telas de entrada; do Reino, as do Mapa e dos lugares; do Mapa, a da Preparação. Só as do
// tema de agora (dia ou noite). Ficam guardadas aqui para o navegador não jogar fora; cada uma é pedida uma vez só. Na
// partida, nada (o jogo pesa).
const seguintes = {
  reino: ['mapa', 'mercado', 'forja', 'guilda', 'salao', 'arvores'],
  mapa: ['preparacao'],
  pontoPartida: ['preparacao'],
}
const guardadas = new Map()

function pedir(nomes) {
  for (const url of nomes.map(urlDaArte)) {
    if (!url || guardadas.has(url)) continue
    const imagem = new Image()
    imagem.decoding = 'async'
    imagem.src = url
    guardadas.set(url, imagem)
  }
}

export function preCarregarCenario(tela, noite = false) {
  if (tela === 'partida') return
  const telas = seguintes[tela] ?? ['reino']
  const nomes = telas.map((id) => nomesDasTelasIlustradas[id]).map((n) => (noite && n.noite ? n.noite : n.dia))
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(() => pedir(nomes), { timeout: 3000 })
  else window.setTimeout(() => pedir(nomes), 500)
}
