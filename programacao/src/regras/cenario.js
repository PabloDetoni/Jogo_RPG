// As animações do cenário (as Configurações e o sistema pedindo menos movimento): a fogueira da Tela inicial, as
// estrelas e a viagem da Caravana param quando estão desligadas.
// Animação ligada: a opção das Configurações e o "reduzir movimento" do sistema (este manda)
// Parte 57: na Qualidade "Leve" (modoLeve 'ligado'), o cenário fica parado
export function animacoesLigadas(preferencia, reduzirMovimento, modoLeve = 'automatico') {
  return preferencia !== false && !reduzirMovimento && modoLeve !== 'ligado'
}
