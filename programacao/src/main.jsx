import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './estilo/identidade.css'
import './estilo/toque.css'
import './estilo/equipe.css'
import './estilo/telasNovas.css'
import App from './App.jsx'
import { carregarBalanceamentoPublicado } from './conta/balanceamentoPublicado.js'
import { carregarCriacoesAprovadas } from './conta/criacoesAprovadas.js'

// Parte 15: não há endereços dentro do jogo (nada de /admin ou /dev): qualquer caminho abre a Tela inicial, sem aviso
if (typeof window !== 'undefined' && window.location.pathname !== '/') window.history.replaceState(null, '', '/' + window.location.search + window.location.hash)

// Parte 15: os números publicados pela equipe e as criações aprovadas entram por cima dos do código (sem banco, nada muda)
carregarBalanceamentoPublicado()
carregarCriacoesAprovadas()

// A primeira tela só aparece com a fonte em pixel pronta (a tela de carregamento do site fica até lá): se ela chegasse
// depois, os botões mudariam de largura e os vizinhos sairiam do lugar. Sem a fonte em 2,5 s, segue com a do sistema.
const esperaPelaFonte = 2500
const fontePronta = Promise.race([
  document.fonts?.load('16px "Pixelify Sans"', 'Jogar Á') ?? Promise.resolve(),
  new Promise((resolver) => setTimeout(resolver, esperaPelaFonte)),
]).catch(() => {})

// Parte 14: o service worker (public/sw.js, escrito à mão) guarda os arquivos do jogo para o app instalado abrir rápido.
// Só no site publicado: no npm run dev ele atrapalharia o recarregar do Vite.
if (import.meta.env.PROD && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}

// Parte 38.1: /?atelie=<id da ideia> abre o Ateliê em página própria (só para a equipe; a página confere e manda os
// outros para a Tela inicial), sem o jogo. Carregada à parte.
const idDoAtelie = typeof window !== 'undefined' ? Number(new URLSearchParams(window.location.search).get('atelie')) || null : null
const PaginaDoAtelie = idDoAtelie ? lazy(() => import('./telas/administracao/PaginaDoAtelie.jsx')) : null
if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('atelie') && !idDoAtelie) window.history.replaceState(null, '', '/')

fontePronta.then(() =>
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      {PaginaDoAtelie ? (
        <Suspense fallback={null}>
          <PaginaDoAtelie idDaIdeia={idDoAtelie} />
        </Suspense>
      ) : (
        <App />
      )}
    </StrictMode>,
  ),
)
