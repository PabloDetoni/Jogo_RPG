import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './estilo/identidade.css'
import './estilo/toque.css'
import './estilo/equipe.css'
import './estilo/telasNovas.css'
import './estilo/telasIlustradas.css'
import { RouterProvider } from 'react-router'
import ProvedorDoJogo from './estado/ProvedorDoJogo.jsx'
import { ProvedorDeAutenticacao } from './conta/AuthContext.jsx'
import { criarRoteador } from './rotas/roteador.jsx'
import { guardarRoteador } from './rotas/navegar.js'
import { carregarBalanceamentoPublicado } from './conta/balanceamentoPublicado.js'
import { carregarCriacoesAprovadas } from './conta/criacoesAprovadas.js'

// Parte 43: o jogo fica em "/" e as páginas da equipe em "/dev/..." (protegidas: telas/equipe/AreaDaEquipe.jsx). Qualquer
// outro endereço (/admin, /qualquer-coisa) volta para "/" sem deixar rastro (rotas/roteador.jsx). O endereço antigo do
// Ateliê (/?atelie=<ideia>, Parte 38) vira a rota nova.
if (typeof window !== 'undefined') {
  const busca = new URLSearchParams(window.location.search)
  if (busca.has('atelie')) {
    const id = Number(busca.get('atelie')) || null
    window.history.replaceState(null, '', id ? `/dev/atelie/${id}` : '/dev/atelie')
  }
}

// Parte 15: os números publicados pela equipe e as criações aprovadas entram por cima dos do código (sem banco, nada muda)
carregarBalanceamentoPublicado()
carregarCriacoesAprovadas()

// A primeira tela só aparece com a fonte em pixel pronta (a tela de carregamento do site fica até lá): se ela chegasse
// depois, os botões mudariam de largura e os vizinhos sairiam do lugar. Sem a fonte em 2,5 s, segue com a do sistema.
const esperaPelaFonte = 2500
const fontePronta = Promise.race([
  // Parte 52: e a dos números e do C (estilo/identidade.css), para "Criar conta" e o ouro não trocarem de letra depois
  Promise.all([
    document.fonts?.load('16px "Pixelify Sans"', 'Jogar Á'),
    document.fonts?.load('16px "Numeros do Jogo"', '0C'),
    document.fonts?.load('700 16px "Numeros do Jogo"', '0C'),
  ]),
  new Promise((resolver) => setTimeout(resolver, esperaPelaFonte)),
]).catch(() => {})

// Parte 14: o service worker (public/sw.js, escrito à mão) guarda os arquivos do jogo para o app instalado abrir rápido.
// Só no site publicado: no npm run dev ele atrapalharia o recarregar do Vite.
if (import.meta.env.PROD && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}

const roteador = criarRoteador()
guardarRoteador(roteador)

fontePronta.then(() =>
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      {/* o estado do jogo fica em volta das rotas: ir às páginas da equipe e voltar não perde nada */}
      <ProvedorDoJogo>
        {/* Parte 70 (DW2): a autenticação (a sessão, o apelido e a pontuação pendente) para todas as páginas */}
        <ProvedorDeAutenticacao>
          <RouterProvider router={roteador} />
        </ProvedorDeAutenticacao>
      </ProvedorDoJogo>
    </StrictMode>,
  ),
)
