import { estiloPosicao } from './posicao.js'

// Com "em", o botão fica na posição dada; sem "em", segue o fluxo normal (como dentro das janelas).
// "selecionado" marca botões de ligar/desligar e de escolha.
// className (Parte 16): uma classe a mais (os botões do canto)
export default function Botao({ em, onClick, desativado = false, selecionado, className = '', children }) {
  const classes = ['botao']
  if (className) classes.push(className)
  if (em) classes.push('posicionado')
  if (em?.grande) classes.push('botao-grande')
  if (em?.principal) classes.push('botao-principal')

  return (
    <button
      type="button"
      className={classes.join(' ')}
      style={em && estiloPosicao(em)}
      onClick={onClick}
      disabled={desativado}
      aria-pressed={selecionado}
    >
      {children}
    </button>
  )
}
