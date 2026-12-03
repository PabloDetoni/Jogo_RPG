// Parte 55: as curas do jogo, para a regra do Pablo (02/12): ninguém cura melhor que o Sacerdote. Funções puras.
import { combateDeTeste, mundo, preparacao } from '../dados/balanceamento.js'
import { fatorDeCura } from './atributos.js'
import { fichaDoMob } from './mobs.js'
import { atributosNoNivel } from './simulador.js'

// O nível de grupo que cada região pede (o do simulador; a Fácil e a segura, o começo)
export const nivelDaRegiao = { segura: 1, neutra: 1, facil: 1, media: preparacao.niveisRecomendados.media, dificil: preparacao.niveisRecomendados.dificil, boss: 30 }

// Quanto o Sacerdote cura por segundo num nível (a aura, com a Sabedoria do nível pela distribuição do simulador)
export function curaPorSegundoDoSacerdote(nivel) {
  const aura = combateDeTeste.ataques.sacerdote
  return (aura.curaPorPulso * fatorDeCura(atributosNoNivel('sacerdote', nivel))) / (aura.msEntrePulsos / 1000)
}

// Todos os seres que se curam (os mobs com "cura" na ficha), em cada região, com quanto curam por segundo
export function curasDosMobs(config = mundo) {
  const lista = []
  for (const [tipo, base] of Object.entries(config.mobs)) {
    if (!base.cura) continue
    for (const regiao of ['facil', 'media', 'dificil', 'boss']) {
      const ficha = fichaDoMob(tipo, regiao, config)
      lista.push({ tipo, regiao, porSegundo: ficha.cura.quanto / (ficha.cura.msEntreCuras / 1000) })
    }
  }
  return lista
}

// Parte 55 (preparado, DESLIGADO): no futuro, a cura do Sacerdote vai causar dano necrótico só nos mortos-vivos ("curar
// um morto é matá-lo"), e os mortos-vivos vão levar dano de magia, mas não dano físico. Hoje não existe morto-vivo no
// jogo: com "ligado" falso, nada muda. Devolve o dano que a cura causa no alvo (0 em quem não é morto-vivo).
export const mortosVivos = { ligado: false, danoDaCuraPorPonto: 1 }
export function danoDaCuraNoMortoVivo(cura, alvo, regra = mortosVivos) {
  if (!regra.ligado || !alvo?.mortoVivo) return 0
  return cura * regra.danoDaCuraPorPonto
}
// O morto-vivo não leva dano físico (só o de magia), com a regra ligada
export function danoNoMortoVivo(dano, tipo, alvo, regra = mortosVivos) {
  if (!regra.ligado || !alvo?.mortoVivo) return dano
  return tipo === 'fisico' ? 0 : dano
}
