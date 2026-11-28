// A mensagem de como foi a última ação da Administração (verde ou vermelha)
export default function Mensagem({ mensagem }) {
  if (!mensagem?.texto) return null
  return (
    <p className={`administracao-mensagem administracao-mensagem-${mensagem.tipo}`} role="status">
      {mensagem.texto}
    </p>
  )
}
