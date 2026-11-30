import { createContext } from 'react'

// A CAMADA DAS JANELAS (Parte 42, o bug do "Como jogar" por baixo do nome do jogo): uma camada só, no alto da moldura,
// acima de tudo o que as telas desenham (o nome, os botões, o HUD, o mapa grande). Toda janela vai para ela (as de
// dados/janelas e, por portal, as que abrem de dentro das telas: a mochila, o mapa grande, o mapa da pausa). Fica
// dentro da moldura, e não no body, porque o tema (as cores) e o tamanho das letras (cqw) são da moldura.
// Só a camada do item na mão (o arrastar da mochila) e a tela "Gire o celular" ficam acima dela.
export const ContextoDaCamada = createContext(null)
