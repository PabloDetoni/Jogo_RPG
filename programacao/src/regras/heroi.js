import { movimentoDoHeroi } from '../dados/herois.js'

// A pose dos heróis do Pablo num instante (Parte 18; armas novas na Parte 24). Pura: recebe a fase do balanço, se anda,
// o golpe e para onde olha, e devolve o deslocamento de cada parte em pixels da arte (inteiros, como um desenho quadro a
// quadro) e a arma (deslocamento e rotação, em radianos). Lado: 'direita' ou 'esquerda' (a esquerda espelha o desenho).
// Parte 24: o escudo do Tanque e o arco do Arqueiro giram EM VOLTA do corpo, seguindo a mira ("orbita": o deslocamento é
// a partir do meio do corpo, sem espelhar); a espada do Guerreiro DESCE no golpe; tudo em passos "travadinhos" (a mira
// em 16 direções, o golpe em 4 quadros), como nos jogos 8-bit.
// Parte 30 (29/11, pedido do Pablo): olhando para a esquerda, a arma é o ESPELHO da pose da direita (nunca gira 180°
// nem fica de ponta-cabeça): a pose da esquerda é a da direita com a mira espelhada, e depois tudo espelhado (dx e a
// rotação trocam de sinal; "espelho: -1" diz para desenhar a arma espelhada em volta da mão). O escudo fica sempre em
// pé (inclina no máximo inclinacaoDoEscudo acompanhando a órbita) e o arco sempre na frente do corpo.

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
// O ângulo visto no espelho (da esquerda para a direita e vice-versa)
export const anguloNoEspelho = (angulo) => Math.PI - angulo

export function poseDoHeroi(dados) {
  if (dados.lado !== 'esquerda') return poseDaDireita(dados)
  const { mira = 0, golpe = null } = dados
  const pose = poseDaDireita({ ...dados, mira: anguloNoEspelho(mira), golpe: golpe && { ...golpe, angulo: anguloNoEspelho(golpe.angulo ?? mira) } })
  // o espelho: tudo o que vai para o lado troca de sinal (o "+ 0" tira o -0)
  pose.arma.dx = -pose.arma.dx + 0
  pose.arma.rotacao = -pose.arma.rotacao + 0
  pose.arma.espelho = -1
  if (pose.maoNaArma) pose.maoNaArma.dx = -pose.maoNaArma.dx + 0
  return pose
}

// O ângulo entre -π e π
const entrePi = (a) => Math.atan2(Math.sin(a), Math.cos(a))

function poseDaDireita({ fase = 0, andando = false, golpe = null, jeito = 'balanco', mira = 0, empurrao = 0 }) {
  const m = movimentoDoHeroi
  const pose = {
    corpo: 0,
    maoEsquerda: 0,
    maoDireita: 0,
    peEsquerdo: 0,
    peDireito: 0,
    arma: { dx: 0, dy: 0, rotacao: m.inclinacaoParada, orbita: false, atras: false, naFrenteDaMao: false, espelho: 1 },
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
    // atrás dele) e pode ir por cima da cabeça. Parte 30: o arco fica sempre na frente do corpo (pode cobrir o rosto)
    const a = anguloEmPassos(mira)
    const orbita = jeito === 'escudo' ? m.orbitaDoEscudo : m.orbitaDoArco
    const raioX = orbita.raioX + (jeito === 'escudo' ? empurrao : 0)
    const raioY = orbita.raioY + (jeito === 'escudo' ? empurrao : 0)
    pose.arma.orbita = true
    pose.arma.dx = Math.round(Math.cos(a) * raioX)
    pose.arma.dy = Math.round(Math.sin(a) * raioY) + pose.corpo
    // Parte 30: o escudo fica SEMPRE em pé (a parte larga em cima, a ponta para baixo, como o desenho) e só inclina um
    // pouco acompanhando a órbita: de 0 na frente (mira para o lado) até inclinacaoDoEscudo em cima e embaixo. O arco
    // aponta para a mira (o desenho abre para baixo e para a direita: 45°)
    const deLado = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, entrePi(a)))
    pose.arma.rotacao = jeito === 'escudo' ? (deLado / (Math.PI / 2)) * m.inclinacaoDoEscudo : a - Math.PI / 4
    pose.arma.naFrenteDaMao = jeito === 'escudo'
    pose.arma.atras = false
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
