import { movimentoDoHeroi } from '../dados/herois.js'

// A pose dos heróis do Pablo num instante (Parte 18; armas novas na Parte 24). Pura: recebe a fase do balanço, se anda,
// o golpe e para onde olha, e devolve o deslocamento de cada parte em pixels da arte (inteiros, como um desenho quadro a
// quadro) e a arma (deslocamento e rotação, em radianos). Lado: 'direita' ou 'esquerda' (a esquerda espelha o desenho).
// Parte 24: o escudo do Tanque e o arco do Arqueiro giram EM VOLTA do corpo, seguindo a mira ("orbita": o deslocamento é
// a partir do meio do corpo, sem espelhar); a espada do Guerreiro DESCE no golpe; tudo em passos "travadinhos" (a mira
// em 16 direções, o golpe em 4 quadros), como nos jogos 8-bit.

const SUBIR = -1

// O golpe vai de 0 a 1 em msDoGolpe: sobe rápido e volta devagar
export function avancoDoGolpe(fracao) {
  if (fracao === null || fracao === undefined || fracao < 0 || fracao >= 1) return 0
  return fracao < 0.3 ? fracao / 0.3 : 1 - (fracao - 0.3) / 0.7
}

// O ângulo em passos (16 direções): a arma gira "travadinha", como um desenho quadro a quadro
export function anguloEmPassos(angulo, passos = movimentoDoHeroi.direcoesDaMira) {
  const passo = (Math.PI * 2) / passos
  return Math.round(angulo / passo) * passo
}

// A fração do golpe em quadros (0, 1/3, 2/3, 1 com 4 quadros)
export function quadroDoGolpe(fracao, quadros = movimentoDoHeroi.quadrosDoGolpe) {
  return Math.min(quadros - 1, Math.max(0, Math.floor(fracao * quadros))) / (quadros - 1)
}

// fase: radianos que andam com o tempo (a cena soma); andando: anda agora; golpe: { fracao, angulo } ou null;
// jeito: o da arma (dados/herois.js); mira: o ângulo da mira; lado: 'direita' | 'esquerda'; empurrao: px da arte que o
// escudo avança (o empurrão do Tanque)
export function poseDoHeroi({ fase = 0, andando = false, golpe = null, jeito = 'balanco', mira = 0, lado = 'direita', empurrao = 0 }) {
  const m = movimentoDoHeroi
  const pose = {
    corpo: 0,
    maoEsquerda: 0,
    maoDireita: 0,
    peEsquerdo: 0,
    peDireito: 0,
    arma: { dx: 0, dy: 0, rotacao: lado === 'esquerda' ? -m.inclinacaoParada : m.inclinacaoParada, orbita: false, atras: false, naFrenteDaMao: false },
    maoNaArma: null, // { dx, dy } a partir do meio do corpo: a mão que segura a arma que gira em volta (escudo e arco)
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
  if (jeito === 'escudo' || jeito === 'mira') {
    // Parte 24: gira em volta do corpo, seguindo a mira, em 16 direções. O escudo fica na frente da mão (a mão um pouco
    // atrás dele) e pode ir por cima da cabeça; o arco, mirando para cima, passa para trás do corpo (não cobre a cabeça)
    const a = anguloEmPassos(mira)
    const orbita = jeito === 'escudo' ? m.orbitaDoEscudo : m.orbitaDoArco
    const raioX = orbita.raioX + (jeito === 'escudo' ? empurrao : 0)
    const raioY = orbita.raioY + (jeito === 'escudo' ? empurrao : 0)
    pose.arma.orbita = true
    pose.arma.dx = Math.round(Math.cos(a) * raioX)
    pose.arma.dy = Math.round(Math.sin(a) * raioY) + pose.corpo
    // o escudo fica de lado para a mira (como um parêntese em volta do corpo); o arco aponta para ela (o desenho abre
    // para baixo e para a direita: 45°)
    pose.arma.rotacao = jeito === 'escudo' ? a : a - Math.PI / 4
    pose.arma.naFrenteDaMao = jeito === 'escudo'
    pose.arma.atras = jeito === 'mira' && Math.sin(a) < -0.35
    const recuo = orbita.maoAtras
    pose.maoNaArma = { dx: Math.round(Math.cos(a) * (raioX - recuo)), dy: Math.round(Math.sin(a) * (raioY - recuo)) + pose.corpo }
  } else if (golpe && avanco > 0) {
    if (jeito === 'balanco') {
      // Parte 24: a espada DESCE acompanhando o golpe (de cima para baixo, passando pela mira), em 4 quadros, e vai um
      // pouco para a frente no meio (parece que foi ela que acertou). A ponta do desenho aponta para cima: soma 90°.
      const f = quadroDoGolpe(Math.min(1, Math.max(0, golpe.fracao)))
      const sentido = Math.cos(angulo) >= 0 ? 1 : -1
      pose.arma.rotacao = angulo + Math.PI / 2 + (f * 2 - 1) * m.varredura * sentido
      const alcance = Math.round(m.avancoDaEspada * Math.sin(f * Math.PI))
      pose.arma.dx = Math.round(Math.cos(angulo) * alcance)
      pose.arma.dy += Math.round(Math.sin(angulo) * alcance)
    } else {
      // cajado e cetro vão para a frente, na direção da mira
      pose.arma.rotacao = angulo + Math.PI / 2
      pose.arma.dx = Math.round(Math.cos(angulo) * m.avancoDaEstocada * avanco)
      pose.arma.dy += Math.round(Math.sin(angulo) * m.avancoDaEstocada * avanco)
    }
  }
  return pose
}
