// BALANCEAMENTO PUBLICADO (Parte 15): a equipe edita os números na Administração e publica no banco; o jogo aplica os
// publicados por cima dos do código. Regras puras: as raízes (os objetos com os números) e a lista dos editáveis
// chegam de fora (dados/numerosEditaveis.js), para dar para testar com objetos de mentira.

// O valor no caminho "a.b.c" (ou undefined)
export function lerNumero(raizes, chave) {
  return chave.split('.').reduce((atual, parte) => (atual && typeof atual === 'object' ? atual[parte] : undefined), raizes)
}

// Troca o valor no caminho (só se ele já existe e é número: nada novo nasce por aqui)
export function escreverNumero(raizes, chave, valor) {
  const partes = chave.split('.')
  const ultimo = partes.pop()
  const dono = partes.reduce((atual, parte) => (atual && typeof atual === 'object' ? atual[parte] : undefined), raizes)
  if (!dono || typeof dono !== 'object' || !Number.isFinite(dono[ultimo])) return false
  dono[ultimo] = valor
  return true
}

// Só os números conhecidos, finitos e dentro do limite de cada um. Devolve { validos, recusados }.
export function validarNumeros(numeros, editaveis) {
  const porChave = new Map(editaveis.map((e) => [e.chave, e]))
  const validos = {}
  const recusados = []
  for (const [chave, valor] of Object.entries(numeros ?? {})) {
    const editavel = porChave.get(chave)
    const numero = typeof valor === 'string' && valor.trim() !== '' ? Number(valor) : valor
    if (!editavel || !Number.isFinite(numero) || numero < editavel.min || numero > editavel.max) recusados.push(chave)
    else validos[chave] = numero
  }
  return { validos, recusados }
}

// O retrato dos números de agora (para voltar ao do código e para comparar)
export function retratoDosNumeros(raizes, editaveis) {
  return Object.fromEntries(editaveis.map((e) => [e.chave, lerNumero(raizes, e.chave)]).filter(([, v]) => Number.isFinite(v)))
}

// Aplica os números (já validados ou não: inválido é ignorado) em cima das raízes. Devolve { aplicados, recusados }.
export function aplicarNumeros(raizes, numeros, editaveis) {
  const { validos, recusados } = validarNumeros(numeros, editaveis)
  let aplicados = 0
  for (const [chave, valor] of Object.entries(validos)) if (escreverNumero(raizes, chave, valor)) aplicados++
  return { aplicados, recusados }
}

// Só o que mudou em relação ao código (o que vai para o banco ao publicar)
export function diferencaDoCodigo(editados, doCodigo) {
  return Object.fromEntries(Object.entries(editados).filter(([chave, valor]) => Number.isFinite(valor) && valor !== doCodigo[chave]))
}
