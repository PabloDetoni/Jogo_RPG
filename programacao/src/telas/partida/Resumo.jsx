import { Fragment } from 'react'
import Area from '../../componentes/Area.jsx'
import Botao from '../../componentes/Botao.jsx'
import Tela from '../../componentes/Tela.jsx'
import { biomas } from '../../dados/biomas.js'
import { itemDoCatalogo } from '../../dados/itens.js'
import { nomeDaClasse } from '../../dados/classes.js'
import { posicoes } from '../../dados/posicoes.js'
import { resultados } from '../../dados/resultados.js'
import { useJogo } from '../../estado/contexto.js'
import { relogio } from './formato.js'
import { useAutenticacao } from '../../conta/autenticacao.js'
import { useToque } from '../../componentes/useToque.js'
import { mensagemDoRecorde, partidaPendente } from '../../regras/recorde.js'

const pos = posicoes.resumo

// Resumo da partida (RF51): resultado, motivo, ouro (ganho, taxa e recebido), XP de cada personagem e quem subiu de
// nível, pontuação, monstros, itens e os tempos. As contas vêm do fim da partida (estado/estadoDoJogo.js).
// "Jogar novamente" volta ao Mapa sem recarregar a página.
export default function Resumo() {
  const { estado, acoes } = useJogo()
  const autenticacao = useAutenticacao()
  const { toque } = useToque()
  const fim = estado.ultimoResultado
  // Parte 70 (DW2): com conta, o recorde que o banco respondeu; sem conta, a pontuação pode ficar pendente (na memória,
  // no AuthContext) enquanto a pessoa entra ou cria a conta
  const comConta = autenticacao.logado && !autenticacao.modoDev
  const semConta = estado.perfilLocal === 'convidado' && fim && fim.bioma !== 'arena'
  const pendente = partidaPendente(fim)
  const jaEsperando = autenticacao.pontuacaoPendente && pendente && autenticacao.pontuacaoPendente.pontuacao === pendente.pontuacao
  const irRegistrar = (tela) => {
    autenticacao.guardarPontuacaoPendente(pendente)
    acoes.irPara(tela)
  }
  const resultado = fim ? resultados[fim.resultado] : undefined
  const bioma = biomas.find((b) => b.id === fim?.bioma)
  const grandeVitoria = fim?.resultado === 'grandeVitoria'

  const linhas = [
    ['Motivo', fim?.motivo ?? resultado?.motivo ?? '—'],
    ['Bioma', bioma?.nome ?? (fim?.bioma === 'arena' ? 'Arena de teste' : '—')],
    ['Ouro ganho', fim?.ouroGanho ?? 0],
    ['Taxa', `${fim?.taxa ?? 0}% (−${fim?.taxaEmOuro ?? 0} de ouro)`],
    ['Ouro recebido', `${fim?.ouroRecebido ?? 0}${grandeVitoria ? ' (com +10%)' : ''}`],
    ...(fim?.custoDaCaravana ? [['Caravana', `−${fim.custoDaCaravana} de ouro`]] : []),
    ['Pontuação', `${fim?.pontuacaoFinal ?? 0} (base ${fim?.pontuacaoBase ?? 0})`],
    // (sem resposta do recorde e sem partida na fila, o banco ainda não tem o SQL 012: a linha não aparece)
    ...(comConta && fim && !fim.online && (estado.ultimoRecorde || estado.partidasParaRegistrar.length > 0)
      ? [['Recorde', estado.ultimoRecorde ? mensagemDoRecorde(estado.ultimoRecorde) : 'registrando no ranking...']]
      : []),
    ['Monstros derrotados', fim?.monstros ?? 0],
    ...(fim?.bonusDeBoss ? [['Boss', `derrotado (+${fim.bonusDeBoss} pontos)`]] : []),
    ['Itens coletados', fim?.itens?.length ? fim.itens.map((item) => `${itemDoCatalogo(item.id)?.nome ?? item.id} ×${item.quantidade}`).join(', ') : 'nenhum'],
    ['Exploração', fim?.areasNovas?.length ? `${fim.areasNovas.length} área${fim.areasNovas.length === 1 ? '' : 's'} nova${fim.areasNovas.length === 1 ? '' : 's'} (+${fim.xpDeExploracao} XP)` : 'nenhuma área nova'],
    ['Tempo total', relogio(fim?.segundosTotais ?? 0)],
    ['Tempo ativo', relogio(fim?.segundosAtivos ?? 0)],
    ['Perdidos', fim?.perdidos?.length ? fim.perdidos.map(nomeDaClasse).join(', ') : 'nenhum'],
  ]
  const personagens = fim?.personagens ?? []

  return (
    <Tela>
      <Area em={pos.resultado} className={resultado?.amarelo ? 'resultado resultado-amarelo' : 'resultado'}>
        {resultado?.nome ?? 'Sem resultado'}
      </Area>
      <Area em={pos.detalhes}>
        <dl className="detalhes">
          {linhas.map(([rotulo, valor]) => (
            <Fragment key={rotulo}>
              <dt>{rotulo}</dt>
              <dd>{valor}</dd>
            </Fragment>
          ))}
        </dl>
        {personagens.length > 0 && (
          <div className="xp-do-resumo">
            <strong>XP</strong>
            {personagens.map((personagem) => (
              <span key={personagem.classe} className={personagem.niveisGanhos > 0 ? 'xp-subiu' : undefined}>
                {nomeDaClasse(personagem.classe)}: +{personagem.xp}
                {personagem.niveisGanhos > 0 ? ` · subiu para o nível ${personagem.nivel}!` : ` · nível ${personagem.nivel}`}
              </span>
            ))}
          </div>
        )}
      </Area>
      {/* Parte 70: a pontuação de quem jogou sem conta, num lugar próprio (ao lado do resultado) */}
      {/* no toque (a tela é baixa), só um botão entre os dois de baixo; o cadastro fica a um clique, no Login */}
      {semConta && pendente && toque && (
        <Botao em={pos.registrar} onClick={() => irRegistrar('login')}>
          Entrar para o ranking
        </Botao>
      )}
      {semConta && pendente && !toque && (
        <Area em={pos.pendente} className="pontuacao-pendente">
          <p role="status">
            {jaEsperando
              ? `Seus ${pendente.pontuacao} pontos estão esperando: entre ou crie a conta para registrá-los.`
              : 'Entre ou crie uma conta para colocar esta pontuação no ranking.'}
          </p>
          <div className="botoes-em-linha">
            <Botao onClick={() => irRegistrar('login')}>Entrar</Botao>
            <Botao onClick={() => irRegistrar('criarConta')}>Criar conta</Botao>
          </div>
        </Area>
      )}
      <Botao em={pos.jogarNovamente} onClick={() => acoes.irPara('mapa')}>
        Jogar novamente
      </Botao>
      <Botao em={pos.voltarAoReino} onClick={() => acoes.irPara('reino')}>
        Voltar ao Reino
      </Botao>
    </Tela>
  )
}
