import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import Tela from '../../componentes/Tela.jsx'
import Painel from '../../componentes/ui/Painel.jsx'
import { classes } from '../../dados/classes.js'
import { rede } from '../../dados/rede.js'
import { useJogo } from '../../estado/contexto.js'
import { sessaoDeRede } from '../../rede/sessao.js'
import { montarGrupoDaPartida } from '../../regras/grupoDaPartida.js'
import { normalizarCodigo } from '../../regras/rede.js'
import '../../estilo/rede.css'

// A PARTIDA ONLINE (Parte 45): a escolha "Partida online" (só com conta) abre esta tela.
// - "Abrir partida (ser o anfitrião)": escolhe o Líder e abre a sala; os pedidos aparecem para aceitar ou recusar; dá
//   para tirar alguém antes de começar; "Começar" leva todos para a partida juntos.
// - "Procurar partidas": a lista das partidas abertas na mesma rede (a mesma internet de casa), ou pelo código. Escolhe
//   uma classe que ninguém da sala escolheu (as ocupadas ficam bloqueadas) e "Pedir para entrar".
// A conversa fica em rede/sessao.js; a partida em si, na tela de sempre (Partida.jsx, com jogo/redeNaCena.js).
const lerSituacao = () => sessaoDeRede.situacao
const nomeDaClasse = (id) => classes.find((c) => c.id === id)?.nome ?? '—'

