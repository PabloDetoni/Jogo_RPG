import { useState } from 'react'
import { podeFazer, validarTitulo } from '../../regras/administracao.js'
import { ErroComTentar } from './AbaPainel.jsx'
import { dataCurta, useAcao, useCarregar } from './ajudantes.js'
import Mensagem from './Mensagem.jsx'
import SegundoFator from './SegundoFator.jsx'
import { servicoAdm } from './servicoAdm.js'

// Equipe (Parte 15): a lista de ADMs, dar e tirar ADM e o título (só o dono), e o registro de ações (ninguém apaga)
export default function AbaEquipe({ papel }) {
  const equipe = useCarregar(() => servicoAdm.equipe())
  const registro = useCarregar(() => servicoAdm.registro(100))
  const acao = useAcao()
  const [apelido, setApelido] = useState('')
  const [titulo, setTitulo] = useState('')
  const [editando, setEditando] = useState(null) // { apelido, titulo }
  const podeMexer = podeFazer(papel, 'darAdm')
  const tituloNovo = validarTitulo(titulo)
  const atualizar = (r) => {
    if (r.ok) {
      equipe.carregar()
      registro.carregar()
    }
    return r
  }

  return (
    <div className="administracao-equipe">
      <SegundoFator />
      <section>
        <h3>A equipe</h3>
        {equipe.erro && <ErroComTentar erro={equipe.erro} aoTentar={equipe.carregar} />}
        <ul className="administracao-lista">
          {(equipe.dados ?? []).map((m) => (
            <li key={m.apelido} className="administracao-membro">
              <strong>{m.apelido}</strong> <span className="marca-adm">{m.papel === 'dono' ? 'dono' : 'ADM'}</span>
              <span className="administracao-titulo">título: {m.titulo ?? '—'}</span>
              <span className="nota">desde {dataCurta(m.desde)}</span>
              {podeMexer.ok && editando?.apelido !== m.apelido && (
                <button type="button" className="botao" onClick={() => setEditando({ apelido: m.apelido, titulo: m.titulo ?? '' })}>
                  Mudar o título
                </button>
              )}
              {podeMexer.ok && m.papel !== 'dono' && (
                <button type="button" className="botao administracao-perigo" disabled={acao.ocupado} onClick={() => acao.fazer(() => servicoAdm.definirAdm(m.apelido, false), `${m.apelido} não é mais ADM.`).then(atualizar)}>
                  Tirar ADM
                </button>
              )}
              {editando?.apelido === m.apelido && (
                <span className="administracao-linha">
                  <input type="text" value={editando.titulo} maxLength={24} onChange={(e) => setEditando({ ...editando, titulo: e.target.value })} aria-label={`Título de ${m.apelido}`} />
                  <button
                    type="button"
                    className="botao"
                    disabled={!validarTitulo(editando.titulo).ok || acao.ocupado}
                    onClick={() =>
                      acao.fazer(() => servicoAdm.definirTitulo(m.apelido, validarTitulo(editando.titulo).titulo), `Título de ${m.apelido}: ${validarTitulo(editando.titulo).titulo}.`).then((r) => {
                        atualizar(r)
                        if (r.ok) setEditando(null)
                      })
                    }
                  >
                    Salvar o título
                  </button>
                  <button type="button" className="botao" onClick={() => setEditando(null)}>
                    Cancelar
                  </button>
                </span>
              )}
            </li>
          ))}
        </ul>
        {!podeMexer.ok && <p className="nota">{podeMexer.motivo} Você vê a lista e o registro.</p>}
      </section>
      {podeMexer.ok && (
        <section>
          <h3>Dar ADM</h3>
          <p className="nota">O ADM tem todos os poderes do dono, menos mexer na equipe (dar e tirar ADM, títulos).</p>
          <span className="administracao-linha">
            <label>
              Apelido <input type="text" value={apelido} onChange={(e) => setApelido(e.target.value)} />
            </label>
            <label>
              Título <input type="text" value={titulo} maxLength={24} onChange={(e) => setTitulo(e.target.value)} placeholder="ex.: Little B" />
            </label>
            <button
              type="button"
              className="botao"
              disabled={!apelido.trim() || !tituloNovo.ok || acao.ocupado}
              onClick={() =>
                acao.fazer(() => servicoAdm.definirAdm(apelido.trim(), true, tituloNovo.titulo), `${apelido.trim()} agora é ADM (${tituloNovo.titulo}).`).then((r) => {
                  atualizar(r)
                  if (r.ok) {
                    setApelido('')
                    setTitulo('')
                  }
                })
              }
            >
              {!apelido.trim() ? 'Escreva o apelido' : !tituloNovo.ok ? tituloNovo.motivo : `Dar ADM a ${apelido.trim()}`}
            </button>
          </span>
        </section>
      )}
      <Mensagem mensagem={acao.mensagem} />
      <section>
        <h3>Registro de ações (ninguém altera nem apaga)</h3>
        {registro.erro && <ErroComTentar erro={registro.erro} aoTentar={registro.carregar} />}
        {(registro.dados ?? []).length === 0 && !registro.erro && <p className="nota">Nada registrado ainda.</p>}
        {(registro.dados ?? []).length > 0 && (
          <div className="administracao-tabela-rola">
            <table className="administracao-tabela">
              <thead>
                <tr>
                  <th>Quando</th>
                  <th>Quem</th>
                  <th>O quê</th>
                  <th>Em quem</th>
                  <th>Antes → depois</th>
                  <th>Motivo</th>
                </tr>
              </thead>
              <tbody>
                {registro.dados.map((r, i) => (
                  <tr key={i}>
                    <td>{dataCurta(r.quando)}</td>
                    <td>{r.quem ?? '—'}</td>
                    <td>{r.acao.replaceAll('_', ' ')}</td>
                    <td>{r.alvo ?? '—'}</td>
                    <td className="administracao-json">{r.antes || r.depois ? `${JSON.stringify(r.antes ?? '—')} → ${JSON.stringify(r.depois ?? '—')}`.slice(0, 160) : '—'}</td>
                    <td>{r.motivo ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
