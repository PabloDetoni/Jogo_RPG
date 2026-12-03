// Parte 53: as abas do Salão da Glória com nomes de RPG (a visão do Pablo, seção 9). "aba" é o nome curto no botão (tudo
// cabe numa fileira), "titulo" é o nome grande dentro da aba e "explicacao" é a linha embaixo dele, para o jogador
// entender sem ler mais nada. Na aba das classes, o título muda com a classe escolhida (titulosDasClasses).
export const abasDoSalao = [
  { id: 'melhoresPontuacoes', aba: 'Experientes', icone: 'coroa', titulo: 'Aventureiros mais experientes', explicacao: 'As maiores pontuações feitas numa partida.' },
  { id: 'nivelTotal', aba: 'Poderosos', icone: 'escudo', titulo: 'Equipes mais poderosas', explicacao: 'A soma dos níveis de todos os personagens do jogador.' },
  { id: 'porClasse', aba: 'De cada classe', icone: 'espada', titulo: 'Os maiores de cada classe', explicacao: 'O personagem de nível mais alto de cada classe.' },
  { id: 'ouro', aba: 'Ricos', icone: 'moeda', titulo: 'Os mais ricos', explicacao: 'O ouro guardado no Reino.' },
  { id: 'monstros', aba: 'Caçadores', icone: 'caveira', titulo: 'Os maiores caçadores', explicacao: 'Os monstros derrotados em todas as partidas.' },
  { id: 'maiorDuracao', aba: 'Sobreviventes', icone: 'ampulheta', titulo: 'Os maiores sobreviventes', explicacao: 'O maior tempo vivo numa partida.' },
]

export const abasDoJogadorNoSalao = {
  historico: { aba: 'Minhas partidas', icone: 'livro', titulo: 'As suas partidas', explicacao: 'Só você vê: as mais novas primeiro.' },
  conquistas: { aba: 'Conquistas', icone: 'trofeu', titulo: 'As suas conquistas', explicacao: 'Os feitos que você já alcançou, com a data.' },
}

// O título da aba das classes para a classe escolhida
export const titulosDasClasses = {
  guerreiro: 'Guerreiros mais valentes',
  mago: 'Magos mais sábios',
  tanque: 'Tanques mais inabaláveis',
  sacerdote: 'Sacerdotes mais santos',
  arqueiro: 'Arqueiros mais letais',
}
