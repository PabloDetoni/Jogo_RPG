import { useEffect, useState } from 'react'
import { nomeDaClasse } from '../../dados/classes.js'
import { resultados } from '../../dados/resultados.js'
import { mapaDoBioma } from '../../regras/mapaDaPartida.js'
import { nomeDoItem } from '../../regras/textosDosItens.js'
import { dataCurta, useCarregar } from './ajudantes.js'
import { BarraDividida, BarrasDeitadas, Cartao, GraficoDeLinhas } from './graficos.jsx'
import { resumoDeExemplo, seriesDeExemplo } from './painelDeExemplo.js'
import { semSessaoNoDev } from './exemploNoDev.js'
import { ErroComTentar, PainelDeAntes } from './PainelDeAntes.jsx'
import { servicoAdm } from './servicoAdm.js'
import { alertasDoPainel, fraseDaEconomia, fraseDaTendencia, fraseDasPartidasPorDia, fraseDeOndeCaem, fraseDeQuemDerruba, fraseDoFunil, fraseDosItens, fraseDosLideres, fraseDosResultados } from '../../regras/painel.js'

// Parte 51: o painel se atualiza sozinho a cada minuto (sem recarregar a página)
const msParaAtualizar = 60000

export { ErroComTentar }

// O Painel da Administração (Parte 37, Fase Extra): os cartões do topo, os gráficos (desenhados em SVG, graficos.jsx),
// a linha do tempo da equipe e o filtro de período. Os números vêm já somados do banco (SQL 009: adm_painel_resumo e
// adm_painel_series). Sem o 009 no banco: no npm run dev, dados de EXEMPLO com a faixa; no site, o aviso "Falta rodar o
// SQL 009" e o painel de antes embaixo.
const periodos = [
  { id: '7', nome: '7 dias' },
  { id: '30', nome: '30 dias' },
  { id: 'tudo', nome: 'Tudo' },
]
// (a ordem testada no validador de paleta: o amarelo e o laranja nunca ficam lado a lado)
const coresDosResultados = { grandeVitoria: 'var(--grafico-4)', vitoria: 'var(--grafico-1)', retornoForcado: 'var(--grafico-3)', derrota: 'var(--grafico-2)' }
const nomesDosMobs = { lobo: 'Lobo', loboAlfa: 'Lobo Alfa', aranha: 'Aranha', aranhaMae: 'Aranha-Mãe', javali: 'Javali', goblinLanceiro: 'Goblin lanceiro', goblinArqueiro: 'Goblin arqueiro', goblinXama: 'Goblin xamã', orc: 'Orc', ogro: 'Ogro', cervo: 'Cervo', coelho: 'Coelho' }
const regioesDaFloresta = Object.fromEntries((mapaDoBioma('floresta')?.regioes ?? []).map((r) => [r.id, r.nome]))
const icones = { aprovar: '✔', recusar: '✖', punir: '⛔', desfazer: '↺', publicar: '⬆', voltar: '↺', definir: '★', marcar: '⚑', corrigir: '✎', criar: '＋' }
const iconeDaAcao = (acao) => icones[Object.keys(icones).find((k) => acao.startsWith(k))] ?? '•'

// De { id: n } para [{ nome, valor }], do maior para o menor
const emLista = (mapa, nome) =>
  Object.entries(mapa ?? {})
    .map(([id, valor]) => ({ nome: nome(id), valor: Number(valor) || 0 }))
    .sort((a, b) => b.valor - a.valor)
const diaEMes = (dia) => `${dia.slice(8, 10)}/${dia.slice(5, 7)}`

// Os números do painel (o banco; sem o 009 ou sem uma conta de verdade no npm run dev, o EXEMPLO)
async function buscarOPainel(periodo) {
  if (await semSessaoNoDev()) return { ok: true, dados: { resumo: resumoDeExemplo(), series: seriesDeExemplo(periodo), exemplo: true } }
  const [resumo, series] = await Promise.all([servicoAdm.painelResumo(), servicoAdm.painelSeries(periodo)])
  if (resumo.ok && series.ok) return { ok: true, dados: { resumo: resumo.dados, series: series.dados } }
  if (resumo.faltaFuncao || series.faltaFuncao) {
    if (import.meta.env.DEV) return { ok: true, dados: { resumo: resumoDeExemplo(), series: seriesDeExemplo(periodo), exemplo: true } }
    return { ok: true, dados: { faltaSql: true } }
  }
  return { ok: false, mensagem: (resumo.ok ? series : resumo).mensagem }
}

