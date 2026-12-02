// As abas da Administração por endereço (Parte 43): /dev/<endereço> → o id da aba. /dev/registro abre a aba Equipe,
// onde fica o registro das ações da equipe. "/dev" sozinho é o Painel.
export const enderecosDasAbas = { painel: 'painel', jogadores: 'jogadores', equipe: 'equipe', registro: 'equipe', balanceamento: 'balanceamento', criacoes: 'criacao', ideias: 'ideias', pendencias: 'pendencias', imagens: 'imagens', testes: 'testes' }

export const enderecoDaAba = (id) => (id === 'painel' ? '' : id === 'criacao' ? 'criacoes' : id)
