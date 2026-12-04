import { createContext, useContext } from 'react'

// Parte 70 (DW2): o contexto da autenticação (o provedor fica em AuthContext.jsx) e o hook que as páginas usam
export const AuthContext = createContext(null)

// Fora do provedor (os testes que montam uma tela sozinha), um valor vazio: ninguém logado, nada pendente
const semProvedor = {
  sessao: null,
  usuario: null,
  apelido: null,
  logado: false,
  modoDev: false,
  entrar: async () => ({ ok: false }),
  sair: async () => ({ ok: false }),
  cadastrar: async () => ({ ok: false }),
  pontuacaoPendente: null,
  guardarPontuacaoPendente: () => {},
  avisoDaPontuacao: null,
  esquecerAviso: () => {},
}

export function useAutenticacao() {
  return useContext(AuthContext) ?? semProvedor
}
