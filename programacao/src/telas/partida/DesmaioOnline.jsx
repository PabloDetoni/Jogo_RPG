import { useState } from 'react'
import Janela from '../../componentes/Janela.jsx'
import { nomeDaClasse } from '../../dados/classes.js'
import { itemDoCatalogo } from '../../dados/itens.js'
import '../../estilo/rede.css'

// Parte 47: quem desmaiou na PARTIDA ONLINE. Nos 30 s, a contagem grande ("Esperando alguém te levantar"), com
// "Assistir" (a câmera segue outro jogador; Tab ou as setas trocam) e "Sair com a minha parte". Se a Pedra de Retorno
// levar o herói, a janela "Você foi levado pela Pedra de Retorno" (assistir até o fim ou sair). Sair mostra antes o que
// o jogador leva: o ouro (a parte dele), a taxa de personagem perdido, o XP do herói e os itens que ele pegou. Para quem
// abriu a partida, sair acaba a partida para todos (e o aviso diz isso).
// situacao.online vem da cena (redeNaCena.situacaoParaOHud); os comandos vão pela ponte.
export default function DesmaioOnline({ situacao, aoAssistir, aoPararDeAssistir, aoSair }) {
  const online = situacao?.online
  const [confirmando, setConfirmando] = useState(false)
  const [assistirAteOFim, setAssistirAteOFim] = useState(false)
  if (!online?.caido) {
    if (confirmando) setConfirmando(false)
    if (assistirAteOFim) setAssistirAteOFim(false)
    return null
  }
  if (online.saindo) {
    return (
      <div className="desmaio-online" role="status" data-desmaio="saindo">
        <strong>Saindo com a sua parte…</strong>
      </div>
    )
  }
  const parte = online.parte
  const avisoDoAnfitriao = online.anfitriao ? 'Você abriu a partida: se sair, a partida acaba para todos.' : null

  if (confirmando && parte) {
    const itens = parte.itens.map(({ id, quantidade }) => `${quantidade} ${itemDoCatalogo(id)?.nome ?? id}`)
    return (
      <Janela titulo="Sair com a minha parte?">
        <div className="sair-com-a-parte" data-janela="sairComAParte">
          {avisoDoAnfitriao && (
            <p className="aviso-forte" data-aviso="anfitriao">
              {avisoDoAnfitriao} Cada um recebe a sua parte; quem está de pé volta sem a taxa de perdido.
            </p>
          )}
          <p data-previa={`${parte.ouroRecebido}|${parte.xp}|${parte.taxa}`}>
            Você sai com <b>{parte.ouroRecebido} de ouro</b>, <b>{parte.xp} de XP</b> e {itens.length > 0 ? <>estes itens: <b>{itens.join(', ')}</b></> : <>nenhum item pego na partida</>}.
          </p>
          <p>
            Taxa de personagem perdido: <b>{parte.taxa}%</b> ({parte.ouro} de ouro − {parte.taxaEmOuro} de taxa). A partida online não vale para o ranking.
          </p>
          <div className="botoes-da-janela">
            <button type="button" className="botao botao-principal" data-acao="confirmarSaida" onClick={aoSair}>
              {online.anfitriao ? `Encerrar para todos e sair com ${parte.ouroRecebido} de ouro` : `Sair com ${parte.ouroRecebido} de ouro`}
            </button>
            <button type="button" className="botao" onClick={() => setConfirmando(false)}>
              Continuar na partida
            </button>
          </div>
        </div>
      </Janela>
    )
  }

  if (online.perdido && !assistirAteOFim) {
    return (
      <Janela titulo="Você foi levado pela Pedra de Retorno">
        <div className="pedra-de-retorno" data-janela="pedraDeRetorno">
          <p>A partida continua para os outros jogadores. Você pode assistir até o fim (no fim, recebe o Resumo como quem foi perdido) ou sair agora com a sua parte.</p>
          {avisoDoAnfitriao && (
            <p className="aviso-forte" data-aviso="anfitriao">
              {avisoDoAnfitriao}
            </p>
          )}
          <div className="botoes-da-janela">
            <button
              type="button"
              className="botao botao-principal"
              data-acao="assistirAteOFim"
              disabled={!online.podeAssistir}
              title={online.podeAssistir ? undefined : 'Não sobrou ninguém para assistir'}
              onClick={() => {
                setAssistirAteOFim(true)
                if (!online.assistindo) aoAssistir(1)
              }}
            >
              Assistir até o fim
            </button>
            <button type="button" className="botao" data-acao="sairComAParte" onClick={() => setConfirmando(true)}>
              Sair com a minha parte
            </button>
          </div>
        </div>
      </Janela>
    )
  }

  const segundos = situacao.segundosParaLevantar ?? 0
  return (
    <div className="desmaio-online" data-desmaio={online.perdido ? 'assistindo' : 'esperando'}>
      {!online.perdido && (
        <strong className="desmaio-contagem" data-segundos={segundos}>
          Esperando alguém te levantar: {segundos} s
        </strong>
      )}
      {online.assistindo && (
        <span className="desmaio-assistindo" data-assistindo={online.assistindo.classe}>
          Assistindo: <b>{online.assistindo.nome}</b> ({nomeDaClasse(online.assistindo.classe)}
          {online.assistindo.caido ? ', caído' : ''}) · Tab ou ← → trocam
        </span>
      )}
      <div className="desmaio-botoes">
        {!online.perdido &&
          (online.assistindo ? (
            <button type="button" className="botao" data-acao="pararDeAssistir" onClick={aoPararDeAssistir}>
              Voltar ao meu herói
            </button>
          ) : (
            <button type="button" className="botao" data-acao="assistir" disabled={!online.podeAssistir} onClick={() => aoAssistir(1)}>
              Assistir
            </button>
          ))}
        <button type="button" className="botao botao-principal" data-acao="sairComAParte" onClick={() => setConfirmando(true)}>
          Sair com a minha parte
        </button>
      </div>
      {avisoDoAnfitriao && <small>{avisoDoAnfitriao}</small>}
    </div>
  )
}
