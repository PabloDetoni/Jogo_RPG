import { Link, useInRouterContext } from 'react-router'

// Parte 70 (DW2): um link entre as rotas do jogo, sem recarregar a página (o <Link> do React Router). Fora do roteador
// (os testes que desenham uma tela sozinha), um <a> comum.
export default function LinkDoJogo({ para, className, children }) {
  const comRoteador = useInRouterContext()
  if (comRoteador) {
    return (
      <Link className={className} to={para}>
        {children}
      </Link>
    )
  }
  return (
    <a className={className} href={para}>
      {children}
    </a>
  )
}
