import { useState } from 'react'
import Botao from '../../componentes/Botao.jsx'
import Tela from '../../componentes/Tela.jsx'
import CenaIlustrada from '../../componentes/cenario/CenaIlustrada.jsx'
import IconeDePixel from '../../componentes/ui/IconeDePixel.jsx'
import { telasIlustradas } from '../../arte/telasIlustradas.js'
import { cenaDoSalao, heroisNasCenas, tamanhoDasTelas } from '../../dados/cenasIlustradas.js'
import { classes } from '../../dados/classes.js'
import { posicoes } from '../../dados/posicoes.js'
import { abasDoJogadorNoSalao, abasDoSalao } from '../../dados/salaoDaGloria.js'
import { useJogo } from '../../estado/contexto.js'
import { ConquistasDoJogador } from './Conquistas.jsx'
import { CabecalhoDaAba, HistoricoDePartidas, RankingDaAba } from './Ranking.jsx'
import { useClassesDoPodio, useRanking } from './useRanking.js'
import { urlDaArte } from '../../arte/indice.js'
import { heroiNaCena } from '../../dados/arte.js'

const pos = posicoes.salaoGloria
const emPorcentagem = (p) => ({ left: `${(p.x / tamanhoDasTelas.largura) * 100}%`, top: `${(p.y / tamanhoDasTelas.altura) * 100}%` })

// Salão da Glória (RF15 a RF17). Parte 63: o salão de troféus (a arte nova, dia e noite). Cada pedestal é uma aba do
// ranking (os nomes de RPG da Parte 53, já escritos nas placas): clicar nele abre a lista num pergaminho por cima do
// salão. Os 3 primeiros do ranking escolhido aparecem com o nome e o número em cima do pódio (1º, 2º e 3º). "Minhas
// partidas" (só conta) e "Conquistas" ficam num canto. Visível para todos, até sem login.
export default function SalaoGloria() {
  const { estado, acoes } = useJogo()
  const { tipoJogador } = estado
  const [aba, setAba] = useState('melhoresPontuacoes')
  const [aberto, setAberto] = useState(null) // o que está no pergaminho: o id de uma aba, 'historico' ou 'conquistas'
  const [classe, setClasse] = useState(estado.progresso.lider ?? classes[0].id)
  const topo = useRanking(aba, aba === 'porClasse' ? classe : null)

  const areas = abasDoSalao.map((a) => ({
    id: a.id,
    nome: a.titulo,
    pontos: cenaDoSalao.pedestais[a.id],
    aoAbrir: () => {
      setAba(a.id)
      setAberto(a.id)
    },
  }))
  const doJogador = Object.entries(abasDoJogadorNoSalao).filter(([id]) => (id === 'historico' ? tipoJogador === 'conta' : tipoJogador !== 'nenhum'))
  const podio = topo?.ok ? [0, 1, 2].map((i) => (topo.linhas[i]?.posicao <= 3 ? topo.linhas[i] : null)) : [null, null, null]
  // Parte 66: a classe de cada um (na aba das classes, a própria; nas outras, a do personagem de maior nível)
  const classesDoPodio = useClassesDoPodio(
    podio.map((linha) => linha?.apelido ?? null),
    aba === 'porClasse' ? classe : null,
  )
  const noite = estado.preferencias.tema === 'escuro'
  const sobreAba = abasDoSalao.find((a) => a.id === aba)

  return (
    <Tela className="tela-ilustrada salao-da-gloria salao-ilustrado" tituloOculto>
      <CenaIlustrada imagens={telasIlustradas.salao} noite={estado.preferencias.tema === 'escuro'} areas={areas} className="cena-do-salao">
        {/* Parte 66: os 3 primeiros desenhados com a classe deles (o 1º no meio, o 2º à esquerda, o 3º à direita) */}
        {heroisNasCenas.salao.map((caixa, i) => {
          const classeDoLugar = podio[i] ? classesDoPodio[i] : null
          const url = classeDoLugar ? urlDaArte(heroiNaCena('salao', noite, caixa.lugar, classeDoLugar)) : null
          return (
            url && (
              <img
                key={caixa.lugar}
                className="heroi-na-cena heroi-do-podio"
                data-classe={classeDoLugar}
                src={url}
                alt=""
                draggable={false}
                style={{ left: `${(caixa.x / tamanhoDasTelas.largura) * 100}%`, top: `${(caixa.y / tamanhoDasTelas.altura) * 100}%`, width: `${(caixa.largura / tamanhoDasTelas.largura) * 100}%`, height: `${(caixa.altura / tamanhoDasTelas.altura) * 100}%` }}
              />
            )
          )
        })}
        {/* o nome e o número de cada um, em cima do herói; o lugar vago fica vazio */}
        {cenaDoSalao.podio.map((lugar, i) => (
          <div key={i} className={`nome-no-podio nome-no-podio-${i + 1}${topo && !podio[i] ? ' nome-no-podio-vago' : ''}`} style={emPorcentagem(lugar)}>
            {podio[i] ? (
              <>
                <strong>{podio[i].apelido}</strong>
                <span>{sobreAba?.id === 'maiorDuracao' ? `${Math.floor(podio[i].valor / 60)}:${String(podio[i].valor % 60).padStart(2, '0')}` : podio[i].valor}</span>
              </>
            ) : (
              <span className="podio-vago-no-salao">{topo ? '' : '...'}</span>
            )}
          </div>
        ))}
      </CenaIlustrada>
      <div className="placa-do-ranking-escolhido posicionado" style={{ left: '50%', top: '12%' }}>
        {sobreAba && <IconeDePixel nome={sobreAba.icone} />}
        <strong>{aba === 'porClasse' ? `${sobreAba.titulo}: ${classes.find((c) => c.id === classe)?.nome}` : sobreAba?.titulo}</strong>
        <span>Clique num pedestal para ver a lista</span>
      </div>
      <div className="cantos-do-salao">
        {doJogador.map(([id, a]) => (
          <Botao key={id} selecionado={aberto === id} onClick={() => setAberto(id)}>
            <IconeDePixel nome={a.icone} /> {a.aba}
          </Botao>
        ))}
      </div>
      {aberto && (
        <div className="pergaminho-do-salao" role="dialog" aria-label={abasDoSalao.find((a) => a.id === aberto)?.titulo ?? abasDoJogadorNoSalao[aberto]?.titulo}>
          {abasDoSalao.some((a) => a.id === aberto) ? (
            <RankingDaAba key={aberto} aba={aberto} classe={classe} aoMudarClasse={setClasse} />
          ) : (
            <div key={aberto} className="lista ranking-da-aba">
              <CabecalhoDaAba titulo={abasDoJogadorNoSalao[aberto].titulo} explicacao={abasDoJogadorNoSalao[aberto].explicacao} icone={abasDoJogadorNoSalao[aberto].icone} />
              {aberto === 'historico' ? <HistoricoDePartidas /> : <ConquistasDoJogador />}
            </div>
          )}
          <Botao className="fechar-pergaminho" onClick={() => setAberto(null)}>
            Fechar
          </Botao>
        </div>
      )}
      <Botao em={pos.voltar} onClick={acoes.voltar} desativado={estado.anteriores.length === 0}>
        Voltar
      </Botao>
    </Tela>
  )
}
