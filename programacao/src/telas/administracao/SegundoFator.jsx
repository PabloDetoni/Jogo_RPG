import { useState } from 'react'
import { useJogo } from '../../estado/contexto.js'
import { useAcao, useCarregar } from './ajudantes.js'
import Mensagem from './Mensagem.jsx'

// O código de 6 dígitos da própria conta (Parte 15, opcional). Ligado, o banco só abre a Administração depois do
// código (eh_adm pede a sessão confirmada, aal2). Ligar: ler o QR no Google Authenticator (ou digitar a chave) e
// confirmar com o primeiro código. Desligar pede confirmação.
export default function SegundoFator() {
  const { servico } = useJogo()
  const atual = useCarregar(async () => {
    const r = await servico.segundoFator()
    return r.ok ? { ok: true, dados: r.fator } : r
  })
  const acao = useAcao()
  const [cadastro, setCadastro] = useState(null) // { id, qrCode, segredo }
  const [codigo, setCodigo] = useState('')
  const [confirmandoDesligar, setConfirmandoDesligar] = useState(false)
  const codigoValido = /^\d{6}$/.test(codigo)

  async function comecar() {
    const r = await acao.fazer(() => servico.cadastrarSegundoFator(), 'Leia o QR no app e digite o código que aparecer.')
    if (r.ok) setCadastro(r.fator)
  }
  async function confirmar() {
    const r = await acao.fazer(() => servico.confirmarCodigo(cadastro.id, codigo), 'Código ligado: a Administração vai pedir o código ao entrar como dev.')
    setCodigo('')
    if (r.ok) {
      setCadastro(null)
      atual.carregar()
    }
  }
  async function desligar() {
    const r = await acao.fazer(() => servico.tirarSegundoFator(atual.dados.id), 'Código desligado.')
    setConfirmandoDesligar(false)
    if (r.ok) atual.carregar()
  }

  return (
    <section className="administracao-segundo-fator">
      <h3>Seu código de 6 dígitos</h3>
      {atual.carregando && <p className="nota">Conferindo...</p>}
      {!atual.carregando && atual.dados && (
        <>
          <p>Ligado: entrar como dev pede o código do app autenticador.</p>
          {!confirmandoDesligar ? (
            <button type="button" className="botao" onClick={() => setConfirmandoDesligar(true)}>
              Desligar o código
            </button>
          ) : (
            <span className="administracao-linha">
              <span>Sem o código, basta a senha para abrir a Administração.</span>
              <button type="button" className="botao administracao-perigo" disabled={acao.ocupado} onClick={desligar}>
                Sim, desligar o código
              </button>
              <button type="button" className="botao" onClick={() => setConfirmandoDesligar(false)}>
                Manter ligado
              </button>
            </span>
          )}
        </>
      )}
      {!atual.carregando && !atual.dados && !cadastro && (
        <>
          <p>Desligado (opcional). Ligado, além da senha, a Administração pede o código do Google Authenticator.</p>
          <button type="button" className="botao" disabled={acao.ocupado} onClick={comecar}>
            Ligar o código de 6 dígitos
          </button>
        </>
      )}
      {cadastro && (
        <div className="administracao-cadastro-do-codigo">
          {cadastro.qrCode && <img src={cadastro.qrCode} alt="QR do código de 6 dígitos" width="160" height="160" />}
          {cadastro.segredo && (
            <p className="nota">
              Sem câmera? Digite a chave no app: <code>{cadastro.segredo}</code>
            </p>
          )}
          <span className="administracao-linha">
            <input type="text" inputMode="numeric" maxLength={6} value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))} aria-label="Código de 6 dígitos" placeholder="000000" />
            <button type="button" className="botao" disabled={!codigoValido || acao.ocupado} title={codigoValido ? undefined : 'Digite os 6 números do app'} onClick={confirmar}>
              {codigoValido ? 'Confirmar e ligar' : 'Digite os 6 números'}
            </button>
          </span>
        </div>
      )}
      <Mensagem mensagem={acao.mensagem} />
    </section>
  )
}
