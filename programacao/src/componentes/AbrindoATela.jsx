import { useEffect, useState } from 'react'

// Parte 51: enquanto uma tela carregada à parte chega (a internet lenta pode levar alguns segundos), a moldura mostra um
// "Abrindo…" discreto em vez de ficar em branco, o que parecia o jogo travado. Ele só aparece depois de meio segundo, para
// não piscar quando a tela chega na hora.
export default function AbrindoATela() {
  const [aparece, setAparece] = useState(false)
  useEffect(() => {
    const relogio = setTimeout(() => setAparece(true), 500)
    return () => clearTimeout(relogio)
  }, [])
  if (!aparece) return null
  return (
    <p className="abrindo-a-tela" role="status" aria-live="polite">
      Abrindo…
    </p>
  )
}