export default function PartidaOnline() {
  const { estado, acoes } = useJogo()
  const situacao = useSyncExternalStore(sessaoDeRede.ouvir, lerSituacao, lerSituacao)
  const [modo, setModo] = useState(null) // null (as duas opções), 'abrir' ou 'procurar'
  const [codigo, setCodigo] = useState('')
  const [salaEscolhida, setSalaEscolhida] = useState(null)
  const meus = estado.progresso.personagens.map((p) => p.classe)
  const [lider, setLider] = useState(estado.progresso.lider ?? meus[0] ?? null)
  const [classe, setClasse] = useState(null)
  const nome = (estado.conta?.apelido ?? 'Jogador').slice(0, 24)

  // começou: todos para a partida (o Líder de cada um é o herói dele)
  useEffect(() => {
    if (situacao.fase !== 'jogando') return
    const meu = situacao.grupo?.[situacao.meuIndice]
    if (meu) acoes.comecarPartidaOnline({ lider: meu.classe, bioma: situacao.bioma ?? 'floresta' })
  }, [situacao.fase]) // eslint-disable-line react-hooks/exhaustive-deps
  // saiu da tela sem começar (Voltar, Esc): sai da sala e para de procurar (um instante depois: o React do dev monta duas vezes)
  const montada = useRef(false)
  useEffect(() => {
    montada.current = true
    return () => {
      montada.current = false
      setTimeout(() => {
        if (!montada.current && sessaoDeRede.situacao.fase !== 'jogando') sessaoDeRede.sair()
      }, 0)
    }
  }, [])

  const abrir = () => {
    setModo('abrir')
    sessaoDeRede.abrirPartida({ nome, grupo: montarGrupoDaPartida(estado.progresso, lider, { comContratados: false }), bioma: 'floresta' })
  }
  const procurar = () => {
    setModo('procurar')
    sessaoDeRede.procurar()
  }
  const sala = salaEscolhida ?? (codigo.length === rede.codigo.tamanho ? { codigo: normalizarCodigo(codigo), classes: [], anfitriao: null } : null)
  const ocupadas = new Set(sala?.classes ?? [])
  const pedir = () => {
    const membro = montarGrupoDaPartida(estado.progresso, classe, { comContratados: false }).find((m) => m.classe === classe)
    sessaoDeRede.pedirParaEntrar({ codigo: sala.codigo, nome, classe, membro })
  }
  const naSala = ['esperando', 'pedindo', 'conectando'].includes(situacao.fase)

  return (
    <Tela className="tela-partida-online">
      <div className="sala-em-rede partida-online">
        <p className="sala-ranking" role="note">
          <b>Partida online: não vale para o ranking.</b> Cada um ganha no próprio save o XP do seu herói e a sua parte do ouro.
        </p>
        {situacao.erro && (
          <p className="sala-erro" role="alert">
            {situacao.erro}
          </p>
        )}
        {situacao.aviso && (
          <p className="sala-aviso" role="status">
            {situacao.aviso}
          </p>
        )}

        {!naSala && !modo && (
          <div className="sala-escolhas">
            <Painel titulo="Abrir partida (ser o anfitrião)">
              <p>Você é o Líder do grupo e decide quem entra. A partida roda no seu computador.</p>
              <label className="sala-campo">
                Seu Líder
                <select value={lider ?? ''} onChange={(e) => setLider(e.target.value)} data-campo="lider-online">
                  {meus.map((c) => (
                    <option key={c} value={c}>
                      {nomeDaClasse(c)}
                    </option>
                  ))}
                </select>
              </label>
              <p className="nota">Bioma: Floresta (o único do beta).</p>
              <button type="button" className="botao botao-principal" onClick={abrir} disabled={!sessaoDeRede.disponivel || !lider}>
                Abrir partida
              </button>
            </Painel>
            <Painel titulo="Procurar partidas">
              <p>Veja as partidas abertas na sua rede (a mesma internet de casa) ou entre pelo código de 5 letras.</p>
              <button type="button" className="botao" onClick={procurar} disabled={!sessaoDeRede.disponivel}>
                Procurar partidas
              </button>
            </Painel>
          </div>
        )}

        {!naSala && modo === 'procurar' && (
          <div className="sala-procurar">
            <Painel titulo="Partidas abertas na sua rede">
              {situacao.procurando && situacao.salas.length === 0 && <p className="nota">Nenhuma partida aberta na sua rede agora. Peça para alguém abrir uma, ou use o código.</p>}
              {!situacao.procurando && !situacao.rede && <p className="nota">Procurando...</p>}
              <ul className="sala-lista" aria-label="Partidas abertas na sua rede">
                {situacao.salas.map((s) => (
                  <li key={s.codigo}>
                    <button type="button" className={`botao${salaEscolhida?.codigo === s.codigo ? ' selecionado' : ''}`} aria-pressed={salaEscolhida?.codigo === s.codigo} data-sala={s.codigo} onClick={() => setSalaEscolhida(s)}>
                      <b>{s.anfitriao}</b> · Floresta · {s.jogadores}/{rede.maximoDeJogadores} jogadores · {s.classes.map(nomeDaClasse).join(', ')}
                    </button>
                  </li>
                ))}
              </ul>
              <label className="sala-campo">
                Ou o código da partida
                <input type="text" value={codigo} maxLength={8} autoComplete="off" placeholder="ABC23" data-campo="codigo-da-sala" onChange={(e) => (setCodigo(normalizarCodigo(e.target.value)), setSalaEscolhida(null))} />
              </label>
            </Painel>
            {sala && (
              <Painel titulo={`Entrar na partida ${sala.anfitriao ? `de ${sala.anfitriao}` : sala.codigo}`}>
                <p>Escolha o seu herói (as classes que alguém da sala já escolheu ficam bloqueadas):</p>
                <div className="sala-classes" role="group" aria-label="O seu herói">
                  {meus.map((c) => (
                    <button key={c} type="button" className={`botao${classe === c ? ' selecionado' : ''}`} aria-pressed={classe === c} disabled={ocupadas.has(c)} title={ocupadas.has(c) ? 'Outro jogador já escolheu esta classe' : undefined} data-classe={c} onClick={() => setClasse(c)}>
                      {nomeDaClasse(c)}
                      {ocupadas.has(c) ? ' (ocupada)' : ''}
                    </button>
                  ))}
                </div>
                <button type="button" className="botao botao-principal" disabled={!classe || ocupadas.has(classe)} onClick={pedir}>
                  {classe ? `Pedir para entrar com o ${nomeDaClasse(classe)}` : 'Escolha um herói'}
                </button>
              </Painel>
            )}
          </div>
        )}

        {situacao.fase === 'conectando' && <p className="sala-aviso">Conectando…</p>}
        {situacao.fase === 'pedindo' && <p className="sala-aviso">Pedido enviado. Esperando quem abriu a partida aceitar…</p>}

        {situacao.fase === 'esperando' && (
          <Painel titulo={situacao.papel === 'anfitriao' ? 'A sua partida está aberta' : 'Você está na partida'} className="sala-aberta">
            <p className="sala-codigo">
              Código: <strong data-codigo={situacao.codigo}>{situacao.codigo}</strong>
              {situacao.papel === 'anfitriao' && <span className="nota"> {situacao.rede ? '· aparece para quem procura na sua rede' : '· passe o código (a lista da rede não está disponível agora)'}</span>}
            </p>
            {situacao.papel === 'anfitriao' && situacao.pedidos.length > 0 && (
              <div className="sala-pedidos" role="alert" aria-label="Pedidos para entrar">
                {situacao.pedidos.map((p) => (
                  <div key={p.id} className="sala-pedido" data-pedido={p.id}>
                    <span>
                      <b>{p.nome}</b> quer entrar com o <b>{nomeDaClasse(p.classe)}</b>
                    </span>
                    <button type="button" className="botao botao-principal" onClick={() => sessaoDeRede.aceitar(p.id)}>
                      Aceitar
                    </button>
                    <button type="button" className="botao" onClick={() => sessaoDeRede.recusar(p.id)}>
                      Recusar
                    </button>
                  </div>
                ))}
              </div>
            )}
            <ul className="sala-membros" aria-label="Quem está na partida">
              {situacao.membros.map((m) => (
                <li key={m.id} data-membro={m.id}>
                  <b>{m.nome}</b> · {nomeDaClasse(m.classe)} {m.papel === 'anfitriao' ? '· abriu a partida (Líder)' : ''} {m.id === situacao.eu?.id ? '(você)' : ''}
                  {situacao.papel === 'anfitriao' && m.papel !== 'anfitriao' && (
                    <button type="button" className="botao botao-pequeno" onClick={() => sessaoDeRede.expulsar(m.id)}>
                      Tirar da sala
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {situacao.papel === 'anfitriao' ? (
              <button type="button" className="botao botao-principal" onClick={() => sessaoDeRede.comecar()} disabled={situacao.membros.length < 2} title={situacao.membros.length < 2 ? 'Espere alguém entrar' : undefined}>
                {situacao.membros.length < 2 ? 'Esperando alguém entrar…' : `Começar (${situacao.membros.length} jogadores)`}
              </button>
            ) : (
              <p className="sala-aviso">Esperando quem abriu a partida começar…</p>
            )}
          </Painel>
        )}

        <div className="sala-botoes">
          {(naSala || modo) && (
            <button
              type="button"
              className="botao"
              onClick={() => {
                sessaoDeRede.sair()
                setModo(null)
                setSalaEscolhida(null)
                setClasse(null)
              }}
            >
              {naSala ? 'Sair da partida' : 'Voltar às opções'}
            </button>
          )}
          <button type="button" className="botao" onClick={() => acoes.irPara('tipoDePartida')}>
            Voltar
          </button>
        </div>
      </div>
    </Tela>
  )
}
