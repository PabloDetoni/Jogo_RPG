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
import { tamanhoMinimoDaSenha } from '../../regras/contas.js'

const pos = posicoes.criarConta

// Criar conta (RF02, RF03): e-mail real, senha e apelido único. Depois vem a confirmação por e-mail.
export default function CriarConta() {
  const { estado, acoes } = useJogo()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [apelido, setApelido] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [erros, setErros] = useState({}) // Parte 70: as mensagens do Zod, campo a campo
  const { ocupado, resposta, pedir } = usePedido()
  const doConvidado = estado.perfilLocal === 'convidado'

  // Parte 70: valida com o Zod antes de enviar; com erro, nada vai para o Supabase
  const criar = async () => {
    const validacao = await validarFormulario('cadastro', { email, senha, confirmacao, apelido })
    setErros(validacao.erros)
    if (!validacao.ok) return
    return pedir(async () => {
      const recebida = await acoes.cadastrar({ email: validacao.dados.email, senha, apelido: validacao.dados.apelido })
      if (recebida?.ok) acoes.irPara('confirmeEmail')
      return recebida
    })
  }
  // mudar um campo apaga a mensagem dele
  const mudar = (campo, definir) => (valor) => {
    definir(valor)
    if (erros[campo]) setErros((atuais) => ({ ...atuais, [campo]: undefined }))
  }
  const campoComErro = resposta?.ok === false ? resposta.campo : null

  return (
    <Tela>
      {/* Parte 53: as boas-vindas no tom do jogo; a resposta do banco aparece no lugar delas */}
      {resposta ? (
        <MensagemDoAcesso em={pos.mensagem} mensagem={comoMensagem(resposta)} />
      ) : (
        <Area em={pos.mensagem} className="boas-vindas-do-reino">
          Bem-vindo ao nosso Reino, aventureiro. Aqui começa uma história que pode virar lenda. Crie a sua conta para registrar as suas conquistas.
        </Area>
      )}
      <Campo
        em={pos.email}
        rotulo="E-mail"
        tipo="email"
        valor={email}
        aoMudar={mudar('email', setEmail)}
        aoConfirmar={criar}
        autoComplete="email"
        erro={campoComErro === 'email'}
        mensagem={erros.email}
      />
      <Campo
        em={pos.senha}
        rotulo="Senha"
        tipo="password"
        valor={senha}
        aoMudar={mudar('senha', setSenha)}
        aoConfirmar={criar}
        autoComplete="new-password"
        erro={campoComErro === 'senha'}
        mensagem={erros.senha}
      />
      <Campo
        em={pos.confirmacao}
        rotulo="Confirme a senha"
        tipo="password"
        valor={confirmacao}
        aoMudar={mudar('confirmacao', setConfirmacao)}
        aoConfirmar={criar}
        autoComplete="new-password"
        mensagem={erros.confirmacao}
      />
      <Campo
        em={pos.apelido}
        rotulo="Apelido"
        valor={apelido}
        aoMudar={mudar('apelido', setApelido)}
        aoConfirmar={criar}
        autoComplete="nickname"
        erro={campoComErro === 'apelido'}
        mensagem={erros.apelido}
      />
      <Area em={pos.regras} className="nota">
        Senha com pelo menos {tamanhoMinimoDaSenha} caracteres. O apelido é o seu nome no ranking: de 3 a 16 letras, números
        ou _.
        {doConvidado && (
          <>
            <br />
            No primeiro login, o progresso de convidado deste navegador passa para a conta.
          </>
        )}
      </Area>
      <Botao em={pos.criarConta} onClick={criar} desativado={ocupado}>
        {ocupado ? 'Aguarde...' : 'Criar conta'}
      </Botao>
      <Botao em={pos.voltarAoLogin} onClick={() => acoes.irPara('login')}>
        Voltar ao Login
      </Botao>
    </Tela>
  )
}
