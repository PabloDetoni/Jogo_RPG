import Botao from '../../componentes/Botao.jsx'
import Tela from '../../componentes/Tela.jsx'
import { classes } from '../../dados/classes.js'
import { useJogo } from '../../estado/contexto.js'
import { partidaOnline } from '../../dados/rede.js'
import { cartoesDoTipoDePartida } from '../../regras/tipoDePartida.js'

// A ESCOLHA DO TIPO DE PARTIDA (Parte 44): depois do bioma no Mapa e antes da Caravana, três cartões grandes.
// - Partida normal: só você e os seus personagens (os aliados com a IA);
// - Partida com NPCs: o mesmo, com os contratados da Guilda (o contrato temporário gasta uma partida só aqui);
// - Partida online: com outros jogadores (Parte 45), só com conta e logado.
// Os motivos de um cartão estar cinza vêm da regra (regras/tipoDePartida.js).
const nomeDaClasse = (id) => classes.find((c) => c.id === id)?.nome ?? id

export default function TipoDePartida() {
  const { estado, acoes } = useJogo()
  const cartoes = cartoesDoTipoDePartida(estado, { online: partidaOnline.ligada })
  return (
    <Tela className="tela-tipo-de-partida">
      <div className="tipos-de-partida" role="list">
        {cartoes.map((c) => (
          <div key={c.id} role="listitem" className={`cartao-tipo-de-partida cartao-${c.id}${c.ok ? '' : ' cartao-cinza'}`} data-tipo={c.id}>
            <strong className="cartao-tipo-titulo">
              {c.nome}
              {c.etiqueta && (
                <span className="cartao-tipo-etiqueta" data-etiqueta={c.etiqueta}>
                  {c.etiqueta}
                </span>
              )}
            </strong>
            <p>{c.descricao}</p>
            {c.contratados?.length > 0 && <p className="cartao-tipo-nota">Contratados: {c.contratados.map(nomeDaClasse).join(', ')}</p>}
            {c.aviso && <p className="cartao-tipo-nota">{c.aviso}</p>}
            <button type="button" className="botao botao-grande" disabled={!c.ok} title={c.ok ? undefined : c.motivo} onClick={() => acoes.escolherTipoDePartida(c.id)}>
              {c.ok ? c.botao : c.motivo}
            </button>
          </div>
        ))}
      </div>
      <Botao em={{ x: 12, y: 92 }} onClick={() => acoes.irPara('mapa')}>
        Voltar ao Mapa
      </Botao>
    </Tela>
  )
}
