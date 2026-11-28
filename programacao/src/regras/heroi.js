import { movimentoDoHeroi } from '../dados/herois.js'

// A pose dos heróis do Pablo num instante (Parte 18). Pura: recebe a fase do balanço, se anda, o golpe e para onde
// olha, e devolve o deslocamento de cada parte em pixels da arte (inteiros, como um desenho quadro a quadro) e a arma
// (deslocamento e rotação, em radianos). Lado: 'direita' ou 'esquerda' (a esquerda espelha o desenho).

const SUBIR = -1

// O golpe vai de 0 a 1 em msDoGolpe: sobe rápido e volta devagar
export function avancoDoGolpe(fracao) {
  if (fracao === null || fracao === undefined || fracao < 0 || fracao >= 1) return 0
  return fracao < 0.3 ? fracao / 0.3 : 1 - (fracao - 0.3) / 0.7
}

// fase: radianos que andam com o tempo (a cena soma); andando: anda agora; golpe: { fracao, angulo } ou null;
// jeito: o da arma (dados/herois.js); mira: o ângulo da mira (o arco aponta sempre para ela); lado: 'direita' | 'esquerda'
export function poseDoHeroi({ fase = 0, andando = false, golpe = null, jeito = 'balanco', mira = 0, lado = 'direita' }) {
  const m = movimentoDoHeroi
  const pose = {
    corpo: 0,
    maoEsquerda: 0,
    maoDireita: 0,
    peEsquerdo: 0,
    peDireito: 0,
    arma: { dx: 0, dy: 0, rotacao: lado === 'esquerda' ? -m.inclinacaoParada : m.inclinacaoParada },
  }
  if (andando) {
    const passo = Math.sin(fase)
    pose.peEsquerdo = passo > 0.15 ? SUBIR : 0
    pose.peDireito = passo < -0.15 ? SUBIR : 0
    pose.corpo = Math.abs(passo) > 0.75 ? SUBIR : 0
    pose.maoEsquerda = Math.round(Math.sin(fase) * m.flutuarDasMaos)
    pose.maoDireita = -Math.round(Math.sin(fase) * m.flutuarDasMaos)
  } else {
    // parado: respira (o corpo sobe 1 px de vez em quando) e as mãozinhas flutuam juntas, um pouco depois
    pose.corpo = Math.sin(fase) > 0.55 ? SUBIR : 0
    const flutua = Math.sin(fase - 0.9) > 0.55 ? SUBIR : 0
    pose.maoEsquerda = flutua
    pose.maoDireita = flutua
  }
  // A arma acompanha a mão que segura (a direita)
  pose.arma.dy = pose.maoDireita
  const avanco = avancoDoGolpe(golpe?.fracao)
  const angulo = golpe?.angulo ?? mira
  if (jeito === 'mira') {
    // o arco aponta para a mira (o desenho do Pablo abre para baixo e para a direita: 45°)
    pose.arma.rotacao = mira - Math.PI / 4
  } else if (golpe && avanco > 0) {
    if (jeito === 'balanco') {
      // a espada varre de um lado da mira ao outro (a ponta do desenho aponta para cima: soma 90°)
      const fracao = Math.min(1, Math.max(0, golpe.fracao))
      pose.arma.rotacao = angulo + Math.PI / 2 + (fracao * 2 - 1) * m.varredura
    } else {
      // cajado, cetro e escudo vão para a frente, na direção da mira
      pose.arma.rotacao = jeito === 'empurrao' ? 0 : angulo + Math.PI / 2
      pose.arma.dx = Math.round(Math.cos(angulo) * m.avancoDaEstocada * avanco)
      pose.arma.dy += Math.round(Math.sin(angulo) * m.avancoDaEstocada * avanco)
    }
  }
  return pose
}
