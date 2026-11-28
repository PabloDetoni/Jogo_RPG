import { useState } from 'react'
import { nomeDaClasse } from '../../dados/classes.js'
import { itemDoCatalogo, itens } from '../../dados/itens.js'
import { resultados } from '../../dados/resultados.js'
import { aplicarCorrecao, diasDaSuspensao, nomeComTitulo, podeFazer, prazosDaSuspensao, resumoDaCorrecao } from '../../regras/administracao.js'
import { ErroComTentar } from './AbaPainel.jsx'
import { dataCurta, useAcao, useCarregar } from './ajudantes.js'
import Mensagem from './Mensagem.jsx'
import { servicoAdm } from './servicoAdm.js'

// Jogadores (Parte 15): buscar pelo apelido; ver conta, save, personagens, itens e partidas; corrigir dados (ouro,
// itens, nível) sempre com motivo e o "antes → depois"; suspender ou banir (nunca apagar).
export default function AbaJogadores({ papel, jogadorEscolhido }) {
  const [busca, setBusca] = useState('')
  const [procurada, setProcurada] = useState('')
  const [escolhido, setEscolhido] = useState(jogadorEscolhido)
  const lista = useCarregar(() => servicoAdm.buscarJogadores(procurada), [procurada])

  if (escolhido) return <Jogador apelido={escolhido} papel={papel} aoVoltar={() => setEscolhido(null)} />
  return (
    <div className="administracao-jogadores">
      <form
        className="administracao-busca"
        onSubmit={(evento) => {
          evento.preventDefault()
          setProcurada(busca.trim())
        }}
      >
        <label>
          Apelido
          <input type="search" value={busca} onChange={(evento) => setBusca(evento.target.value)} placeholder="parte do apelido" />
        </label>
        <button type="submit" className="botao">
          Buscar
        </button>
      </form>
      {lista.erro && <ErroComTentar erro={lista.erro} aoTentar={lista.carregar} />}
      {lista.carregando && <p className="nota">Buscando...</p>}
      {!lista.carregando && !lista.erro && (lista.dados ?? []).length === 0 && <p className="nota">Ninguém com esse apelido.</p>}
      {(lista.dados ?? []).length > 0 && (
        <div className="administracao-tabela-rola">
          <table className="administracao-tabela">
            <thead>
              <tr>
                <th>Apelido</th>
                <th>Último acesso</th>
                <th>Nível total</th>
                <th>Ouro</th>
                <th>Partidas</th>
                <th>Situação</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {lista.dados.map((j) => {
                const nome = nomeComTitulo({ apelido: j.apelido, titulo: j.titulo, adm: Boolean(j.papel) })
                return (
                  <tr key={j.apelido}>
                    <td>
                      <strong>{nome.apelido}</strong> {nome.marca && <span className="marca-adm">{nome.marca}</span>}
                      {j.teste && <span className="administracao-selo">teste</span>}
                    </td>
                    <td>{dataCurta(j.ultimo_acesso)}</td>
                    <td className="numero">{j.nivel_total ?? '—'}</td>
                    <td className="numero">{j.ouro ?? '—'}</td>
                    <td className="numero">{j.partidas}</td>
                    <td>{j.punicao ? <span className="administracao-selo administracao-selo-ruim">{j.punicao.tipo === 'banimento' ? 'banida' : 'suspensa'}</span> : j.confirmada ? 'ok' : 'sem confirmar'}</td>
                    <td>
                      <button type="button" className="botao" onClick={() => setEscolhido(j.apelido)}>
                        Ver
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function Jogador({ apelido, papel, aoVoltar }) {
  const ficha = useCarregar(() => servicoAdm.jogador(apelido), [apelido])
  const equipe = useCarregar(() => servicoAdm.equipe(), [])
  const papelDoAlvo = (equipe.dados ?? []).find((m) => m.apelido === apelido)?.papel ?? null
  if (ficha.carregando && !ficha.dados) return <p className="nota">Carregando {apelido}...</p>
  if (ficha.erro) return <ErroComTentar erro={ficha.erro} aoTentar={ficha.carregar} />
  if (!ficha.dados) return <p className="nota">Não achei {apelido}.</p>
  const { save, partidas, punicoes } = ficha.dados
  const progresso = save?.progresso ?? null
  return (
    <div className="administracao-jogador">
      <button type="button" className="botao" onClick={aoVoltar}>
        ← Voltar à lista
      </button>
      <h3>
        {apelido} {papelDoAlvo && <span className="marca-adm">{papelDoAlvo === 'dono' ? 'dono' : 'ADM'}</span>}
      </h3>
      {!progresso ? (
        <p className="nota">Esta conta ainda não tem save na nuvem.</p>
      ) : (
        <>
          <p>
            Ouro: <strong>{progresso.ouro}</strong> · Líder: {progresso.lider ? nomeDaClasse(progresso.lider) : '—'} · save versão {save.versao} ({dataCurta(save.salvoEm)})
          </p>
          <p>
            Personagens:{' '}
            {(progresso.personagens ?? []).map((p) => `${nomeDaClasse(p.classe)} nível ${p.nivel}`).join(' · ') || 'nenhum'}
          </p>
          <p>
            Mochila: {(progresso.mochila ?? []).map((i) => `${itemDoCatalogo(i.id)?.nome ?? i.id} ×${i.quantidade}`).join(' · ') || 'vazia'}
          </p>
          <Correcao apelido={apelido} progresso={progresso} podeCorrigir={podeFazer(papel, 'corrigir', papelDoAlvo)} aoMudar={ficha.carregar} />
        </>
      )}
      <Punicao apelido={apelido} punicoes={punicoes} podePunir={podeFazer(papel, 'punir', papelDoAlvo)} aoMudar={ficha.carregar} />
      <section>
        <h4>Últimas partidas</h4>
        {(partidas ?? []).length === 0 ? (
          <p className="nota">Nenhuma partida.</p>
        ) : (
          <ul className="administracao-lista">
            {partidas.map((p) => (
              <li key={p.id}>
                {dataCurta(p.jogada_em)} · {resultados[p.resultado]?.nome ?? p.resultado} · {p.pontuacao} pontos · {p.ouro} de ouro · {p.monstros} monstros
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

const todosOsItens = Object.values(itens).filter((item) => item.raridade !== 'teste')

function Correcao({ apelido, progresso, podeCorrigir, aoMudar }) {
  const [ouro, setOuro] = useState(String(progresso.ouro ?? 0))
  const [niveis, setNiveis] = useState({})
  const [itensMudados, setItensMudados] = useState({})
  const [itemNovo, setItemNovo] = useState(todosOsItens[0]?.id ?? '')
  const [motivo, setMotivo] = useState('')
  const acao = useAcao()
  const depois = aplicarCorrecao(progresso, {
    ouro: Number(ouro),
    niveis: Object.fromEntries(Object.entries(niveis).map(([c, n]) => [c, Number(n)])),
    itens: Object.fromEntries(Object.entries(itensMudados).map(([id, q]) => [id, Number(q)])),
  })
  const resumo = resumoDaCorrecao(progresso, depois)
  const quantidade = (id) => itensMudados[id] ?? String((progresso.mochila ?? []).find((i) => i.id === id)?.quantidade ?? 0)
  const idsNaTela = [...new Set([...(progresso.mochila ?? []).map((i) => i.id), ...Object.keys(itensMudados)])]
  const motivoOk = motivo.trim().length >= 3
  const corrigir = () =>
    acao.fazer(() => servicoAdm.corrigir(apelido, depois, { antes: resumo.antes, depois: resumo.depois }, motivo.trim()), (d) => `Corrigido. O save de ${apelido} está na versão ${d?.versao ?? 'nova'}.`).then((r) => {
      if (r.ok) {
        setNiveis({})
        setItensMudados({})
        setMotivo('')
        aoMudar()
      }
    })

  return (
    <section className="administracao-correcao">
      <h4>Corrigir dados</h4>
      {!podeCorrigir.ok && <p className="nota">{podeCorrigir.motivo}</p>}
      <fieldset disabled={!podeCorrigir.ok || acao.ocupado}>
        <label>
          Ouro <input type="number" min="0" value={ouro} onChange={(e) => setOuro(e.target.value)} />
        </label>
        {(progresso.personagens ?? []).map((p) => (
          <label key={p.classe}>
            Nível do {nomeDaClasse(p.classe)}{' '}
            <input type="number" min="1" max="100" value={niveis[p.classe] ?? p.nivel} onChange={(e) => setNiveis({ ...niveis, [p.classe]: e.target.value })} />
          </label>
        ))}
        <div className="administracao-itens">
          {idsNaTela.map((id) => (
            <label key={id}>
              {itemDoCatalogo(id)?.nome ?? id} <input type="number" min="0" value={quantidade(id)} onChange={(e) => setItensMudados({ ...itensMudados, [id]: e.target.value })} />
            </label>
          ))}
          <span className="administracao-linha">
            <select value={itemNovo} onChange={(e) => setItemNovo(e.target.value)} aria-label="Item para dar">
              {todosOsItens.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nome}
                </option>
              ))}
            </select>
            <button type="button" className="botao" onClick={() => setItensMudados({ ...itensMudados, [itemNovo]: String(Number(quantidade(itemNovo)) + 1) })}>
              + 1 deste item
            </button>
          </span>
        </div>
        <label className="administracao-motivo">
          Motivo (fica no registro) <input type="text" value={motivo} maxLength={300} onChange={(e) => setMotivo(e.target.value)} placeholder="ex.: perdeu o ouro num erro do jogo" />
        </label>
      </fieldset>
      {resumo.mudou && (
        <div className="administracao-antes-depois" aria-label="O que muda">
          {Object.keys(resumo.depois).map((chave) => (
            <span key={chave} className={resumo.depois[chave] >= resumo.antes[chave] ? 'mudanca-boa' : 'mudanca-ruim'}>
              {itemDoCatalogo(chave)?.nome ?? chave}: {resumo.antes[chave]} → {resumo.depois[chave]}
            </span>
          ))}
        </div>
      )}
      <button type="button" className="botao" disabled={!podeCorrigir.ok || !resumo.mudou || !motivoOk || acao.ocupado} onClick={corrigir}>
        {!resumo.mudou ? 'Nada mudou ainda' : !motivoOk ? 'Escreva o motivo para corrigir' : `Corrigir o save de ${apelido}`}
      </button>
      <Mensagem mensagem={acao.mensagem} />
    </section>
  )
}

function Punicao({ apelido, punicoes, podePunir, aoMudar }) {
  const [tipo, setTipo] = useState('suspensao')
  const [prazo, setPrazo] = useState('7')
  const [outro, setOutro] = useState('')
  const [motivo, setMotivo] = useState('')
  const [confirmando, setConfirmando] = useState(false)
  const acao = useAcao()
  const ativa = (punicoes ?? []).find((p) => !p.desfeitaEm && (!p.ate || new Date(p.ate) > new Date()))
  const dias = diasDaSuspensao(prazo, outro)
  const motivoOk = motivo.trim().length >= 3
  const pronto = motivoOk && (tipo === 'banimento' || dias)
  const terminar = (r) => {
    if (r.ok) {
      setMotivo('')
      setConfirmando(false)
      aoMudar()
    }
  }
  return (
    <section className="administracao-punicao">
      <h4>Suspender ou banir</h4>
      {ativa ? (
        <>
          <p>
            <span className="administracao-selo administracao-selo-ruim">{ativa.tipo === 'banimento' ? 'banida' : `suspensa até ${dataCurta(ativa.ate)}`}</span> Motivo: {ativa.motivo}
          </p>
          <label className="administracao-motivo">
            Motivo para desfazer <input type="text" value={motivo} maxLength={300} onChange={(e) => setMotivo(e.target.value)} />
          </label>
          <button type="button" className="botao" disabled={!podePunir.ok || !motivoOk || acao.ocupado} onClick={() => acao.fazer(() => servicoAdm.desfazerPunicao(apelido, motivo.trim()), 'Punição desfeita: a conta já pode entrar.').then(terminar)}>
            {motivoOk ? 'Desfazer a punição' : 'Escreva o motivo para desfazer'}
          </button>
        </>
      ) : (
        <fieldset disabled={!podePunir.ok || acao.ocupado}>
          {!podePunir.ok && <p className="nota">{podePunir.motivo}</p>}
          <span className="administracao-linha">
            <label>
              <input type="radio" name="tipo" checked={tipo === 'suspensao'} onChange={() => setTipo('suspensao')} /> Suspender
            </label>
            <label>
              <input type="radio" name="tipo" checked={tipo === 'banimento'} onChange={() => setTipo('banimento')} /> Banir (para sempre, até um ADM desfazer)
            </label>
          </span>
          {tipo === 'suspensao' && (
            <span className="administracao-linha">
              {prazosDaSuspensao.map((p) => (
                <label key={p.id}>
                  <input type="radio" name="prazo" checked={prazo === p.id} onChange={() => setPrazo(p.id)} /> {p.nome}
                </label>
              ))}
              {prazo === 'outro' && <input type="number" min="1" max="3650" value={outro} onChange={(e) => setOutro(e.target.value)} aria-label="Dias" placeholder="dias" />}
            </span>
          )}
          <label className="administracao-motivo">
            Motivo (a conta vê ao tentar entrar) <input type="text" value={motivo} maxLength={300} onChange={(e) => setMotivo(e.target.value)} />
          </label>
          {!confirmando ? (
            <button type="button" className="botao" disabled={!pronto} onClick={() => setConfirmando(true)}>
              {!motivoOk ? 'Escreva o motivo' : tipo === 'banimento' ? `Banir ${apelido}...` : `Suspender ${apelido} por ${dias ?? '?'} dia(s)...`}
            </button>
          ) : (
            <span className="administracao-linha">
              <button type="button" className="botao administracao-perigo" onClick={() => acao.fazer(() => servicoAdm.punir(apelido, tipo, tipo === 'suspensao' ? dias : null, motivo.trim()), tipo === 'banimento' ? `${apelido} foi banida.` : `${apelido} foi suspensa.`).then(terminar)}>
                Confirmar: {tipo === 'banimento' ? 'banir' : `suspender por ${dias} dia(s)`}
              </button>
              <button type="button" className="botao" onClick={() => setConfirmando(false)}>
                Cancelar
              </button>
            </span>
          )}
        </fieldset>
      )}
      <Mensagem mensagem={acao.mensagem} />
    </section>
  )
}