export default function AbaPainel({ abrirJogador = null, abrirAba = null }) {
  const [periodo, setPeriodo] = useState('30')
  const [escolhas, setEscolhas] = useState({})
  const escolher = (grafico, valor) => setEscolhas((atuais) => ({ ...atuais, [grafico]: atuais[grafico] === valor ? null : valor }))
  const { carregando, dados, erro, carregar } = useCarregar(async () => {
    const resposta = await buscarOPainel(periodo)
    // (Parte 51: a hora da última atualização vai junto com os números)
    return resposta.ok ? { ...resposta, dados: { ...resposta.dados, atualizadoEm: new Date() } } : resposta
  }, [periodo])
  // Parte 51: atualizar sem recarregar a página (a cada minuto, e no botão), mostrando a hora da última vez
  useEffect(() => {
    const relogio = setInterval(() => {
      if (!document.hidden) carregar()
    }, msParaAtualizar)
    return () => clearInterval(relogio)
  }, [carregar])

  if (carregando && !dados) return <p className="nota">Carregando os números...</p>
  if (erro) return <ErroComTentar erro={erro} aoTentar={carregar} />
  if (dados?.faltaSql) {
    return (
      <div className="administracao-painel">
        <p className="painel-falta-sql">
          <strong>Falta rodar o SQL 009</strong> (supabase/009_painel_adm.sql) no banco para os gráficos novos aparecerem. Quem roda é o Claude do chat. Enquanto isso, os números de antes:
        </p>
        <PainelDeAntes />
      </div>
    )
  }
  const { resumo, series, exemplo } = dados
  const r = resumo ?? {}
  const s = series ?? {}
  const dias = (s.partidasPorDia ?? []).map((d) => diaEMes(d.dia))
  const lideres = emLista(s.lideres, (id) => nomeDaClasse(id))
  const partesDoResultado = ['grandeVitoria', 'vitoria', 'retornoForcado', 'derrota'].map((id) => ({ id, nome: resultados[id]?.nome ?? id, valor: Number(s.resultados?.[id]) || 0, cor: coresDosResultados[id] }))
  const semanas = s.porSemana ?? []
  const derrubados = emLista(s.derrubadoPor, (id) => nomesDosMobs[id] ?? id)
  const quedas = emLista(s.regiaoDaQueda, (id) => regioesDaFloresta[id] ?? id)
  const economia = s.economiaPorDia ?? []
  const itens = emLista(s.itensMaisComprados, (id) => nomeDoItem(id) ?? id)
  const funil = s.funil ?? {}
  const passosDoFunil = [
    { nome: 'Criaram a conta', valor: funil.criaram ?? 0 },
    { nome: 'Jogaram 1 partida', valor: funil.jogaram1 ?? 0 },
    { nome: 'Jogaram 5 partidas', valor: funil.jogaram5 ?? 0 },
    { nome: 'Voltaram noutro dia', valor: funil.voltaram ?? 0 },
  ]
  // Parte 51: o que a equipe precisa olhar agora (no topo) e o detalhe do que foi clicado
  const alertas = alertasDoPainel(r, { derrubados, quedas, resultados: partesDoResultado, funil: passosDoFunil })
  const porcento = (parte, lista) => Math.round((100 * parte) / Math.max(1, lista.reduce((t, i) => t + i.valor, 0)))
  const diaEscolhido = escolhas.dia ?? null
  const detalheDoDia =
    diaEscolhido !== null && s.partidasPorDia?.[diaEscolhido]
      ? (() => {
          const dia = s.partidasPorDia[diaEscolhido]
          const ouro = economia.find((d) => d.dia === dia.dia)
          return (
            <span>
              <strong>{diaEMes(dia.dia)}</strong>: {dia.partidas} {dia.partidas === 1 ? 'partida' : 'partidas'}
              {ouro ? ` · ${Number(ouro.ganho) || 0} de ouro ganho nas partidas e ${Number(ouro.gasto) || 0} gasto no Reino` : ''}.
            </span>
          )
        })()
      : null
  const detalheDaBarra = (grafico, lista, texto, aba) => {
    const item = lista.find((i) => i.nome === escolhas[grafico])
    if (!item) return null
    return (
      <span>
        <strong>{item.nome}</strong>: {texto(item, porcento(item.valor, lista))}
        {aba && abrirAba && (
          <button type="button" className="botao botao-pequeno" onClick={() => abrirAba(aba)}>
            {aba === 'balanceamento' ? 'Abrir o Balanceamento' : 'Abrir'}
          </button>
        )}
      </span>
    )
  }

  return (
    <div className="administracao-painel painel-novo">
      {exemplo && (
        <p className="painel-exemplo" role="note">
          <strong>EXEMPLO</strong> · dados inventados, só no npm run dev (sem o SQL 009 no banco ou sem uma conta de verdade da equipe).
        </p>
      )}
      {alertas.length > 0 && (
        <section className="painel-alertas" aria-label="O que olhar agora">
          <h3>O que olhar agora</h3>
          <ul>
            {alertas.map((a) => (
              <li key={a.id} className={`painel-alerta painel-alerta-${a.nivel}`} data-alerta={a.id}>
                <span>{a.texto}</span>
                {abrirAba && (
                  <button type="button" className="botao botao-pequeno" onClick={() => abrirAba(a.aba)}>
                    {a.botao}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="administracao-cartoes">
        <Numero nome="Jogadores cadastrados" valor={r.cadastrados} />
        <Numero nome="Ativos nos últimos 7 dias" valor={r.ativos7Dias} />
        <Numero nome="Partidas hoje" valor={r.partidasHoje} />
        <Numero nome="Partidas na semana" valor={r.partidasSemana} />
        <Numero nome="Criações para aprovar" valor={r.criacoesPendentes} destaque={r.criacoesPendentes > 0} />
        <Numero nome="Punições ativas" valor={r.punicoesAtivas} />
      </div>

      <div className="painel-periodo" role="group" aria-label="Período dos gráficos">
        <span>Período:</span>
        {periodos.map((p) => (
          <button key={p.id} type="button" className={`botao${periodo === p.id ? ' selecionado' : ''}`} aria-pressed={periodo === p.id} onClick={() => setPeriodo(p.id)}>
            {p.nome}
          </button>
        ))}
        <button type="button" className="botao" onClick={carregar}>
          Atualizar
        </button>
        <span className="nota" data-atualizado>
          {carregando ? 'Atualizando...' : dados.atualizadoEm ? `Atualizado às ${dados.atualizadoEm.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} · sozinho a cada minuto` : ''}
        </span>
      </div>

      <Cartao titulo="Partidas por dia" frase={fraseDasPartidasPorDia((s.partidasPorDia ?? []).map((d) => ({ rotulo: diaEMes(d.dia), partidas: d.partidas })))} explicacao="Quantas partidas as contas jogaram em cada dia (contas de teste ficam de fora). Clique num dia para ver o detalhe." vazio={dias.length === 0} detalhe={detalheDoDia}>
        <GraficoDeLinhas rotulos={dias} series={[{ nome: 'Partidas', cor: 'var(--grafico-1)', valores: (s.partidasPorDia ?? []).map((d) => d.partidas) }]} aoEscolher={(i) => escolher('dia', i)} escolhido={diaEscolhido} />
      </Cartao>

      <div className="painel-duas-colunas">
        <Cartao titulo="Quem vai de Líder" frase={fraseDosLideres(lideres)} explicacao="A classe escolhida como Líder em cada partida (guardado a partir do SQL 009)." vazio={lideres.length === 0}>
          <BarrasDeitadas itens={lideres} />
        </Cartao>
        <Cartao titulo="Como as partidas acabam" frase={fraseDosResultados(partesDoResultado)} explicacao="A parte de cada resultado no total de partidas do período." vazio={partesDoResultado.every((p) => p.valor === 0)}>
          <BarraDividida partes={partesDoResultado} />
        </Cartao>
      </div>

      <div className="painel-duas-colunas">
        <Cartao titulo="Duração média por semana" frase={fraseDaTendencia(semanas.map((w) => w.minutos), { nome: 'Uma partida dura', unidade: ' min' })} explicacao="Quantos minutos dura uma partida, em média, em cada semana." vazio={semanas.length === 0}>
          <GraficoDeLinhas rotulos={semanas.map((w) => diaEMes(w.semana))} series={[{ nome: 'Minutos', cor: 'var(--grafico-3)', valores: semanas.map((w) => Number(w.minutos) || 0) }]} unidade=" min" />
        </Cartao>
        <Cartao titulo="Pontuação média por semana" frase={fraseDaTendencia(semanas.map((w) => w.pontuacao), { nome: 'A pontuação média é' })} explicacao="A pontuação de uma partida, em média, em cada semana." vazio={semanas.length === 0}>
          <GraficoDeLinhas rotulos={semanas.map((w) => diaEMes(w.semana))} series={[{ nome: 'Pontuação', cor: 'var(--grafico-3)', valores: semanas.map((w) => Number(w.pontuacao) || 0) }]} />
        </Cartao>
      </div>

      <div className="painel-duas-colunas">
        <Cartao
          titulo="Quem mais derruba o grupo"
          frase={fraseDeQuemDerruba(derrubados)}
          explicacao="O monstro que derrubou alguém do grupo por último em cada partida. Clique num monstro para ver mais."
          vazio={derrubados.length === 0}
          detalhe={detalheDaBarra('mob', derrubados, (item, p) => `derrubou o grupo em ${item.valor} partidas, ${p}% das quedas. Se for demais, a ficha dele fica no Balanceamento. `, 'balanceamento')}
        >
          <BarrasDeitadas itens={derrubados} cor="var(--grafico-2)" aoEscolher={(item) => escolher('mob', item.nome)} escolhido={escolhas.mob} />
        </Cartao>
        <Cartao
          titulo="Onde os grupos caem"
          frase={fraseDeOndeCaem(quedas)}
          explicacao="A região onde terminaram as Derrotas e os Retornos forçados. Clique numa região para ver mais."
          vazio={quedas.length === 0}
          detalhe={detalheDaBarra('regiao', quedas, (item, p) => `${item.valor} partidas acabaram aqui, ${p}% das quedas. `, 'balanceamento')}
        >
          <BarrasDeitadas itens={quedas} cor="var(--grafico-2)" aoEscolher={(item) => escolher('regiao', item.nome)} escolhido={escolhas.regiao} />
        </Cartao>
      </div>

      <div className="painel-duas-colunas">
        <Cartao titulo="Ouro por dia" frase={fraseDaEconomia(economia)} explicacao="O ouro que entra nas partidas e o que sai no Mercado e na Forja (a mesma escala)." vazio={economia.length === 0}>
          <GraficoDeLinhas
            rotulos={economia.map((d) => diaEMes(d.dia))}
            series={[
              { nome: 'Ganho nas partidas', cor: 'var(--grafico-1)', valores: economia.map((d) => Number(d.ganho) || 0) },
              { nome: 'Gasto no Reino', cor: 'var(--grafico-2)', valores: economia.map((d) => Number(d.gasto) || 0) },
            ]}
            unidade=" de ouro"
          />
        </Cartao>
        <Cartao titulo="O que mais se compra" frase={fraseDosItens(itens)} explicacao="Os itens mais comprados no Mercado e na Forja (as compras guardadas a partir do SQL 009)." vazio={itens.length === 0}>
          <BarrasDeitadas itens={itens} />
        </Cartao>
      </div>

      <Cartao titulo="Os jogadores novos" frase={fraseDoFunil(passosDoFunil)} explicacao="Das contas criadas no período: quantas jogaram 1 partida, 5 partidas e voltaram noutro dia." vazio={!passosDoFunil[0].valor}>
        <BarrasDeitadas itens={passosDoFunil} cor="var(--grafico-1)" porcentoDe={passosDoFunil[0].valor} />
      </Cartao>

      <section className="painel-grafico">
        <h3>O que a equipe fez</h3>
        <p className="painel-explicacao">As últimas ações da equipe na Administração (o registro, que ninguém apaga).</p>
        {(r.linhaDoTempo ?? []).length === 0 ? (
          <p className="painel-vazio">Nenhuma ação registrada ainda.</p>
        ) : (
          <ol className="painel-linha-do-tempo">
            {r.linhaDoTempo.map((a, i) => (
              <li key={i}>
                <span className="painel-icone" aria-hidden="true">
                  {iconeDaAcao(a.acao)}
                </span>
                <span>
                  {/* Parte 51: clicar em quem fez (ou no jogador punido ou corrigido) abre ele na aba Jogadores */}
                  {a.quem && abrirJogador ? (
                    <button type="button" className="painel-link" onClick={() => abrirJogador(a.quem)}>
                      <strong>{a.quem}</strong>
                    </button>
                  ) : (
                    <strong>{a.quem ?? '—'}</strong>
                  )}
                  {a.titulo ? <span className="painel-titulo"> ADM · {a.titulo}</span> : null} {a.acao.replaceAll('_', ' ')}
                  {a.alvo && abrirJogador && /^(punir|desfazer|corrigir|marcar)/.test(a.acao) ? (
                    <>
                      :{' '}
                      <button type="button" className="painel-link" onClick={() => abrirJogador(a.alvo)}>
                        {a.alvo}
                      </button>
                    </>
                  ) : a.alvo ? (
                    `: ${a.alvo}`
                  ) : (
                    ''
                  )}
                </span>
                <time className="nota">{dataCurta(a.quando)}</time>
              </li>
            ))}
          </ol>
        )}
      </section>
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
