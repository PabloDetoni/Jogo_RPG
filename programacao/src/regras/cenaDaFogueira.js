// As contas da cena da Tela inicial (Parte 20): o fogo e as faíscas a cada quadro e a cor da noite. Puras: o mesmo
// quadro dá sempre o mesmo desenho (sem Math.random), para o teste e para a cena não piscar à toa.

const CORES_DO_FOGO = ['#fff3a0', '#ffd13a', '#ff9a2a', '#e8541c']

// Um número de 0 a 1 que só depende das entradas (o "sorteio" do quadro)
export function ruido(a, b) {
  const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453
  return x - Math.floor(x)
}

// Os pixels do fogo no quadro: [x, y, cor] em volta do meio (0, 0), subindo; "forca" de 0 a 1 (de dia, mais fraco)
export function fogoNoQuadro(quadro, forca = 1) {
  const pixels = []
  for (let coluna = -4; coluna <= 4; coluna++) {
    const centro = 1 - Math.abs(coluna) / 5
    const altura = Math.max(1, Math.round((3 + 8 * centro * (0.7 + 0.5 * ruido(quadro, coluna))) * forca))
    for (let h = 0; h < altura; h++) {
      const fracao = h / altura
      const cor = CORES_DO_FOGO[Math.min(3, Math.floor(fracao * 2 + (1 - centro) * 2))]
      pixels.push([coluna, -h, cor])
    }
  }
  return pixels
}

// A faísca i no quadro: sobe e some (vida de 14 quadros, cada uma começando num quadro diferente); null quando apagada
export function faiscaNoQuadro(quadro, i) {
  const vida = 14
  const idade = (quadro + i * 5) % (vida + 6)
  if (idade >= vida) return null
  const lado = (ruido(i, Math.floor((quadro + i * 5) / (vida + 6))) - 0.5) * 10
  return { x: Math.round(lado + Math.sin(idade / 2) * 1.5), y: -idade * 2, cor: idade < 5 ? '#ffe680' : idade < 10 ? '#ff9a2a' : '#c8501c' }
}

// A cor da escuridão da noite em volta da luz da fogueira (mais clara quando o fogo está mais forte)
export function corDaNoite(forca) {
  const alfa = Math.max(0.35, Math.min(0.7, 0.75 - 0.3 * forca))
  return `rgba(10, 14, 40, ${alfa.toFixed(2)})`
}
