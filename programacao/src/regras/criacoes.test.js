import { describe, expect, it } from 'vitest'
import { criacaoParaItem, criacaoParaMob, criacaoParaNpc, efeitoDoJogo, poseDaCriacao, validarCriacao } from './criacoes.js'

const pocao = {
  tipo: 'item',
  nome: 'Poção azul',
  descricao: 'Recupera mana.',
  temImagem: true,
  campos: { peso: '1', preco: '30', raridade: 'incomum' },
  efeito: { id: 'mana', porcento: '50' },
}

describe('validarCriacao', () => {
  it('uma poção com efeito da lista está pronta e não precisa de programação', () => {
    expect(validarCriacao(pocao)).toEqual({ ok: true, erros: [], precisaProgramacao: false })
  })
  it('falta nome, descrição, imagem e preço', () => {
    const r = validarCriacao({ tipo: 'item', nome: 'x', descricao: '', campos: {}, efeito: { id: 'nenhum' } })
    expect(r.ok).toBe(false)
    expect(r.erros.length).toBeGreaterThanOrEqual(4)
  })
  it('o parâmetro do efeito precisa estar no limite', () => {
    expect(validarCriacao({ ...pocao, efeito: { id: 'mana', porcento: '500' } }).ok).toBe(false)
  })
  it('imunidade (não existe no jogo), mob e som precisam de programação', () => {
    expect(validarCriacao({ ...pocao, efeito: { id: 'imunidade', segundos: '10' } }).precisaProgramacao).toBe(true)
    expect(validarCriacao({ ...pocao, tipo: 'mob', campos: { vida: 1, dano: 1, velocidade: 1, xp: 1, ouro: 1 }, efeito: { id: 'nenhum' } })).toMatchObject({ ok: true, precisaProgramacao: true })
    expect(validarCriacao({ tipo: 'som', nome: 'Rugido', descricao: 'O rugido do Ogro.', temSom: true, efeito: { id: 'nenhum' } })).toMatchObject({ ok: true, precisaProgramacao: true })
  })
})

describe('a criação aprovada vira item do catálogo', () => {
  it('os efeitos no formato do jogo', () => {
    expect(efeitoDoJogo({ id: 'vida', porcento: 40 })).toEqual({ tipo: 'vida', fracao: 0.4 })
    expect(efeitoDoJogo({ id: 'velocidade', porcento: 25, segundos: 20 })).toEqual({ tipo: 'velocidade', multiplicador: 1.25, ms: 20000 })
    expect(efeitoDoJogo({ id: 'recarga', porcento: 30, segundos: 20 })).toEqual({ tipo: 'recarga', multiplicador: 0.7, ms: 20000 })
    expect(efeitoDoJogo({ id: 'nenhum' })).toBeNull()
  })
  it('poção vira consumível; sem efeito vira material; mob não vira item', () => {
    const item = criacaoParaItem({ id: 7, ...pocao, imagem: 'imagens/x.png' })
    expect(item).toMatchObject({ id: 'criacao-7', tipo: 'consumivel', raridade: 'incomum', peso: 1, preco: 30, efeito: { tipo: 'mana', fracao: 0.5 }, imagem: 'imagens/x.png' })
    expect(criacaoParaItem({ id: 8, ...pocao, efeito: { id: 'nenhum' } }).tipo).toBe('material')
    expect(criacaoParaItem({ id: 9, tipo: 'mob', nome: 'Lobo de gelo', descricao: 'x' })).toBeNull()
  })
})

