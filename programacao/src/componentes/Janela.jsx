import NaCamadaDasJanelas from './NaCamadaDasJanelas.jsx'

// Caixa que abre por cima da tela (Configurações, Pausa, Como jogar, aviso da fuga). Esc fecha.
// leve: sem escurecer a tela e sem bloquear o clique em volta (o aviso da fuga, com o jogo rodando embaixo).
// Parte 42: sempre na camada das janelas, acima de tudo o que a tela desenha (componentes/camadaDasJanelas.js).
export default function Janela({ titulo, leve = false, children }) {
  const classes = ['janela-fundo']
  if (leve) classes.push('janela-fundo-leve')
  return (
    <NaCamadaDasJanelas>
      <div className={classes.join(' ')}>
        <div className="janela" role="dialog" aria-modal={!leve} aria-label={titulo}>
          <h2>{titulo}</h2>
          {children}
        </div>
      </div>
    </NaCamadaDasJanelas>
  )
}
