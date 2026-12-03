// Parte 58: os monstros voltam para casa (o "reset" dos RPGs). Cada mob tem a casa (onde nasceu) e um limite de
// perseguição, maior que a área dele. Ele volta para casa quando:
// - quem ele persegue passa do limite (longe demais de casa);
// - quem ele persegue fica fora do alcance dele (fora da área, onde ele não entra) por msSemAlcancar seguidos;
// - ele apanhou nesse tempo e não conseguiu chegar perto de ninguém (um arqueiro atirando de onde ele não chega).
// Voltando, ele não leva dano e não olha para o grupo; em casa, recupera a vida e esquece quem o atacou. Não é cura:
// não conta para a regra de que ninguém cura melhor que o Sacerdote (Parte 55).
// Funções puras; o Inimigo (jogo/entidades/Inimigo.js) guarda o estado e chama estas contas a cada decisão.

// O alcance do ataque de um mob, pela ficha (o bote, o tiro, o golpe do chefe), com o tamanho do corpo
export function alcanceDoMob(config) {
  // (os chefes: o pisão, a investida, o arremesso e os espinhos)
  const doChefe = [config.pisao?.alcance, config.investida?.alcance, config.arremesso?.alcance, config.espinhos?.alcanceDoTiro]
  const alcances = [config.alcanceDoBote, config.alcanceDoTiro, config.distanciaMaxima, config.alcanceDoGolpe, config.alcance, ...doChefe].filter((v) => Number.isFinite(v) && v > 0)
  return Math.max(config.tamanho ?? 32, ...alcances) + (config.tamanho ?? 32) * 0.5
}

// O limite de perseguição: o território (ou a área) vezes o fator, nunca menos que o mínimo
export function limiteDePerseguicao(config, regra) {
  return Math.max(regra.limiteMinimo, (config.raioDoTerritorio ?? 0) * regra.fatorDoLimite)
}

// Atualiza o estado da perseguição e diz se o mob deve voltar para casa agora.
// estado: { foraDoAlcanceDesde, ultimoAlcance, ultimoGolpeRecebido } (tempos da cena, em ms; null = nunca)
// agora, alvo: { distancia, naArea, distanciaDeCasa } (o alvo de agora, ou null) e alcance (px)
export function conferirPerseguicao(estado, { agora, alvo, alcance, limite }, regra) {
  const novo = { ...estado }
  if (!alvo) return { estado: { ...novo, foraDoAlcanceDesde: null }, voltar: false, motivo: null }
  if (alvo.distanciaDeCasa > limite) return { estado: novo, voltar: true, motivo: 'longe' }
  if (alvo.naArea && alvo.distancia <= alcance) {
    novo.ultimoAlcance = agora
    novo.foraDoAlcanceDesde = null
  } else if (!alvo.naArea) {
    novo.foraDoAlcanceDesde ??= agora
  } else novo.foraDoAlcanceDesde = null
  if (novo.foraDoAlcanceDesde !== null && agora - novo.foraDoAlcanceDesde >= regra.msSemAlcancar) return { estado: novo, voltar: true, motivo: 'foraDaArea' }
  const apanhando = novo.ultimoGolpeRecebido !== null && agora - novo.ultimoGolpeRecebido < regra.msSemAlcancar
  const semAlcancar = agora - (novo.ultimoAlcance ?? novo.inicioDaPerseguicao ?? agora) >= regra.msSemAlcancar
  if (apanhando && semAlcancar) return { estado: novo, voltar: true, motivo: 'semAlcancar' }
  return { estado: novo, voltar: false, motivo: null }
}

// Chegou em casa? (perto do centro do território, com a folga do passeio)
export function chegouEmCasa(mob, casa, raio) {
  return Math.hypot(mob.x - casa.x, mob.y - casa.y) <= raio
}
