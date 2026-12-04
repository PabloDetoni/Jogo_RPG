import { useState } from 'react'
import Area from '../../componentes/Area.jsx'
import Botao from '../../componentes/Botao.jsx'
import Campo from '../../componentes/Campo.jsx'
import MensagemDoAcesso from '../../componentes/MensagemDoAcesso.jsx'
import Tela from '../../componentes/Tela.jsx'
import { comoMensagem, usePedido } from '../../componentes/usePedido.js'
import { posicoes } from '../../dados/posicoes.js'
import { useJogo } from '../../estado/contexto.js'
import { validarFormulario } from '../../conta/validarFormulario.js'

const pos = posicoes.esqueciSenha

// Esqueci minha senha (RF06): o link do e-mail abre a tela da senha nova.
export default function EsqueciSenha() {
  const { acoes } = useJogo()
  const [email, setEmail] = useState('')
  const { ocupado, resposta, pedir } = usePedido()
  const [erro, setErro] = useState(null)
  // Parte 70: valida o e-mail com o Zod antes de enviar
  const enviar = async () => {
    const validacao = await validarFormulario('email', { email })
    setErro(validacao.erros.email ?? null)
    if (!validacao.ok) return
    return pedir(() => acoes.pedirNovaSenha(validacao.dados.email))
  }

  return (
    <Tela>
      {/* Parte 53: no tom do jogo */}
      <Area em={pos.boasVindas} className="boas-vindas-do-reino">
        Perdeu o caminho de volta? Recupere a sua conta e prove as suas conquistas. Mandamos um link para o seu e-mail.
      </Area>
      <Campo em={pos.email} rotulo="E-mail da conta" tipo="email" valor={email} aoMudar={(valor) => (setEmail(valor), setErro(null))} aoConfirmar={enviar} autoComplete="email" mensagem={erro} />
      <Botao em={pos.enviar} onClick={enviar} desativado={ocupado}>
        {ocupado ? 'Aguarde...' : 'Enviar link'}
      </Botao>
      <MensagemDoAcesso em={pos.mensagem} mensagem={comoMensagem(resposta)} />
      <Botao em={pos.voltarAoLogin} onClick={() => acoes.irPara('login')}>
        Voltar ao Login
      </Botao>
    </Tela>
  )
}
