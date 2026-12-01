// Navegar entre as rotas de fora dos componentes das rotas (Parte 43): o Reino abre "/dev", a tela antiga da
// Administração manda para "/dev". O roteador fica guardado aqui quando o jogo abre (main.jsx); nos testes das telas,
// sem roteador, vai pelo endereço.
let roteador = null

export function guardarRoteador(novo) {
  roteador = novo
}

export function irParaPagina(caminho, { replace = false } = {}) {
  if (roteador) roteador.navigate(caminho, { replace })
  else if (typeof window !== 'undefined') window.location.assign(caminho)
}

// A marca do "modo dev" nesta aba (sessionStorage): a equipe entrou como dev nesta aba. A guarda das páginas da
// equipe confere ela junto com o banco, para o F5 e o link direto funcionarem sem pedir o modo de novo.
const chaveDoModoDev = 'jogo-rpg:modo-dev'

export function marcarModoDev(idDaConta) {
  try {
    if (idDaConta) sessionStorage.setItem(chaveDoModoDev, idDaConta)
    else sessionStorage.removeItem(chaveDoModoDev)
  } catch {
    // sem sessionStorage (janela anônima travada): a guarda usa só o estado do jogo
  }
}

export function modoDevMarcado() {
  try {
    return sessionStorage.getItem(chaveDoModoDev)
  } catch {
    return null
  }
}
