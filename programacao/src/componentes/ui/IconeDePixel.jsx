import { iconesDePixel } from '../../dados/iconesDePixel.js'

// Parte 52: um ícone pequeno em pixel, desenhado em código (dados/iconesDePixel.js: '#' é pixel na cor do texto, 'o' na
// cor de destaque). Sai como SVG com um quadradinho por pixel e acompanha o tamanho da letra (1em). Os símbolos de texto
// (♪, ▣, ⚔, ☺) vinham de outra fonte e destoavam da Pixelify; estes ficam no mesmo traço do jogo.
export default function IconeDePixel({ nome, tamanho = '1em', titulo }) {
  const desenho = iconesDePixel[nome]
  if (!desenho) return null
  const largura = desenho[0].length
  const altura = desenho.length
  const pixels = []
  desenho.forEach((linha, y) =>
    [...linha].forEach((c, x) => {
      if (c === '#' || c === 'o') pixels.push(<rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={c === 'o' ? 'var(--cor-do-destaque-do-icone, var(--ouro, #f0a000))' : 'currentColor'} />)
    }),
  )
  return (
    <svg
      className="icone-de-pixel"
      data-icone={nome}
      viewBox={`0 0 ${largura} ${altura}`}
      width={tamanho}
      height={tamanho}
      shapeRendering="crispEdges"
      role={titulo ? 'img' : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : 'true'}
    >
      {pixels}
    </svg>
  )
}
