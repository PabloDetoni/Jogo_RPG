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

// A SALA EM REDE (Parte 40, protótipo; só no npm run dev, pelo botão do Mapa). "Abrir sala": este jogador é o
// anfitrião e o jogo mostra o código. "Entrar na sala": o código de quem abriu. Com todos na lista, o anfitrião começa
// o passeio na Floresta (telas/partida/PasseioEmRede.jsx). A conversa fica em rede/sessao.js; o desenho, em
// documentacao/Multiplayer.md.
const lerSituacao = () => sessaoDeRede.situacao
const nomeDaClasse = (id) => classes.find((c) => c.id === id)?.nome ?? '—'

export default function SalaEmRede() {
  const { estado, acoes } = useJogo()
  const situacao = useSyncExternalStore(sessaoDeRede.ouvir, lerSituacao, lerSituacao)
  const [codigo, setCodigo] = useState('')
  const nome = (estado.conta?.apelido ?? 'Convidado').slice(0, 24)
  // o grupo de quem joga (o do save, com o último Líder escolhido; sem um, o primeiro personagem)
  const lider = estado.partidaAtual?.lider ?? estado.progresso.personagens[0]?.classe ?? null
  const grupo = montarGrupoDaPartida(estado.progresso, lider)

  // começou: todos vão para o passeio
  useEffect(() => {
    if (situacao.fase === 'jogando') acoes.irPara('passeioEmRede')
  }, [situacao.fase, acoes])
  // saiu da tela sem começar (Voltar, Esc): sai da sala. (Um instante depois: no npm run dev, o React desmonta e monta
  // de novo de propósito, e aí a tela continua)
  const montada = useRef(false)
  useEffect(() => {
    montada.current = true
    return () => {
      montada.current = false
      setTimeout(() => {
        if (!montada.current && sessaoDeRede.situacao.fase !== 'jogando' && sessaoDeRede.situacao.fase !== 'fora') sessaoDeRede.sair()
      }, 0)
    }
  }, [])

  const abrir = () => sessaoDeRede.abrirSala({ nome, grupo })
  const entrar = () => sessaoDeRede.entrarNaSala({ codigo: normalizarCodigo(codigo), nome, membro: grupo.find((m) => m.lider) ?? grupo[0] })
  const naSala = ['esperando', 'procurando', 'conectando'].includes(situacao.fase)
  const poucos = situacao.membros.length < 2

  return (
    <Tela className="tela-sala-em-rede">
      <div className="sala-em-rede">
        <p className="sala-explica">
          <b>Protótipo do multiplayer em rede.</b> Um jogador abre a sala e passa o código; os outros, cada um no seu computador (ou numa janela anônima), entram com ele. Neste protótipo, vocês passeiam juntos pela Floresta (ainda sem monstros), cada um com o seu herói. O passeio não muda o save.
        </p>
        {!sessaoDeRede.disponivel && <p className="sala-erro">O multiplayer em rede precisa do Supabase (as variáveis do .env.local).</p>}
        {situacao.erro && (
          <p className="sala-erro" role="alert">
            {situacao.erro}
          </p>
        )}
        {situacao.aviso && situacao.fase === 'fora' && (
          <p className="sala-aviso" role="status">
            {situacao.aviso}
          </p>
        )}

        {!naSala && (
          <div className="sala-escolhas">
            <Painel titulo="Abrir uma sala">
              <p>Você é o anfitrião: o jogo roda no seu computador e os outros entram com o código.</p>
              <button type="button" className="botao botao-principal" onClick={abrir} disabled={!sessaoDeRede.disponivel}>
                Abrir sala
              </button>
            </Painel>
            <Painel titulo="Entrar numa sala">
              <label className="sala-campo">
                Código da sala
                <input type="text" value={codigo} maxLength={8} autoComplete="off" placeholder="ABC23" data-campo="codigo-da-sala" onChange={(e) => setCodigo(e.target.value.toUpperCase())} onKeyDown={(e) => e.key === 'Enter' && entrar()} />
              </label>
              <button type="button" className="botao" onClick={entrar} disabled={!sessaoDeRede.disponivel || normalizarCodigo(codigo).length !== rede.codigo.tamanho}>
                Entrar na sala
              </button>
            </Painel>
          </div>
        )}

        {situacao.fase === 'conectando' && <p className="sala-aviso">Conectando…</p>}
        {situacao.fase === 'procurando' && <p className="sala-aviso">Procurando a sala {situacao.codigo}…</p>}

        {situacao.fase === 'esperando' && (
          <Painel titulo={situacao.papel === 'anfitriao' ? 'A sua sala está aberta' : 'Você está na sala'} className="sala-aberta">
            <p className="sala-codigo">
              Código: <strong data-codigo={situacao.codigo}>{situacao.codigo}</strong>
            </p>
            {situacao.papel === 'anfitriao' && <p>Passe este código para quem vai jogar com você. Até {rede.maximoDeJogadores} jogadores, um herói para cada.</p>}
            <ul className="sala-membros" aria-label="Quem está na sala">
              {situacao.membros.map((m) => (
                <li key={m.id} data-membro={m.id}>
                  <b>{m.nome}</b> · {nomeDaClasse(m.classe)} {m.papel === 'anfitriao' ? '· abriu a sala' : ''} {m.id === situacao.eu?.id ? '(você)' : ''}
                </li>
              ))}
            </ul>
            {situacao.papel === 'anfitriao' ? (
              <button type="button" className="botao botao-principal" onClick={() => sessaoDeRede.comecar()} disabled={poucos} title={poucos ? 'Espere alguém entrar na sala' : undefined}>
                {poucos ? 'Esperando alguém entrar…' : `Começar o passeio na Floresta (${situacao.membros.length} jogadores)`}
              </button>
            ) : (
              <p className="sala-aviso">Esperando quem abriu a sala começar…</p>
            )}
          </Painel>
        )}

        <div className="sala-botoes">
          {naSala && (
            <button type="button" className="botao" onClick={() => sessaoDeRede.sair()}>
              Sair da sala
            </button>
          )}
          <button type="button" className="botao" onClick={() => acoes.irPara('mapa')}>
            Voltar ao Mapa
          </button>
        </div>
      </div>
    </Tela>
  )
}
