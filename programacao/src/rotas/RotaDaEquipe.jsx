import { lazy, Suspense } from 'react'

// As páginas da equipe (/dev) vêm num arquivo à parte, baixado só quando alguém abre "/dev..." (Parte 43)
const AreaDaEquipe = lazy(() => import('../telas/equipe/AreaDaEquipe.jsx'))

export default function RotaDaEquipe() {
  return (
    <Suspense fallback={<p className="pagina-da-equipe-carregando">Abrindo...</p>}>
      <AreaDaEquipe />
    </Suspense>
  )
}
