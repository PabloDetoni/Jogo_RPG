import { estiloPosicao } from './posicao.js'
import IconeDePixel from './ui/IconeDePixel.jsx'

// Barra de abas. A barra inteira tem uma posição só. Parte 53: a aba pode ter um ícone em pixel (icone: o nome em
// dados/iconesDePixel.js), antes do nome.
export default function Abas({ em, abas, ativa, aoEscolher }) {
  return (
    <div className="abas posicionado" style={estiloPosicao(em)} role="tablist">
      {abas.map((aba) => (
        <button
          key={aba.id}
          type="button"
          role="tab"
          className="botao"
          aria-selected={aba.id === ativa}
          disabled={aba.desativada}
          onClick={() => aoEscolher(aba.id)}
        >
          {aba.icone && <IconeDePixel nome={aba.icone} />}
          {aba.nome}
        </button>
      ))}
    </div>
  )
}
