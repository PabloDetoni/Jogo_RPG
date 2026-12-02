import { urlDaArte } from '../../../arte/indice.js'
import Tela from '../../../componentes/Tela.jsx'
import { useReduzirMovimento } from '../../../componentes/cenario/useReduzirMovimento.js'
import { estiloPosicao } from '../../../componentes/posicao.js'
import { propostasDaTelaInicial } from '../../../dados/propostasDaTelaInicial.js'
import { useMenuDaTelaInicial } from './comum.js'
import NomeDoJogo from './NomeDoJogo.jsx'

// PROPOSTA 2 (Parte 41): "O mapa do mundo". A câmera voa devagar pelo mapa do Pablo (o fundo do Mapa), da Floresta
// até o Reino e de volta, e o menu fica numa placa de madeira pregada à direita, com o nome do jogo entalhado. De noite
// (tema escuro), o mapa escurece e o céu fica azul-noite por cima. O voo é uma animação do CSS (só o fundo se move: os
// botões ficam parados); com menos movimento pedido, o mapa fica parado no Reino.
const P = propostasDaTelaInicial[2]

export default function PropostaDoMapa() {
  const menu = useMenuDaTelaInicial()
  const parado = useReduzirMovimento()
  return (
    <Tela tituloOculto className={`tela-inicial-proposta proposta-mapa${menu.noite ? ' de-noite' : ''}`}>
      <div className="proposta-mapa-janela" aria-hidden="true">
        <div className={`proposta-mapa-voo${parado ? ' parado' : ''}`} style={{ backgroundImage: `url("${urlDaArte('fundo-mapa')}")`, animationDuration: `${P.segundosDoVoo}s` }} />
        <div className="proposta-mapa-luz" />
      </div>
      <div className="proposta-placa posicionado" style={estiloPosicao(P.placa)}>
        <span className="proposta-prego p1" aria-hidden="true" />
        <span className="proposta-prego p2" aria-hidden="true" />
        <span className="proposta-prego p3" aria-hidden="true" />
        <span className="proposta-prego p4" aria-hidden="true" />
        <NomeDoJogo className="proposta-placa-nome" />
        <div className="proposta-placa-botoes">
          <button type="button" className="botao botao-grande" onClick={menu.iniciar}>
            Iniciar jogo
          </button>
          <button type="button" className="botao" onClick={menu.comoJogar}>
            Como jogar
          </button>
        </div>
      </div>
    </Tela>
  )
}
