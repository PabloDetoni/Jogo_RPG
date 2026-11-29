import { estiloNaImagem } from './naImagem.js'

// A noite por cima do Reino e do Mapa (Parte 20): pelo tema escuro, um véu azul-escuro por cima das peças do Pablo (as
// peças não mudam: só escurecem) e as luzes acesas nas janelas e nas lanternas, tremendo de leve. Fica por cima das
// peças e por baixo das placas; não pega o clique. luzes: [{ x, y, raio }] em pixels da imagem original.
export default function Noite({ imagem, luzes }) {
  return (
    <>
      <div className="noite-do-cenario" aria-hidden="true" />
      <div className="luzes-da-noite" aria-hidden="true">
      {luzes.map((luz, i) => (
        <span
          key={i}
          className="luz-da-noite"
          style={{ ...estiloNaImagem({ x: luz.x - luz.raio, y: luz.y - luz.raio, largura: luz.raio * 2, altura: luz.raio * 2 }, imagem), animationDelay: `${(i * 0.37) % 1.6}s` }}
        />
      ))}
      </div>
    </>
  )
}
