import { useState } from 'react'
import { atributos } from '../../dados/classes.js'
import { comportamentosDeMob, comportamentosDeNpc, corposDaCriacao, efeitosDaLista, raridadesDaCriacao, tiposDeCriacao, validarCriacao } from '../../regras/criacoes.js'
import { ErroComTentar } from './AbaPainel.jsx'
import { dataCurta, useAcao, useCarregar } from './ajudantes.js'
import Mensagem from './Mensagem.jsx'
import { arquivoDoPng, tomarRascunho } from './rascunhoDaCriacao.js'
import { servicoAdm } from './servicoAdm.js'
import { servicoIdeias } from './servicoIdeias.js'

const vazia = { tipo: 'item', nome: '', descricao: '', campos: { peso: '1', preco: '10', raridade: 'comum' }, efeito: { id: 'nenhum' } }

// Criação (Parte 15): item, equipamento, mob, personagem/NPC e som. O desenho é feito no Ateliê Pixel RPG (embutido
// aqui) e exportado em PNG, que se envia no campo da imagem. Vai para Pendências.
export function AbaCriacao() {
  // Parte 38: a ideia aprovada no Banco de Ideias ("Mandar para criações") chega preenchida (uma vez, ao abrir)
  const [rascunho] = useState(tomarRascunho)
  const [c, setC] = useState(() => (rascunho ? { ...vazia, tipo: rascunho.tipo, nome: rascunho.nome, descricao: rascunho.descricao } : vazia))
  const [imagem, setImagem] = useState(() => (rascunho?.png ? arquivoDoPng(rascunho.png, rascunho.nome) : null)) // File
  const [som, setSom] = useState(null)
  const [mostrarAtelie, setMostrarAtelie] = useState(true)
  const acao = useAcao()
  const validacao = validarCriacao({ ...c, temImagem: Boolean(imagem), temSom: Boolean(som) })
  const efeito = efeitosDaLista.find((e) => e.id === c.efeito.id)
  const mudarCampo = (id, valor) => setC({ ...c, campos: { ...c.campos, [id]: valor } })

  async function enviar() {
    const resposta = await acao.fazer(async () => {
      let caminhoDaImagem = null
      let caminhoDoSom = null
      if (imagem) {
        const r = await servicoAdm.enviarArquivo(imagem, 'imagens')
        if (!r.ok) return r
        caminhoDaImagem = r.caminho
      }
      if (som) {
        const r = await servicoAdm.enviarArquivo(som, 'sons')
        if (!r.ok) return r
        caminhoDoSom = r.caminho
      }
      return servicoAdm.criar({ ...c, nome: c.nome.trim(), descricao: c.descricao.trim(), precisaProgramacao: validacao.precisaProgramacao, imagem: caminhoDaImagem, som: caminhoDoSom })
    }, 'Enviado para Pendências.')
    if (resposta.ok && rascunho?.ideia) servicoIdeias.ligarCriacao(rascunho.ideia, Number(resposta.dados?.id ?? 0) || 0)
    if (resposta.ok) {
      setC(vazia)
      setImagem(null)
      setSom(null)
    }
  }

  return (
    <div className="administracao-criacao">
      <div className="administracao-criacao-formulario">
        <label>
          Tipo{' '}
          <select value={c.tipo} onChange={(e) => setC({ ...c, tipo: e.target.value })}>
            {tiposDeCriacao.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nome}
              </option>
            ))}
          </select>
        </label>
        <label>
          Nome <input type="text" value={c.nome} maxLength={40} onChange={(e) => setC({ ...c, nome: e.target.value })} />
        </label>
        <label className="administracao-motivo">
          O que faz (descrição livre) <textarea rows={3} maxLength={600} value={c.descricao} onChange={(e) => setC({ ...c, descricao: e.target.value })} placeholder="ex.: poção que recupera mana e dá 10 s de imunidade" />
        </label>
        {(c.tipo === 'item' || c.tipo === 'equipamento') && (
          <span className="administracao-linha">
            <label>
              Peso <input type="number" min="0" value={c.campos.peso ?? ''} onChange={(e) => mudarCampo('peso', e.target.value)} />
            </label>
            <label>
              Preço <input type="number" min="0" value={c.campos.preco ?? ''} onChange={(e) => mudarCampo('preco', e.target.value)} />
            </label>
            <label>
              Raridade{' '}
              <select value={c.campos.raridade ?? 'comum'} onChange={(e) => mudarCampo('raridade', e.target.value)}>
                {raridadesDaCriacao.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
          </span>
        )}
        {/* Parte 21: o corpo (a animação padrão) e o comportamento (da lista pronta): assim o mob e o NPC entram sozinhos */}
        {(c.tipo === 'mob' || c.tipo === 'personagem') && (
          <span className="administracao-linha">
            <label>
              Corpo{' '}
              <select value={c.campos.corpo ?? ''} onChange={(e) => mudarCampo('corpo', e.target.value)}>
                <option value="">escolha</option>
                {corposDaCriacao.map((corpo) => (
                  <option key={corpo.id} value={corpo.id}>
                    {corpo.nome}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Comportamento{' '}
              <select value={c.campos.comportamento ?? ''} onChange={(e) => mudarCampo('comportamento', e.target.value)}>
                <option value="">escolha (ou precisa de programação)</option>
                {(c.tipo === 'mob' ? comportamentosDeMob : comportamentosDeNpc).map((comportamento) => (
                  <option key={comportamento.id} value={comportamento.id}>
                    {comportamento.nome}
                  </option>
                ))}
              </select>
            </label>
            {c.tipo === 'mob' && (
              <label>
                Quantos por partida <input type="number" min="1" max="12" value={c.campos.quantidade ?? '3'} onChange={(e) => mudarCampo('quantidade', e.target.value)} />
              </label>
            )}
          </span>
        )}
        {c.tipo === 'mob' && (
          <span className="administracao-linha">
            {['vida', 'dano', 'velocidade', 'xp', 'ouro'].map((id) => (
              <label key={id}>
                {id === 'xp' ? 'XP' : id[0].toUpperCase() + id.slice(1)} <input type="number" min="0" value={c.campos[id] ?? ''} onChange={(e) => mudarCampo(id, e.target.value)} />
              </label>
            ))}
            <label>
              Região{' '}
              <select value={c.campos.regiao ?? 'facil'} onChange={(e) => mudarCampo('regiao', e.target.value)}>
                <option value="facil">Fácil</option>
                <option value="media">Média</option>
                <option value="dificil">Difícil</option>
              </select>
            </label>
          </span>
        )}
        {c.tipo !== 'som' && (
          <>
            <label>
              Efeito{' '}
              <select value={c.efeito.id} onChange={(e) => setC({ ...c, efeito: { id: e.target.value } })}>
                {efeitosDaLista.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nome}
                    {e.existe ? '' : ' (precisa de programação)'}
                  </option>
                ))}
              </select>
            </label>
            {efeito?.parametros.length > 0 && (
              <span className="administracao-linha">
                {efeito.parametros.map((p) => (
                  <label key={p.id}>
                    {p.nome} <input type="number" min={p.min} max={p.max} value={c.efeito[p.id] ?? ''} onChange={(e) => setC({ ...c, efeito: { ...c.efeito, [p.id]: e.target.value } })} />
                  </label>
                ))}
                {c.efeito.id === 'atributo' && (
                  <label>
                    Atributo{' '}
                    <select value={c.efeito.atributo ?? atributos[0].id} onChange={(e) => setC({ ...c, efeito: { ...c.efeito, atributo: e.target.value } })}>
                      {atributos.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.nome}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </span>
            )}
            <label>
              Imagem (o PNG baixado do Ateliê) <input type="file" accept="image/png,image/webp" onChange={(e) => setImagem(e.target.files?.[0] ?? null)} />
            </label>
            {imagem && <img className="administracao-previa" src={URL.createObjectURL(imagem)} alt={`Prévia de ${c.nome || 'a criação'}`} />}
          </>
        )}
        {c.tipo === 'som' && (
          <label>
            Arquivo do som (WAV, MP3 ou OGG) <input type="file" accept="audio/wav,audio/mpeg,audio/ogg" onChange={(e) => setSom(e.target.files?.[0] ?? null)} />
          </label>
        )}
        {validacao.precisaProgramacao && <p className="nota">Esta criação precisa de programação: na Pendência, ela vai para o Claude em vez de entrar direto no jogo.</p>}
        {!validacao.ok && (
          <ul className="administracao-faltando">
            {validacao.erros.map((erro) => (
              <li key={erro}>{erro}</li>
            ))}
          </ul>
        )}
        <button type="button" className="botao" disabled={!validacao.ok || acao.ocupado} onClick={enviar}>
          {acao.ocupado ? 'Enviando...' : validacao.ok ? 'Enviar para Pendências' : 'Complete os campos acima'}
        </button>
        <Mensagem mensagem={acao.mensagem} />
      </div>
      <div className="administracao-atelie">
        <span className="administracao-linha">
          <strong>Ateliê Pixel RPG</strong>
          <button type="button" className="botao" onClick={() => setMostrarAtelie(!mostrarAtelie)}>
            {mostrarAtelie ? 'Esconder o Ateliê' : 'Mostrar o Ateliê'}
          </button>
          <a className="botao" href="/atelie/index.html" target="_blank" rel="noreferrer">
            Abrir em outra aba
          </a>
        </span>
        <p className="nota">Desenhe, use "Baixar imagem (PNG)" do Ateliê e envie o arquivo no campo Imagem.</p>
        {mostrarAtelie && <iframe className="administracao-atelie-moldura" src="/atelie/index.html" title="Ateliê Pixel RPG" />}
      </div>
    </div>
  )
}

const nomesDasSituacoes = { pendente: 'pendente', mudanca: 'mudança pedida', aprovada: 'aprovada', recusada: 'recusada', paraOClaude: 'com o Claude' }

// Pendências: a fila das criações, com o desenho, a descrição, quem fez e quando
export function AbaPendencias() {
  const [filtro, setFiltro] = useState('pendente')
  const lista = useCarregar(() => servicoAdm.criacoes(filtro === 'todas' ? null : filtro), [filtro])
  return (
    <div className="administracao-pendencias">
      <span className="administracao-linha">
        {['pendente', 'mudanca', 'paraOClaude', 'aprovada', 'recusada', 'todas'].map((s) => (
          <button key={s} type="button" className="botao" aria-pressed={filtro === s} onClick={() => setFiltro(s)}>
            {nomesDasSituacoes[s] ?? 'todas'}
          </button>
        ))}
      </span>
      {lista.erro && <ErroComTentar erro={lista.erro} aoTentar={lista.carregar} />}
      {!lista.erro && (lista.dados ?? []).length === 0 && <p className="nota">Nada aqui. As criações novas chegam pela aba Criação.</p>}
      <div className="administracao-cartas">
        {(lista.dados ?? []).map((c) => (
          <Pendencia key={c.id} criacao={c} aoMudar={lista.carregar} />
        ))}
      </div>
    </div>
  )
}

function Pendencia({ criacao: c, aoMudar }) {
  const [comentario, setComentario] = useState('')
  const acao = useAcao()
  const decidir = (situacao, texto) => acao.fazer(() => servicoAdm.decidir(c.id, situacao, comentario.trim()), texto).then((r) => r.ok && aoMudar())
  const urlDaImagem = servicoAdm.urlDoArquivo(c.imagem)
  const urlDoSom = servicoAdm.urlDoArquivo(c.som)
  return (
    <article className="administracao-carta">
      {urlDaImagem && <img className="administracao-previa" src={urlDaImagem} alt={c.nome} />}
      <h4>
        {c.nome} <span className="administracao-selo">{tiposDeCriacao.find((t) => t.id === c.tipo)?.nome ?? c.tipo}</span> <span className="administracao-selo">{nomesDasSituacoes[c.situacao]}</span>
      </h4>
      <p>{c.descricao}</p>
      <p className="nota">
        {c.quem ?? '—'} · {dataCurta(c.criada_em)} {c.precisa_programacao && '· precisa de programação'}
      </p>
      {Object.keys(c.campos ?? {}).length > 0 && <p className="nota">{Object.entries(c.campos).map(([k, v]) => `${k}: ${v}`).join(' · ')}</p>}
      {c.efeito && <p className="nota">Efeito: {efeitosDaLista.find((e) => e.id === c.efeito.id)?.nome ?? c.efeito.id} {JSON.stringify({ ...c.efeito, id: undefined })}</p>}
      {urlDoSom && <audio controls src={urlDoSom} />}
      {c.comentario && <p className="administracao-comentario">Comentário: {c.comentario}</p>}
      {['pendente', 'mudanca'].includes(c.situacao) && (
        <>
          <label className="administracao-motivo">
            Comentário <input type="text" value={comentario} maxLength={300} onChange={(e) => setComentario(e.target.value)} />
          </label>
          <span className="administracao-linha">
            <button type="button" className="botao" disabled={c.precisa_programacao || acao.ocupado} title={c.precisa_programacao ? 'Precisa de programação: mande para o Claude' : undefined} onClick={() => decidir('aprovada', 'Aprovada: entra no jogo de quem abrir agora.')}>
              Aprovar e publicar
            </button>
            <button type="button" className="botao" disabled={!comentario.trim() || acao.ocupado} onClick={() => decidir('mudanca', 'Pedido de mudança registrado.')}>
              {comentario.trim() ? 'Pedir mudança' : 'Pedir mudança (escreva o comentário)'}
            </button>
            <button type="button" className="botao administracao-perigo" disabled={acao.ocupado} onClick={() => decidir('recusada', 'Recusada.')}>
              Recusar
            </button>
            <button type="button" className="botao" disabled={acao.ocupado} onClick={() => decidir('paraOClaude', 'Marcada para o Claude: rode npm run pendencias para gerar o arquivo.')}>
              Mandar para o Claude
            </button>
          </span>
        </>
      )}
      <Mensagem mensagem={acao.mensagem} />
    </article>
  )
}

// Imagens e sons: a biblioteca do que foi enviado (o armazenamento do Supabase; só ADM envia)
export function AbaImagensESons() {
  const [pasta, setPasta] = useState('imagens')
  const lista = useCarregar(() => servicoAdm.listarArquivos(pasta).then((r) => (r.ok ? { ok: true, dados: r.arquivos } : r)), [pasta])
  const acao = useAcao()
  return (
    <div className="administracao-biblioteca">
      <span className="administracao-linha">
        <button type="button" className="botao" aria-pressed={pasta === 'imagens'} onClick={() => setPasta('imagens')}>
          Imagens
        </button>
        <button type="button" className="botao" aria-pressed={pasta === 'sons'} onClick={() => setPasta('sons')}>
          Sons
        </button>
        <label>
          Enviar {pasta === 'imagens' ? 'imagem' : 'som'}{' '}
          <input
            type="file"
            accept={pasta === 'imagens' ? 'image/png,image/webp' : 'audio/wav,audio/mpeg,audio/ogg'}
            onChange={(e) => {
              const arquivo = e.target.files?.[0]
              if (arquivo) acao.fazer(() => servicoAdm.enviarArquivo(arquivo, pasta), `${arquivo.name} enviado.`).then((r) => r.ok && lista.carregar())
            }}
          />
        </label>
      </span>
      <Mensagem mensagem={acao.mensagem} />
      {lista.erro && <ErroComTentar erro={lista.erro} aoTentar={lista.carregar} />}
      {!lista.erro && (lista.dados ?? []).length === 0 && <p className="nota">Nada enviado ainda.</p>}
      <div className="administracao-cartas">
        {(lista.dados ?? []).map((a) => (
          <figure key={a.caminho} className="administracao-carta">
            {pasta === 'imagens' ? <img className="administracao-previa" src={a.url} alt={a.nome} /> : <audio controls src={a.url} />}
            <figcaption>
              {a.nome} · {Math.round(a.tamanho / 1024)} KB
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}
