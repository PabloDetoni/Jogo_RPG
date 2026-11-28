import { combateDeTeste, mundo } from './balanceamento.js'
import { itens } from './itens.js'

// Os números que a equipe edita na Administração (Parte 15, aba Balanceamento), cada um com o nome em português e o
// grupo. "chave" é o caminho dentro das raízes abaixo (os objetos de verdade de balanceamento.js e itens.js). O jogo lê
// os números publicados no banco por cima destes (regras/balanceamentoPublicado.js); o que não estiver publicado, ou
// for inválido, fica com o valor do código.
export const raizesDoBalanceamento = { mundo, combate: combateDeTeste, itens }

const nomesDosMobs = {
  lobo: 'lobo',
  aranha: 'aranha',
  javali: 'javali',
  loboAlfa: 'Lobo Alfa',
  goblinLanceiro: 'goblin lanceiro',
  goblinArqueiro: 'goblin arqueiro',
  goblinXama: 'goblin xamã',
  orc: 'Orc',
  aranhaMae: 'Aranha-Mãe',
  cervo: 'cervo',
  coelho: 'coelho',
}
const nomesDasClasses = { guerreiro: 'Guerreiro', mago: 'Mago', tanque: 'Tanque', sacerdote: 'Sacerdote', arqueiro: 'Arqueiro' }
const nomesDasRegioes = { facil: 'Fácil', media: 'Média', dificil: 'Difícil', boss: 'domínio do chefe' }

const campo = (chave, grupo, nome, min, max, passo = 1) => ({ chave, grupo, nome, min, max, passo })

function montar() {
  const lista = []
  for (const [id, nome] of Object.entries(nomesDosMobs)) {
    if (!mundo.mobs[id]) continue
    const grupo = `Mob: ${nome}`
    lista.push(campo(`mundo.mobs.${id}.vida`, grupo, `Vida do ${nome} (na Fácil)`, 1, 100000))
    if (Number.isFinite(mundo.mobs[id].dano)) lista.push(campo(`mundo.mobs.${id}.dano`, grupo, `Dano do ${nome} (na Fácil)`, 0, 10000))
    lista.push(campo(`mundo.mobs.${id}.velocidade`, grupo, `Velocidade do ${nome} (px/s)`, 10, 600))
    lista.push(campo(`mundo.mobs.${id}.xp`, grupo, `XP do ${nome} (na Fácil)`, 0, 100000))
    lista.push(campo(`mundo.mobs.${id}.ouro`, grupo, `Ouro do ${nome} (na Fácil)`, 0, 100000))
  }
  for (const [regiao, nome] of Object.entries(nomesDasRegioes)) {
    const grupo = `Região ${nome}`
    lista.push(campo(`mundo.forcaDaRegiao.${regiao}`, grupo, `Força na ${nome} (multiplica a vida e o ouro)`, 0.1, 50, 0.1))
    lista.push(campo(`mundo.danoDaRegiao.${regiao}`, grupo, `Dano na ${nome} (multiplica o dano)`, 0.1, 50, 0.1))
    lista.push(campo(`mundo.xpDaRegiao.${regiao}`, grupo, `XP na ${nome} (multiplica o XP)`, 0.1, 50, 0.1))
  }
  const grupoDoOgro = 'Chefe: Ogro'
  lista.push(campo('mundo.ogro.vida', grupoDoOgro, 'Vida do Ogro', 100, 1000000))
  lista.push(campo('mundo.ogro.dano', grupoDoOgro, 'Dano do Ogro: golpe comum', 0, 10000))
  lista.push(campo('mundo.ogro.pisao.dano', grupoDoOgro, 'Dano do Ogro: pisão', 0, 10000))
  lista.push(campo('mundo.ogro.investida.dano', grupoDoOgro, 'Dano do Ogro: investida', 0, 10000))
  lista.push(campo('mundo.ogro.arremesso.dano', grupoDoOgro, 'Dano do Ogro: pedra arremessada', 0, 10000))
  lista.push(campo('mundo.ogro.xp', grupoDoOgro, 'XP do Ogro', 0, 1000000))
  lista.push(campo('mundo.ogro.ouro', grupoDoOgro, 'Ouro do Ogro', 0, 1000000))
  for (const [id, nome] of Object.entries(nomesDasClasses)) {
    const ataque = combateDeTeste.ataques[id]
    if (!ataque) continue
    const grupo = `Classe: ${nome}`
    if (Number.isFinite(ataque.dano)) lista.push(campo(`combate.ataques.${id}.dano`, grupo, `Dano do ataque do ${nome}`, 0, 1000))
    if (Number.isFinite(ataque.recargaMs)) lista.push(campo(`combate.ataques.${id}.recargaMs`, grupo, `Tempo entre ataques do ${nome} (ms)`, 50, 10000, 10))
  }
  for (const item of Object.values(itens)) {
    if (item.raridade === 'teste' || !Number.isFinite(item.preco)) continue
    lista.push(campo(`itens.${item.id}.preco`, 'Preços dos itens', `Preço: ${item.nome}`, 0, 1000000))
  }
  return lista
}

export const numerosEditaveis = montar()
