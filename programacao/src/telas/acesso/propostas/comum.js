import { pedirTelaCheia } from '../../../componentes/telaCheia.js'
import { useJogo } from '../../../estado/contexto.js'
import '../../../estilo/propostasDaTelaInicial.css'

// O que as 3 propostas de tela inicial (Parte 41) têm em comum: o nome do jogo e as duas ações de sempre (Iniciar jogo
// com a tela cheia no clique; Como jogar abre as instruções). O Salão da Glória e as Configurações vêm nos cantos (Tela).
export function useMenuDaTelaInicial() {
  const { estado, acoes } = useJogo()
  return {
    noite: estado.preferencias.tema === 'escuro',
    iniciar: () => {
      pedirTelaCheia(estado.preferencias.telaCheia)
      acoes.irPara('login')
    },
    comoJogar: () => acoes.abrirJanela('comoJogar'),
  }
}

export function carregarImagem(url) {
  return new Promise((resolver) => {
    if (!url) return resolver(null)
    const imagem = new Image()
    imagem.onload = () => resolver(imagem)
    imagem.onerror = () => resolver(null)
    imagem.src = url
  })
}
