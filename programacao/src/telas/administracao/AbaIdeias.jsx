import { useState } from 'react'
import { ErroComTentar } from './AbaPainel.jsx'
import { dataCurta, useAcao, useCarregar } from './ajudantes.js'
import Mensagem from './Mensagem.jsx'
import { deixarRascunho } from './rascunhoDaCriacao.js'
import { basesDoAtelie, estadosDaIdeia, limiteDoArquivo, servicoIdeias, tipoDaCriacao, tiposDeIdeia } from './servicoIdeias.js'

// O Banco de Ideias da equipe (Parte 38): a lista com o filtro e a miniatura, e a ficha de cada ideia (a descrição, os
// ataques, os desenhos do Ateliê, os sons e as imagens de referência, o estado, os comentários e o histórico). Os
// desenhos abrem no Ateliê em página própria (/?atelie=<id>, PaginaDoAtelie). Fala com o banco pelo servicoIdeias.js.
const nomeDoTipo = (id) => tiposDeIdeia.find((t) => t.id === id)?.nome ?? id
const nomeDoEstado = (id) => estadosDaIdeia.find((e) => e.id === id)?.nome ?? id
const vazia = { tipo: 'mob', titulo: '', descricao: '', ataques: [] }

// Parte 43: a ideia aberta vem do endereço (/dev/ideias/<id>; aoAbrirIdeia muda o endereço, com o histórico do
// navegador); o "Abrir no Ateliê" muda a página para /dev/atelie/<id>, na mesma aba (aoAbrirAtelie)
export default function AbaIdeias({ papel, abrirAba, idDaIdeia = null, aoAbrirIdeia = null, aoAbrirAtelie = null }) {
  const [abertaLocal, setAbertaLocal] = useState(null) // o id da ideia aberta, 'nova' ou null (a lista)
  const aberta = aoAbrirIdeia ? idDaIdeia : abertaLocal
  const setAberta = aoAbrirIdeia ?? setAbertaLocal
  if (aberta) return <FichaDaIdeia id={aberta === 'nova' ? null : aberta} papel={papel} aoVoltar={() => setAberta(null)} aoAbrir={setAberta} abrirAba={abrirAba} aoAbrirAtelie={aoAbrirAtelie} />
  return <ListaDeIdeias aoAbrir={setAberta} />
}

function FaixaDeExemplo() {
  if (!servicoIdeias.emExemplo()) return null
  return (
    <p className="painel-exemplo" role="note">
      <strong>EXEMPLO</strong> · só no npm run dev (sem o SQL 010 no banco ou sem uma conta de verdade da equipe): as ideias ficam só neste navegador.
    </p>
  )
}

