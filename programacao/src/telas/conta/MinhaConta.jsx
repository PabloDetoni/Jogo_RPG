import { useEffect, useState } from 'react'
import Area from '../../componentes/Area.jsx'
import Botao from '../../componentes/Botao.jsx'
import LinkDoJogo from '../../componentes/LinkDoJogo.jsx'
import Tela from '../../componentes/Tela.jsx'
import { useAutenticacao } from '../../conta/autenticacao.js'
import { posicoes } from '../../dados/posicoes.js'
import { useJogo } from '../../estado/contexto.js'

const pos = posicoes.minhaConta

// Parte 70 (DW2): a área protegida simples (/conta). Mostra o que vem do AuthContext (o apelido do ranking e a sessão
// do Supabase Auth) e o recorde (do banco, pelo módulo de serviço), com o Sair (logout). Sem conta logada, a rota manda
// para /entrar (regras/rotasDoJogo.js); aqui, por garantia, um aviso.
export default function MinhaConta() {
  const { acoes, servico } = useJogo()
  const { logado, apelido, sessao, usuario, sair, modoDev } = useAutenticacao()
  const [recorde, setRecorde] = useState({ carregando: true })
  useEffect(() => {
    if (!logado || !servico?.meuRecorde) return undefined
    let ativo = true
    servico.meuRecorde().then((resposta) => {
      if (ativo) setRecorde(resposta.ok ? { valor: resposta.recorde } : { erro: resposta.mensagem })
    })
    return () => {
      ativo = false
    }
  }, [logado, servico])

  if (!logado) {
    return (
      <Tela>
        <Area em={pos.conteudo} className="painel-da-conta">
          <p>Esta área é só para quem entrou numa conta.</p>
          <LinkDoJogo className="botao" para="/entrar">
            Entrar
          </LinkDoJogo>
        </Area>
      </Tela>
    )
  }

  const desde = sessao?.user?.last_sign_in_at ? new Date(sessao.user.last_sign_in_at).toLocaleString('pt-BR') : null
  const expira = sessao?.expires_at ? new Date(sessao.expires_at * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : null
  return (
    <Tela>
      <Area em={pos.conteudo} className="painel-da-conta">
        <dl className="detalhes">
          <dt>Apelido no ranking</dt>
          <dd>{apelido ?? '—'}</dd>
          <dt>Recorde</dt>
          <dd>
            {recorde.carregando
              ? 'carregando...'
              : recorde.erro
                ? recorde.erro
                : recorde.valor === null
                  ? 'ainda nenhum: termine uma partida com a conta'
                  : `${recorde.valor} pontos`}
          </dd>
          <dt>Sessão</dt>
          <dd>{sessao ? `ativa${desde ? ` desde ${desde}` : ''}${expira ? ` (o token renova sozinho; o atual vale até ${expira})` : ''}` : 'sem sessão no Supabase'}</dd>
          <dt>Conta</dt>
          <dd>{usuario?.email_confirmed_at ? 'e-mail confirmado' : 'conta ativa'}{modoDev ? ' · modo dev (nada vai para o ranking)' : ''}</dd>
        </dl>
        <p className="nota">
          O e-mail da conta nunca aparece no ranking: lá vai só o apelido. <LinkDoJogo para="/ranking">Ver o ranking</LinkDoJogo>
        </p>
      </Area>
      <Botao em={pos.sair} onClick={sair}>
        Sair da conta
      </Botao>
      <Botao em={pos.voltar} onClick={() => acoes.irPara('reino')}>
        Voltar ao Reino
      </Botao>
    </Tela>
  )
}
