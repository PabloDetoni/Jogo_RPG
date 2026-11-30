import { nomeDaClasse } from '../../dados/classes.js'
import { resultados } from '../../dados/resultados.js'
import { servicoAdm } from './servicoAdm.js'
import { dataCurta, useCarregar } from './ajudantes.js'

// O painel de antes (Parte 15, a função adm_painel do 006): aparece embaixo do aviso quando falta o SQL 009
export function PainelDeAntes() {
  const { carregando, dados, erro, carregar } = useCarregar(() => servicoAdm.painel())
  if (carregando && !dados) return <p className="nota">Carregando os números...</p>
  if (erro) return <ErroComTentar erro={erro} aoTentar={carregar} />
  const d = dados ?? {}
  const porDia = d.partidasPorDia ?? []
  const maiorDia = Math.max(1, ...porDia.map((x) => x.partidas))
  return (
    <div className="administracao-painel">
      <div className="administracao-cartoes">
        <Numero nome="Jogadores cadastrados" valor={d.cadastrados} />
        <Numero nome="Contas confirmadas" valor={d.confirmadas} />
        <Numero nome="Ativos hoje" valor={d.ativosHoje} />
        <Numero nome="Ativos na semana" valor={d.ativosNaSemana} />
        <Numero nome="Ouro médio" valor={d.ouroMedio} />
        <Numero nome="XP médio por conta" valor={d.xpMedio} />
        <Numero nome="Monstros derrotados" valor={d.monstros} />
        <Numero nome="Pendências abertas" valor={d.pendencias} destaque={d.pendencias > 0} />
      </div>
      <section>
        <h3>Partidas por dia (últimos 14 dias)</h3>
        {porDia.length === 0 ? (
          <p className="nota">Nenhuma partida nos últimos 14 dias.</p>
        ) : (
          <div className="administracao-barras" role="img" aria-label="Partidas por dia">
            {porDia.map((x) => (
              <div key={x.dia} className="administracao-barra" title={`${x.dia}: ${x.partidas}`}>
                <span className="administracao-barra-valor">{x.partidas}</span>
                <span className="administracao-barra-cheia" style={{ height: `${(100 * x.partidas) / maiorDia}%` }} />
                <span className="administracao-barra-nome">{x.dia.slice(8, 10)}/{x.dia.slice(5, 7)}</span>
              </div>
            ))}
          </div>
        )}
      </section>
      <div className="administracao-duas-colunas">
        <section>
          <h3>Resultados das partidas</h3>
          <Lista mapa={d.resultados} nome={(id) => resultados[id]?.nome ?? id} />
        </section>
        <section>
          <h3>Classes mais usadas como Líder</h3>
          <Lista mapa={d.classes} nome={(id) => nomeDaClasse(id)} />
        </section>
      </div>
      <section>
        <h3>Últimas ações da equipe</h3>
        {(d.ultimasAcoes ?? []).length === 0 ? (
          <p className="nota">Nenhuma ação registrada ainda.</p>
        ) : (
          <ul className="administracao-lista">
            {d.ultimasAcoes.map((a, i) => (
              <li key={i}>
                <strong>{a.quem ?? '—'}</strong> · {a.acao.replaceAll('_', ' ')}
                {a.alvo ? ` · ${a.alvo}` : ''} <span className="nota">({dataCurta(a.quando)})</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <button type="button" className="botao" onClick={carregar}>
        Atualizar os números
      </button>
    </div>
  )
}

function Numero({ nome, valor, destaque = false }) {
  return (
    <div className={`administracao-numero${destaque ? ' administracao-numero-destaque' : ''}`}>
      <strong>{valor ?? '—'}</strong>
      <span>{nome}</span>
    </div>
  )
}

// Barras deitadas, do maior para o menor
function Lista({ mapa, nome }) {
  const linhas = Object.entries(mapa ?? {}).sort((a, b) => b[1] - a[1])
  if (linhas.length === 0) return <p className="nota">Nada ainda.</p>
  const maior = Math.max(1, ...linhas.map(([, n]) => n))
  return (
    <ul className="administracao-deitadas">
      {linhas.map(([id, n]) => (
        <li key={id}>
          <span className="administracao-deitada-nome">{nome(id)}</span>
          <span className="administracao-deitada-barra">
            <span style={{ width: `${(100 * n) / maior}%` }} />
          </span>
          <strong>{n}</strong>
        </li>
      ))}
    </ul>
  )
}

export function ErroComTentar({ erro, aoTentar }) {
  return (
    <div className="administracao-erro">
      <p>{erro}</p>
      <button type="button" className="botao" onClick={aoTentar}>
        Tentar de novo
      </button>
    </div>
  )
}
