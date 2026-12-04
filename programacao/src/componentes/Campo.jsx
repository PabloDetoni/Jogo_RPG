import { estiloPosicao } from './posicao.js'

// Campo de texto posicionado. O valor fica na tela que usa o campo (useState).
// aoConfirmar: Enter dentro do campo (entrar, criar a conta...). erro: destaca o campo que tem problema.
// mensagem (Parte 70): o que está errado no campo (a validação do Zod, conta/esquemas.js), escrito embaixo dele
export default function Campo({ em, rotulo, tipo = 'text', valor, aoMudar, aoConfirmar, autoComplete, erro = false, mensagem }) {
  const idDaMensagem = mensagem ? `erro-${rotulo.replace(/\W+/g, '-')}` : undefined
  erro = erro || Boolean(mensagem)
  return (
    <label className={`campo posicionado${erro ? ' campo-com-erro' : ''}`} style={estiloPosicao(em)}>
      <span>{rotulo}</span>
      <input
        type={tipo}
        value={valor}
        onChange={(evento) => aoMudar(evento.target.value)}
        onKeyDown={(evento) => {
          if (evento.key === 'Enter' && aoConfirmar) aoConfirmar()
        }}
        autoComplete={autoComplete}
        aria-invalid={erro || undefined}
        aria-describedby={idDaMensagem}
      />
      {mensagem && (
        <small className="mensagem-do-campo" id={idDaMensagem} role="alert">
          {mensagem}
        </small>
      )}
    </label>
  )
}
