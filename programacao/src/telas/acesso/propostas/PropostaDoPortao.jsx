import { urlDaArte } from '../../../arte/indice.js'
import Tela from '../../../componentes/Tela.jsx'
import { useReduzirMovimento } from '../../../componentes/cenario/useReduzirMovimento.js'
import { estiloPosicao } from '../../../componentes/posicao.js'
import { propostasDaTelaInicial } from '../../../dados/propostasDaTelaInicial.js'
import { useMenuDaTelaInicial } from './comum.js'
import NomeDoJogo from './NomeDoJogo.jsx'

// PROPOSTA 3 (Parte 41): "O portão do Reino". O Reino do Pablo (o reino-fundo, sem as placas) visto da estrada, um
// pouco mais perto do portão; os NPCs (na base humanoide, Parte 36) saem pelo portão, um de cada vez, e descem o
// caminho até perto de quem olha. O menu são placas de madeira penduradas por correntes: o nome do jogo numa trave no
// alto e as duas ações num poste à esquerda. De noite (tema escuro), o Reino escurece e as tochas do portão acendem.
// As placas ficam paradas (nenhum botão se move); só os NPCs e as tochas animam.
const P = propostasDaTelaInicial[3]

export default function PropostaDoPortao() {
  const menu = useMenuDaTelaInicial()
  const parado = useReduzirMovimento()
  return (
    <Tela tituloOculto className={`tela-inicial-proposta proposta-portao${menu.noite ? ' de-noite' : ''}${parado ? ' parado' : ''}`}>
      <div className="proposta-portao-fundo" aria-hidden="true" style={{ backgroundImage: `url("${urlDaArte('reino-fundo')}")` }} />
      <div className="proposta-portao-tochas" aria-hidden="true">
        <span />
        <span />
      </div>
      <div className="proposta-portao-caminho" aria-hidden="true">
        {P.npcs.map((npc, i) => (
          <span
            key={npc}
            className="proposta-npc"
            style={{ backgroundImage: `url("${urlDaArte(`npc-${npc}-parado`)}")`, animationDuration: `${P.segundosDaCaminhada}s, 0.5s`, animationDelay: `${(-i * P.segundosDaCaminhada) / P.npcs.length}s, 0s` }}
          />
        ))}
      </div>
      <div className="proposta-trave" aria-hidden="true" />
      <div className="proposta-pendurada proposta-pendurada-nome">
        <span className="proposta-corrente esquerda" aria-hidden="true" />
        <span className="proposta-corrente direita" aria-hidden="true" />
        <NomeDoJogo className="proposta-portao-nome" />
      </div>
      <div className="proposta-poste" aria-hidden="true" />
      {[
        ['Iniciar jogo', P.iniciarJogo, menu.iniciar, ' botao-grande'],
        ['Como jogar', P.comoJogar, menu.comoJogar, ''],
      ].map(([texto, em, acao, extra]) => (
        <div key={texto} className="proposta-pendurada proposta-pendurada-botao posicionado" style={estiloPosicao(em)}>
          <span className="proposta-corrente esquerda" aria-hidden="true" />
          <span className="proposta-corrente direita" aria-hidden="true" />
          <button type="button" className={`botao proposta-placa-botao${extra}`} onClick={acao}>
            {texto}
          </button>
        </div>
      ))}
    </Tela>
  )
}
