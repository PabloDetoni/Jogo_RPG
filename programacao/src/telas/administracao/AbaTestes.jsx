import { useState } from 'react'
import { useAcao } from './ajudantes.js'
import Mensagem from './Mensagem.jsx'
import { servicoAdm } from './servicoAdm.js'

// Testes (Parte 15): criar uma conta de teste (pelo cadastro normal), marcá-la como teste (fora do ranking), dar itens e
// ouro a ela (pela aba Jogadores) e zerar o ranking de teste (apaga só as partidas das contas de teste).
export default function AbaTestes({ abrirJogador }) {
  const acao = useAcao()
  const [apelido, setApelido] = useState('')
  const [motivo, setMotivo] = useState('')
  const [confirmando, setConfirmando] = useState(false)
  return (
    <div className="administracao-testes">
      <section>
        <h3>1. Criar a conta de teste</h3>
        <p>
          Saia da conta e use <strong>Criar conta</strong> na tela de Login, com um e-mail que a equipe controle (dá para usar o mesmo e-mail com um
          "+teste" antes do @). Confirme o e-mail e escolha um apelido. Depois, volte aqui como dev.
        </p>
      </section>
      <section>
        <h3>2. Marcar como conta de teste</h3>
        <p className="nota">A conta de teste não aparece no ranking público (ela mesma ainda se vê).</p>
        <span className="administracao-linha">
          <label>
            Apelido <input type="text" value={apelido} onChange={(e) => setApelido(e.target.value)} />
          </label>
          <button type="button" className="botao" disabled={!apelido.trim() || acao.ocupado} onClick={() => acao.fazer(() => servicoAdm.marcarTeste(apelido.trim(), true), `${apelido.trim()} agora é conta de teste.`)}>
            Marcar como teste
          </button>
          <button type="button" className="botao" disabled={!apelido.trim() || acao.ocupado} onClick={() => acao.fazer(() => servicoAdm.marcarTeste(apelido.trim(), false), `${apelido.trim()} voltou a ser conta normal.`)}>
            Desmarcar
          </button>
        </span>
      </section>
      <section>
        <h3>3. Dar itens e ouro</h3>
        <span className="administracao-linha">
          <button type="button" className="botao" disabled={!apelido.trim()} onClick={() => abrirJogador(apelido.trim())}>
            {apelido.trim() ? `Abrir ${apelido.trim()} em Jogadores` : 'Escreva o apelido acima'}
          </button>
        </span>
      </section>
      <section>
        <h3>4. Zerar o ranking de teste</h3>
        <p className="nota">Apaga as partidas das contas de teste (o histórico delas fica vazio). As contas continuam existindo.</p>
        <label className="administracao-motivo">
          Motivo <input type="text" value={motivo} maxLength={300} onChange={(e) => setMotivo(e.target.value)} />
        </label>
        {!confirmando ? (
          <button type="button" className="botao" disabled={motivo.trim().length < 3} onClick={() => setConfirmando(true)}>
            {motivo.trim().length < 3 ? 'Escreva o motivo' : 'Zerar o ranking de teste...'}
          </button>
        ) : (
          <span className="administracao-linha">
            <button type="button" className="botao administracao-perigo" onClick={() => acao.fazer(() => servicoAdm.zerarRankingDeTeste(motivo.trim()), (d) => `Pronto: ${d?.partidas ?? 0} partida(s) de teste apagada(s).`).then(() => setConfirmando(false))}>
              Confirmar: zerar
            </button>
            <button type="button" className="botao" onClick={() => setConfirmando(false)}>
              Cancelar
            </button>
          </span>
        )}
      </section>
      <Mensagem mensagem={acao.mensagem} />
    </div>
  )
}
