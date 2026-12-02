import { jogo } from '../../../dados/jogo.js'

// O nome do jogo e a frase, nas 3 propostas de tela inicial (Parte 41)
export default function NomeDoJogo({ className = '', style }) {
  return (
    <div className={`nome-do-jogo ${className}`} style={style}>
      <p className="nome-do-jogo-titulo" role="heading" aria-level="2">
        {jogo.nome}
      </p>
      <p className="nome-do-jogo-frase">{jogo.frase}</p>
    </div>
  )
}
