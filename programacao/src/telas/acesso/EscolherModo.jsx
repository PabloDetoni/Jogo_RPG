import { useState } from 'react'
import Area from '../../componentes/Area.jsx'
import BotaoDeAcao from '../../componentes/ui/BotaoDeAcao.jsx'
import Tela from '../../componentes/Tela.jsx'
import { posicoes } from '../../dados/posicoes.js'
import { useJogo } from '../../estado/contexto.js'
import { nomeComTitulo } from '../../regras/administracao.js'

const pos = posicoes.escolherModo

// Parte 15 (28/11/2026): só a equipe (dono e ADM) vê esta tela, logo depois da senha. "Jogar normalmente" é o jogo
// igual ao de qualquer jogador (aparece no ranking); "Entrar como dev" liga as ferramentas de dev e a Administração,
// numa cópia do progresso que não vai para a nuvem nem para o ranking. Dá para trocar depois nas Configurações.
export default function EscolherModo() {
  const { estado, acoes, servico } = useJogo()
  const conta = estado.conta ?? {}
  // Com o código de 6 dígitos ligado, entrar como dev pede o código (o banco só abre a Administração depois dele)
  const [pedindoCodigo, setPedindoCodigo] = useState(false)
  const [codigo, setCodigo] = useState('')
  const [erro, setErro] = useState(null)
  async function entrarComoDev() {
    if (!conta.precisa2fa) return acoes.escolherModo(true)
    if (!pedindoCodigo) return setPedindoCodigo(true)
    const fator = await servico.segundoFator()
    const resposta = fator.ok && fator.fator ? await servico.confirmarCodigo(fator.fator.id, codigo) : fator
    if (!resposta.ok) {
      setErro(resposta.mensagem)
      setCodigo('')
      return
    }
    acoes.escolherModo(true)
  }
  const { marca } = nomeComTitulo({ apelido: conta.apelido, titulo: conta.titulo, adm: true })

  return (
    <Tela>
      <Area em={pos.saudacao} className="escolher-modo-saudacao">
        <p>
          Olá, <strong>{conta.apelido}</strong> <span className="marca-adm">{marca}</span>
        </p>
        <p className="nota">Você é da equipe ({conta.papel === 'dono' ? 'dono' : 'ADM'}). Como quer entrar?</p>
      </Area>
      <Area em={pos.opcoes} className="escolher-modo-opcoes">
        <div className="escolher-modo-opcao">
          <BotaoDeAcao acao="jogar" onClick={() => acoes.escolherModo(false)}>
            Jogar normalmente
          </BotaoDeAcao>
          <p className="nota">O jogo igual ao de qualquer jogador: sem ferramentas de dev, e você aparece no ranking.</p>
        </div>
        <div className="escolher-modo-opcao">
          {pedindoCodigo && (
            <label className="escolher-modo-codigo">
              Código de 6 dígitos do app{' '}
              <input inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))} autoFocus />
            </label>
          )}
          {erro && <p className="mensagem-do-reino-erro">{erro}</p>}
          <BotaoDeAcao acao="dev" onClick={entrarComoDev} desativado={pedindoCodigo && codigo.length !== 6} motivo={pedindoCodigo && codigo.length !== 6 ? 'Digite os 6 dígitos do app' : undefined}>
            {pedindoCodigo ? 'Confirmar o código e entrar como dev' : 'Entrar como dev'}
          </BotaoDeAcao>
          <p className="nota">Ferramentas de dev e a Administração. O que você fizer aqui é um teste: não vai para a nuvem nem para o ranking.</p>
        </div>
      </Area>
    </Tela>
  )
}
