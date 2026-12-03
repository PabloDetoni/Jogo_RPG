import Botao from '../../componentes/Botao.jsx'
import ConteudoComAbas from '../../componentes/ConteudoComAbas.jsx'
import Tela from '../../componentes/Tela.jsx'
import { posicoes } from '../../dados/posicoes.js'
import { abasDoJogadorNoSalao, abasDoSalao } from '../../dados/salaoDaGloria.js'
import { useJogo } from '../../estado/contexto.js'
import { ConquistasDoJogador } from './Conquistas.jsx'
import { CabecalhoDaAba, HistoricoDePartidas, RankingDaAba } from './Ranking.jsx'

const pos = posicoes.salaoGloria

// Salão da Glória: ranking, histórico e conquistas num lugar só. Parte 53: as abas com nomes de RPG, um ícone em pixel
// e, dentro de cada uma, o nome grande e uma linha de explicação (dados/salaoDaGloria.js). Visível para todos (RF15).
export default function SalaoGloria() {
  const { estado, acoes } = useJogo()
  const { tipoJogador } = estado

  const abas = abasDoSalao.map((aba) => ({ id: aba.id, nome: aba.aba, icone: aba.icone, conteudo: <RankingDaAba key={aba.id} aba={aba.id} /> }))
  const doJogador = (id, conteudo) => {
    const aba = abasDoJogadorNoSalao[id]
    return {
      id,
      nome: aba.aba,
      icone: aba.icone,
      conteudo: (
        <div key={id} className="lista ranking-da-aba">
          <CabecalhoDaAba titulo={aba.titulo} explicacao={aba.explicacao} icone={aba.icone} />
          {conteudo}
        </div>
      ),
    }
  }
  // Histórico: só o próprio jogador com conta (RF16)
  if (tipoJogador === 'conta') abas.push(doJogador('historico', <HistoricoDePartidas />))
  // Conquistas: de quem já está jogando, convidado ou conta (RF17)
  if (tipoJogador !== 'nenhum') abas.push(doJogador('conquistas', <ConquistasDoJogador />))

  return (
    <Tela className="salao-da-gloria">
      <ConteudoComAbas pos={pos} abas={abas} noTopo />
      <Botao em={pos.voltar} onClick={acoes.voltar} desativado={estado.anteriores.length === 0}>
        Voltar
      </Botao>
    </Tela>
  )
}