describe('mob e NPC criados entram sozinhos no jogo (Parte 21)', () => {
  const mobs = {
    lobo: { comportamento: 'corpoACorpo', hostil: true, vida: 185, dano: 30, velocidade: 150, xp: 25, ouro: 10, tamanho: 34, drops: [{ item: 'peleDeLobo' }] },
    aranha: { comportamento: 'atirador', hostil: true, vida: 130, dano: 18, velocidade: 105, xp: 22, ouro: 12, tamanho: 30 },
    javali: { comportamento: 'corpoACorpo', hostil: true, vida: 400, dano: 50, velocidade: 90, xp: 40, ouro: 20, tamanho: 42 },
    cervo: { comportamento: 'pacifico', hostil: false, vida: 120, velocidade: 170, xp: 2, ouro: 0, tamanho: 34 },
  }
  const mob = (comportamento, corpo = 'quadrupede', campos = {}) => ({ id: 7, tipo: 'mob', nome: 'Gosma', descricao: 'pula', imagem: 'imagens/gosma.png', campos: { corpo, comportamento, vida: '90', dano: '12', velocidade: '120', xp: '15', ouro: '6', regiao: 'media', quantidade: '4', ...campos } })

  it('com o corpo e o comportamento da lista, o mob não precisa de programação', () => {
    const base = { tipo: 'mob', nome: 'Gosma', descricao: 'pula', temImagem: true, efeito: { id: 'nenhum' }, campos: { vida: '1', dano: '1', velocidade: '1', xp: '1', ouro: '1' } }
    expect(validarCriacao({ ...base, campos: { ...base.campos, corpo: 'amorfo', comportamento: 'lobo' } }).precisaProgramacao).toBe(false)
    expect(validarCriacao({ ...base, campos: { ...base.campos, corpo: 'amorfo' } }).precisaProgramacao).toBe(true)
    expect(validarCriacao({ tipo: 'personagem', nome: 'Velho', descricao: 'Olá!', temImagem: true, efeito: { id: 'nenhum' }, campos: { corpo: 'humanoide', comportamento: 'paradoComFala' } }).precisaProgramacao).toBe(false)
  })

  it('cada comportamento copia a ficha do mob certo, com os números do formulário', () => {
    expect(criacaoParaMob(mob('lobo'), mobs).ficha.comportamento).toBe('corpoACorpo')
    expect(criacaoParaMob(mob('atirador'), mobs).ficha.comportamento).toBe('atirador')
    expect(criacaoParaMob(mob('pacifico'), mobs).ficha).toMatchObject({ comportamento: 'pacifico', hostil: false })
    expect(criacaoParaMob(mob('tanqueLento'), mobs).ficha.comportamento).toBe('corpoACorpo')
    const gosma = criacaoParaMob(mob('lobo', 'amorfo'), mobs)
    expect(gosma).toMatchObject({ id: 'criado7', regiao: 'media', quantidade: 4, corpo: 'amorfo' })
    expect(gosma.ficha).toMatchObject({ vida: 90, dano: 12, velocidade: 120, xp: 15, ouro: 6, criado: true, corpo: 'amorfo', drops: [] })
    expect(gosma.ficha.tamanho).toBe(30)
  })

  it('o bando nasce com outros iguais a ele (a matilha do próprio mob)', () => {
    expect(criacaoParaMob(mob('bando'), mobs).ficha.matilha).toMatchObject({ lobos: 2, tipo: 'criado7' })
    expect(criacaoParaMob(mob('lobo'), mobs).ficha.matilha).toBeUndefined()
  })

  it('números fora do limite e região estranha voltam para o seguro', () => {
    const doido = criacaoParaMob(mob('lobo', 'humanoide', { vida: '-5', velocidade: '99999', regiao: 'lua', quantidade: '50' }), mobs)
    expect(doido.ficha.vida).toBe(1)
    expect(doido.ficha.velocidade).toBe(600)
    expect(doido.regiao).toBe('facil')
    expect(doido.quantidade).toBe(12)
  })

  it('sem corpo ou comportamento da lista, não entra (vai para o Claude)', () => {
    expect(criacaoParaMob(mob('voar'), mobs)).toBeNull()
    expect(criacaoParaMob({ ...mob('lobo'), campos: { comportamento: 'lobo' } }, mobs)).toBeNull()
  })

  it('o NPC fica parado e fala a descrição', () => {
    const npc = criacaoParaNpc({ id: 3, tipo: 'personagem', nome: 'Velho do Lago', descricao: 'Cuidado com as aranhas!', imagem: 'imagens/velho.png', campos: { corpo: 'humanoide', comportamento: 'paradoComFala' } })
    expect(npc).toEqual({ id: 'criado3', nome: 'Velho do Lago', fala: 'Cuidado com as aranhas!', corpo: 'humanoide', imagem: 'imagens/velho.png' })
  })

  it('cada corpo tem a sua animação padrão (o amorfo treme como geleia; parado, o humanoide quase não mexe)', () => {
    const geleia = [0, 1, 2, 3].map((f) => poseDaCriacao('amorfo', { fase: f }))
    expect(new Set(geleia.map((p) => p.escalaY.toFixed(2))).size).toBeGreaterThan(1)
    expect(poseDaCriacao('humanoide', { fase: 0 }).rotacao).toBe(0)
    expect(Math.abs(poseDaCriacao('humanoide', { fase: 1, andando: true }).rotacao)).toBeGreaterThan(0)
    expect(poseDaCriacao('quadrupede', { fase: Math.PI / 2, andando: true }).dy).toBeLessThan(0)
  })
})
