import { useEffect, useMemo, useRef, useState } from 'react'
import { numerosDoCodigo } from '../../conta/balanceamentoPublicado.js'
import { numerosEditaveis, raizesDoBalanceamento } from '../../dados/numerosEditaveis.js'
import { aplicarNumeros, diferencaDoCodigo, retratoDosNumeros, validarNumeros } from '../../regras/balanceamentoPublicado.js'
import { conferirMetas } from '../../regras/metasDoBalanceamento.js'
import { ErroComTentar } from './AbaPainel.jsx'
import { dataCurta, useAcao, useCarregar } from './ajudantes.js'
import Mensagem from './Mensagem.jsx'
import { servicoAdm } from './servicoAdm.js'

const grupos = [...new Set(numerosEditaveis.map((e) => e.grupo))]

// Balanceamento (Parte 15): os números em tabelas, com o nome de cada um; o simulador responde na hora (as metas em
// verde ou vermelho); publicar manda para o banco e o jogo de todos passa a usar; dá para voltar a uma versão.
export default function AbaBalanceamento() {
  const [editados, setEditados] = useState({}) // chave → texto do campo
  const [grupo, setGrupo] = useState(grupos[0])
  const [nota, setNota] = useState('')
  const acao = useAcao()
  const versoes = useCarregar(() => servicoAdm.versoesDoBalanceamento())
  // os números de agora (os publicados que este navegador carregou), para voltar a eles ao sair da aba
  const [deAgora, setDeAgora] = useState(() => retratoDosNumeros(raizesDoBalanceamento, numerosEditaveis))
  const paraVoltar = useRef(deAgora)
  useEffect(() => {
    paraVoltar.current = deAgora
  }, [deAgora])
  useEffect(() => () => aplicarNumeros(raizesDoBalanceamento, paraVoltar.current, numerosEditaveis), [])

  const valores = useMemo(() => {
    const { validos } = validarNumeros(editados, numerosEditaveis)
    return { ...deAgora, ...validos }
  }, [editados, deAgora])
  const invalidos = validarNumeros(editados, numerosEditaveis).recusados
  // aplica os editados no jogo deste navegador e confere as metas pelo simulador
  const metas = useMemo(() => {
    aplicarNumeros(raizesDoBalanceamento, valores, numerosEditaveis)
    return conferirMetas()
  }, [valores])
  const mudados = Object.keys(editados).filter((chave) => !invalidos.includes(chave) && Number(editados[chave]) !== deAgora[chave])
  const paraPublicar = diferencaDoCodigo(valores, numerosDoCodigo)
  const ativa = (versoes.dados ?? []).find((v) => v.ativa)

  return (
    <div className="administracao-balanceamento">
      <div className="administracao-metas" aria-label="Metas do simulador">
        <h3>Metas do simulador ({metas.filter((m) => m.ok).length} de {metas.length} ok)</h3>
        <ul>
          {metas.map((m) => (
            <li key={m.id} className={m.ok ? 'meta-ok' : 'meta-falha'}>
              <span aria-hidden="true">{m.ok ? '✔' : '✘'}</span> <strong>{m.regiao}:</strong> {m.texto}
            </li>
          ))}
        </ul>
      </div>
      <div className="administracao-numeros">
        <label>
          Grupo{' '}
          <select value={grupo} onChange={(e) => setGrupo(e.target.value)}>
            {grupos.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        <div className="administracao-tabela-rola">
          <table className="administracao-tabela">
            <thead>
              <tr>
                <th>Número</th>
                <th>No código</th>
                <th>Agora</th>
                <th>Novo</th>
              </tr>
            </thead>
            <tbody>
              {numerosEditaveis
                .filter((e) => e.grupo === grupo)
                .map((e) => (
                  <tr key={e.chave} className={invalidos.includes(e.chave) ? 'linha-invalida' : mudados.includes(e.chave) ? 'linha-mudada' : ''}>
                    <td>{e.nome}</td>
                    <td className="numero">{numerosDoCodigo[e.chave]}</td>
                    <td className="numero">{deAgora[e.chave]}</td>
                    <td>
                      <input
                        type="number"
                        min={e.min}
                        max={e.max}
                        step={e.passo}
                        value={editados[e.chave] ?? ''}
                        placeholder={String(deAgora[e.chave])}
                        aria-label={e.nome}
                        onChange={(ev) => setEditados({ ...editados, [e.chave]: ev.target.value })}
                      />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        {invalidos.length > 0 && <p className="mensagem-do-reino-erro">Fora do limite (vale o número de agora): {invalidos.map((c) => numerosEditaveis.find((e) => e.chave === c)?.nome ?? c).join(', ')}</p>}
        <p className="nota">
          {mudados.length} número(s) mudado(s) nesta edição; ao publicar, vão para o banco {Object.keys(paraPublicar).length} número(s) diferentes do código.
        </p>
        <span className="administracao-linha">
          <label className="administracao-motivo">
            Nota da versão <input type="text" value={nota} maxLength={200} onChange={(e) => setNota(e.target.value)} placeholder="ex.: lobo mais fraco" />
          </label>
          <button
            type="button"
            className="botao"
            disabled={mudados.length === 0 || acao.ocupado}
            onClick={() =>
              acao.fazer(() => servicoAdm.publicarBalanceamento(paraPublicar, nota.trim()), (d) => `Publicado: versão ${d?.versao}. Quem abrir o jogo agora já usa estes números.`).then((r) => {
                if (r.ok) {
                  setDeAgora({ ...valores })
                  setEditados({})
                  setNota('')
                  versoes.carregar()
                }
              })
            }
          >
            {mudados.length === 0 ? 'Mude um número para publicar' : `Publicar ${mudados.length} mudança(s)`}
          </button>
          <button type="button" className="botao" disabled={Object.keys(editados).length === 0} onClick={() => setEditados({})}>
            Desfazer a edição
          </button>
        </span>
        <Mensagem mensagem={acao.mensagem} />
      </div>
      <section>
        <h3>Versões publicadas</h3>
        {versoes.erro && <ErroComTentar erro={versoes.erro} aoTentar={versoes.carregar} />}
        <p className="nota">Agora vale: {ativa ? `a versão ${ativa.versao}` : 'os números do código'}.</p>
        <ul className="administracao-lista">
          {(versoes.dados ?? []).map((v) => (
            <li key={v.versao}>
              <strong>Versão {v.versao}</strong> {v.ativa && <span className="administracao-selo">valendo</span>} · {dataCurta(v.publicada_em)} · {v.quem ?? '—'} · {v.nota ?? 'sem nota'} · {Object.keys(v.numeros ?? {}).length} número(s)
              {!v.ativa && (
                <button type="button" className="botao" disabled={acao.ocupado} onClick={() => acao.fazer(() => servicoAdm.voltarBalanceamento(v.versao, `voltar à versão ${v.versao}`), `Voltou à versão ${v.versao}.`).then(versoes.carregar)}>
                  Voltar a esta versão
                </button>
              )}
            </li>
          ))}
        </ul>
        {ativa && (
          <button type="button" className="botao" disabled={acao.ocupado} onClick={() => acao.fazer(() => servicoAdm.voltarBalanceamento(0, 'voltar aos números do código'), 'Agora valem os números do código.').then(versoes.carregar)}>
            Voltar aos números do código
          </button>
        )}
      </section>
    </div>
  )
}
