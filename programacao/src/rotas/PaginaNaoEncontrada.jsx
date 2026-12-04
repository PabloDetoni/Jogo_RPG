import { Link, useLocation } from 'react-router'
import { Moldura } from '../App.jsx'

// Parte 70 (DW2): um endereço que não existe mostra esta página, no estilo do jogo, com o caminho de volta. Ela não
// redireciona sozinha (a pessoa vê que errou o endereço).
export default function PaginaNaoEncontrada() {
  const { pathname } = useLocation()
  return (
    <Moldura className="moldura-nao-encontrada">
      <div className="pagina-nao-encontrada" role="main">
        <h1>Página não encontrada</h1>
        <p>
          O endereço <code>{pathname}</code> não leva a nenhum lugar do Reino. Talvez o mapa esteja errado, ou o caminho tenha sido
          engolido pela Floresta.
        </p>
        <Link className="botao botao-principal" to="/">
          Voltar ao início
        </Link>
        <Link to="/ranking">Ver o Salão da Glória</Link>
      </div>
    </Moldura>
  )
}