function ListaDeIdeias({ aoAbrir }) {
  const [filtro, setFiltro] = useState({ tipo: '', autor: '', estado: '' })
  const lista = useCarregar(() => servicoIdeias.listar(filtro), [filtro.tipo, filtro.autor, filtro.estado])
  if (lista.dados?.faltaSql || /SQL 010/.test(lista.erro ?? '')) return <p className="painel-falta-sql"><strong>Falta rodar o SQL 010</strong> (supabase/010_banco_de_ideias.sql) para o Banco de Ideias. Quem roda é o Claude do chat.</p>
  const ideias = lista.dados ?? []
  const autores = [...new Set(ideias.map((i) => i.autor).filter(Boolean))]
  return (
    <div className="ideias">
      <FaixaDeExemplo />
      <div className="ideias-filtro" role="group" aria-label="Filtrar as ideias">
        <label>
          Tipo{' '}
          <select value={filtro.tipo} onChange={(e) => setFiltro({ ...filtro, tipo: e.target.value })}>
            <option value="">Todos</option>
            {tiposDeIdeia.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nome}
              </option>
            ))}
          </select>
        </label>
        <label>
          Autor{' '}
          <select value={filtro.autor} onChange={(e) => setFiltro({ ...filtro, autor: e.target.value })}>
            <option value="">Todos</option>
            {autores.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
        <label>
          Estado{' '}
          <select value={filtro.estado} onChange={(e) => setFiltro({ ...filtro, estado: e.target.value })}>
            <option value="">Todos</option>
            {estadosDaIdeia.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nome}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="botao" onClick={() => aoAbrir('nova')}>
          ＋ Nova ideia
        </button>
      </div>
      {lista.carregando && !lista.dados ? (
        <p className="nota">Carregando as ideias...</p>
      ) : lista.erro ? (
        <ErroComTentar erro={lista.erro} aoTentar={lista.carregar} />
      ) : ideias.length === 0 ? (
        <p className="painel-vazio">Nenhuma ideia com esse filtro. Clique em "＋ Nova ideia" para começar uma.</p>
      ) : (
        <ul className="ideias-lista">
          {ideias.map((i) => (
            <li key={i.id}>
              <button type="button" className="ideia-cartao" onClick={() => aoAbrir(i.id)} data-ideia={i.id}>
                {i.miniatura ? <img className="ideia-miniatura" src={i.miniatura} alt="" /> : <span className="ideia-miniatura ideia-sem-desenho">sem desenho</span>}
                <span className="ideia-texto">
                  <strong>{i.titulo}</strong>
                  <span>
                    {nomeDoTipo(i.tipo)} · <span className={`ideia-estado ideia-estado-${i.estado}`}>{nomeDoEstado(i.estado)}</span>
                  </span>
                  <span className="nota">
                    {i.autor}
                    {i.tituloDoAutor ? ` (ADM · ${i.tituloDoAutor})` : ''} · {i.comentarios} comentário(s) · {dataCurta(i.atualizadaEm)}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function FichaDaIdeia(props) {
  const { id } = props
  const ficha = useCarregar(() => (id ? servicoIdeias.abrir(id) : Promise.resolve({ ok: true, dados: { ideia: vazia, desenhos: [], arquivos: [], comentarios: [], historico: [] } })), [id])
  if (ficha.carregando && !ficha.dados) return <p className="nota">Abrindo a ideia...</p>
  if (ficha.erro) return <ErroComTentar erro={ficha.erro} aoTentar={ficha.carregar} />
  // (a ficha nasce de novo a cada carga, com o formulário preenchido pelo que veio do banco)
  return <FichaCarregada key={`${id}-${ficha.dados?.ideia?.atualizada_em ?? ''}-${ficha.dados?.historico?.length ?? 0}`} {...props} dadosDaFicha={ficha.dados} recarregar={ficha.carregar} />
}

function FichaCarregada({ id, papel, aoVoltar, aoAbrir, abrirAba, aoAbrirAtelie, dadosDaFicha, recarregar }) {
  const { ideia, desenhos = [], arquivos = [], comentarios = [], historico = [] } = dadosDaFicha ?? {}
  const [dados, setDados] = useState(() => ({ tipo: ideia?.tipo ?? 'mob', titulo: ideia?.titulo ?? '', descricao: ideia?.descricao ?? '', ataques: ideia?.ataques ?? [] }))
  const [comentario, setComentario] = useState('')
  const acao = useAcao()
  const ficha = { carregar: recarregar }
  const mudarAtaque = (i, campo, valor) => setDados({ ...dados, ataques: dados.ataques.map((a, k) => (k === i ? { ...a, [campo]: valor } : a)) })

  async function salvar() {
    const r = await acao.fazer(() => servicoIdeias.salvar(id, dados), id ? 'Ideia salva.' : 'Ideia criada.')
    if (r.ok && !id) aoAbrir(r.dados.id)
    else if (r.ok) ficha.carregar()
  }
  const depois = (r) => r.ok && ficha.carregar()
  const abrirNoAtelie = () => (aoAbrirAtelie ? aoAbrirAtelie(id) : window.location.assign(`/dev/atelie/${id}`))
  const podeMandar = ideia?.estado === 'aprovada' && tipoDaCriacao[ideia?.tipo]
  function mandarParaCriacoes() {
    deixarRascunho({ ideia: id, tipo: tipoDaCriacao[ideia.tipo], nome: ideia.titulo.slice(0, 40), descricao: (ideia.descricao || ideia.titulo).slice(0, 600), png: desenhos[0]?.png ?? null })
    abrirAba?.('criacao')
  }

  return (
    <div className="ideia-ficha" data-ideia-aberta={id ?? 'nova'}>
      <FaixaDeExemplo />
      <button type="button" className="botao" onClick={aoVoltar}>
        ← Voltar à lista
      </button>
      <section className="painel-grafico">
        <h3>{id ? ideia?.titulo : 'Nova ideia'}</h3>
        {id && (
          <p className="nota">
            {nomeDoTipo(ideia.tipo)} · de {ideia.autor_apelido}
            {ideia.tituloDoAutor ? ` (ADM · ${ideia.tituloDoAutor})` : ''} · <span className={`ideia-estado ideia-estado-${ideia.estado}`}>{nomeDoEstado(ideia.estado)}</span>
          </p>
        )}
        <div className="ideia-campos">
          <label>
            Tipo{' '}
            <select value={dados.tipo} onChange={(e) => setDados({ ...dados, tipo: e.target.value })}>
              {tiposDeIdeia.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nome}
                </option>
              ))}
            </select>
          </label>
          <label>
            Título <input type="text" value={dados.titulo} maxLength={80} onChange={(e) => setDados({ ...dados, titulo: e.target.value })} placeholder="Ex.: A Árvore Raivosa" />
          </label>
          <label className="ideia-descricao">
            O que é e como funciona
            <textarea value={dados.descricao} maxLength={4000} rows={4} onChange={(e) => setDados({ ...dados, descricao: e.target.value })} placeholder="Ex.: uma grande árvore que vira monstro; ataca com raízes que saem do chão em linha e solta folhas cortantes em leque." />
          </label>
        </div>
        <h4>Ataques e comportamento</h4>
        {dados.ataques.length === 0 && <p className="painel-vazio">Nenhum ataque ainda.</p>}
        <ul className="ideia-ataques">
          {dados.ataques.map((a, i) => (
            <li key={i}>
              <input type="text" aria-label="Nome do ataque" placeholder="Nome" value={a.nome ?? ''} onChange={(e) => mudarAtaque(i, 'nome', e.target.value)} />
              <input type="text" aria-label="O que o ataque faz" placeholder="O que faz" value={a.descricao ?? ''} onChange={(e) => mudarAtaque(i, 'descricao', e.target.value)} />
              <input type="text" aria-label="Dano sugerido" placeholder="Dano" value={a.dano ?? ''} onChange={(e) => mudarAtaque(i, 'dano', e.target.value)} />
              <input type="text" aria-label="Recarga sugerida" placeholder="Recarga" value={a.recarga ?? ''} onChange={(e) => mudarAtaque(i, 'recarga', e.target.value)} />
              <button type="button" className="botao" onClick={() => setDados({ ...dados, ataques: dados.ataques.filter((_, k) => k !== i) })} aria-label="Tirar este ataque">
                ✖
              </button>
            </li>
          ))}
        </ul>
        <span className="administracao-linha">
          <button type="button" className="botao" onClick={() => setDados({ ...dados, ataques: [...dados.ataques, { nome: '', descricao: '', dano: '', recarga: '' }] })}>
            ＋ Ataque
          </button>
          <button type="button" className="botao botao-principal" disabled={acao.ocupado || dados.titulo.trim().length < 3} onClick={salvar}>
            {dados.titulo.trim().length < 3 ? 'Escreva o título (3 letras ou mais)' : id ? 'Salvar a ideia' : 'Criar a ideia'}
          </button>
        </span>
        <Mensagem mensagem={acao.mensagem} />
      </section>

      {id && (
        <>
          <section className="painel-grafico">
            <h3>Estado</h3>
            <p className="painel-explicacao">Ideia → Esboço → Em produção → Pronto para aprovar → Aprovada (ou Arquivada). Aprovar e arquivar: só o dono.</p>
            <div className="administracao-linha ideia-estados">
              {estadosDaIdeia.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  className={`botao${ideia.estado === e.id ? ' selecionado' : ''}`}
                  aria-pressed={ideia.estado === e.id}
                  disabled={acao.ocupado || ideia.estado === e.id || (['aprovada', 'arquivada'].includes(e.id) && papel !== 'dono')}
                  title={['aprovada', 'arquivada'].includes(e.id) && papel !== 'dono' ? 'Só o dono aprova e arquiva' : undefined}
                  onClick={async () => depois(await acao.fazer(() => servicoIdeias.mudarEstado(id, e.id), `Agora: ${e.nome}.`))}
                >
                  {e.nome}
                </button>
              ))}
            </div>
            {podeMandar && (
              <button type="button" className="botao" onClick={mandarParaCriacoes}>
                Mandar para criações (preenche o tipo, o nome, a descrição e o desenho)
              </button>
            )}
          </section>

          <section className="painel-grafico">
            <h3>Esboços (desenhos do Ateliê)</h3>
            <p className="painel-explicacao">
              Abra o Ateliê numa página própria, escolha uma base ({basesDoAtelie.map((b) => b.id).join(', ')}), desenhe e salve o desenho nesta ideia.
            </p>
            <button type="button" className="botao botao-principal" onClick={abrirNoAtelie}>
              Abrir no Ateliê
            </button>
            {desenhos.length === 0 ? (
              <p className="painel-vazio">Nenhum desenho ainda.</p>
            ) : (
              <ul className="ideia-desenhos">
                {desenhos.map((d) => (
                  <li key={d.id}>
                    {d.png ? <img src={d.png} alt={d.nome} className="ideia-desenho" /> : <span className="ideia-sem-desenho">sem imagem</span>}
                    <span>
                      <strong>{d.nome}</strong>
                      <span className="nota">
                        {d.base ? `base ${d.base} · ` : ''}
                        {d.por} · {dataCurta(d.em)}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="painel-grafico">
            <h3>Sons e imagens de referência</h3>
            <p className="painel-explicacao">Até 2 MB cada: um som curto (WAV, MP3 ou OGG) ou uma imagem (PNG, JPG ou WEBP), como um print ou um desenho do ChatGPT.</p>
            <span className="administracao-linha">
              <label className="botao">
                ＋ Som
                <input
                  type="file"
                  accept="audio/wav,audio/mpeg,audio/ogg"
                  hidden
                  data-campo="som-da-ideia"
                  onChange={async (e) => {
                    const arquivo = e.target.files?.[0]
                    if (arquivo) depois(await acao.fazer(() => servicoIdeias.mandarArquivo(id, arquivo, 'som'), 'Som guardado.'))
                    e.target.value = ''
                  }}
                />
              </label>
              <label className="botao">
                ＋ Imagem
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  hidden
                  data-campo="imagem-da-ideia"
                  onChange={async (e) => {
                    const arquivo = e.target.files?.[0]
                    if (arquivo) depois(await acao.fazer(() => servicoIdeias.mandarArquivo(id, arquivo, 'imagem'), 'Imagem guardada.'))
                    e.target.value = ''
                  }}
                />
              </label>
              <span className="nota">(no máximo {limiteDoArquivo / 1024 / 1024} MB)</span>
            </span>
            {arquivos.length === 0 ? (
              <p className="painel-vazio">Nenhum arquivo ainda.</p>
            ) : (
              <ul className="ideia-arquivos">
                {arquivos.map((a) => (
                  <li key={a.id}>
                    {a.tipo === 'som' ? <audio controls src={servicoIdeias.urlDoArquivo(a)} preload="none" /> : <img src={servicoIdeias.urlDoArquivo(a)} alt={a.nome} />}
                    <span className="nota">
                      {a.nome} · {Math.round(a.tamanho / 1024)} KB · {a.por}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="painel-duas-colunas">
            <section className="painel-grafico">
              <h3>Comentários</h3>
              {comentarios.length === 0 && <p className="painel-vazio">Nenhum comentário ainda.</p>}
              <ul className="ideia-comentarios">
                {comentarios.map((c) => (
                  <li key={c.id}>
                    <strong>{c.autor}</strong>
                    {c.titulo ? <span className="painel-titulo"> ADM · {c.titulo}</span> : null} <span className="nota">{dataCurta(c.em)}</span>
                    <p>{c.texto}</p>
                  </li>
                ))}
              </ul>
              <textarea value={comentario} rows={2} maxLength={2000} placeholder="Escreva um comentário" aria-label="Comentário" onChange={(e) => setComentario(e.target.value)} />
              <button
                type="button"
                className="botao"
                disabled={!comentario.trim() || acao.ocupado}
                onClick={async () => {
                  const r = await acao.fazer(() => servicoIdeias.comentar(id, comentario), 'Comentário enviado.')
                  if (r.ok) setComentario('')
                  depois(r)
                }}
              >
                {comentario.trim() ? 'Comentar' : 'Escreva para comentar'}
              </button>
            </section>
            <section className="painel-grafico">
              <h3>Histórico</h3>
              <ol className="painel-linha-do-tempo">
                {historico.map((h, i) => (
                  <li key={i}>
                    <span className="painel-icone" aria-hidden="true">
                      •
                    </span>
                    <span>
                      <strong>{h.quem}</strong> {h.oQue}
                    </span>
                    <time className="nota">{dataCurta(h.quando)}</time>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </>
      )}
    </div>
  )
}
