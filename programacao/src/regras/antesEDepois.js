// Parte 56: o "antes e depois" da Árvore de Habilidades ("Dano: 26 → 29", "Vida: 140 → 152", "Recarga: 8 s → 7 s"):
// o que muda com mais 1 ponto num atributo e com o próximo nível de uma habilidade. Funções puras.
import { membroComAtributos } from './grupoDaPartida.js'
import { ataqueDaClasse } from './simulador.js'

const arredondar = (valor, casas = 0) => Math.round(valor * 10 ** casas) / 10 ** casas

// Os números que o jogador entende, de um personagem com estes atributos (sem o equipamento, como a ficha mostra)
export function numerosDaFicha(classe, atributos, nivel = 1) {
  const membro = membroComAtributos(classe, atributos, nivel)
  const ataque = ataqueDaClasse(membro)
  const lista = [
    { id: 'vida', nome: 'Vida', valor: membro.vidaMaxima },
    { id: 'mana', nome: 'Mana', valor: membro.manaMaxima },
    { id: 'manaPorSegundo', nome: 'Mana por segundo', valor: arredondar(membro.manaPorSegundo, 1) },
    { id: 'velocidade', nome: 'Velocidade', valor: Math.round(membro.velocidade) },
    { id: 'critico', nome: 'Chance de crítico', valor: arredondar(membro.chanceDeCritico * 100, 1), unidade: '%' },
  ]
  if (ataque.dano > 0) lista.push({ id: 'dano', nome: 'Dano', valor: Math.round(ataque.dano) })
  if (ataque.cura) lista.push({ id: 'cura', nome: 'Cura por pulso', valor: arredondar(ataque.cura, 1) })
  return lista
}

// O que muda com +1 ponto no atributo (só o que muda)
export function mudancasDoPonto(classe, atributos, idDoAtributo, nivel = 1) {
  const antes = numerosDaFicha(classe, atributos, nivel)
  const depois = numerosDaFicha(classe, { ...atributos, [idDoAtributo]: (atributos[idDoAtributo] ?? 0) + 1 }, nivel)
  return antes
    .map((numero) => ({ ...numero, antes: numero.valor, depois: depois.find((d) => d.id === numero.id)?.valor ?? numero.valor }))
    .filter((numero) => numero.antes !== numero.depois)
}

// O que muda de um nível de habilidade para o próximo (os números de regras/habilidadesDaArvore.js, numerosNoNivel)
const camposDaHabilidade = [
  { campo: 'dano', nome: 'Dano', valor: (v) => Math.round(v) },
  { campo: 'cura', nome: 'Cura', valor: (v) => Math.round(v) },
  { campo: 'bonusDeDano', nome: 'Dano a mais', valor: (v) => Math.round(v * 100), unidade: '%' },
  { campo: 'bonusDeVelocidade', nome: 'Velocidade a mais', valor: (v) => Math.round(v * 100), unidade: '%' },
  { campo: 'reducaoDeDano', nome: 'Dano a menos', valor: (v) => Math.round(Math.min(0.8, v) * 100), unidade: '%' },
  { campo: 'msDeDuracao', nome: 'Duração', valor: (v) => arredondar(v / 1000, 1), unidade: ' s' },
  { campo: 'recargaMs', nome: 'Recarga', valor: (v) => arredondar(v / 1000, 1), unidade: ' s', menorEhMelhor: true },
  { campo: 'custoDeMana', nome: 'Mana', valor: (v) => Math.round(v), menorEhMelhor: true },
]
export function mudancasDaHabilidade(numerosAntes, numerosDepois) {
  return camposDaHabilidade
    .filter(({ campo }) => typeof numerosAntes?.[campo] === 'number' && typeof numerosDepois?.[campo] === 'number')
    .map(({ campo, nome, valor, unidade = '', menorEhMelhor = false }) => ({ id: campo, nome, antes: valor(numerosAntes[campo]), depois: valor(numerosDepois[campo]), unidade, menorEhMelhor }))
    .filter((m) => m.antes !== m.depois)
}
