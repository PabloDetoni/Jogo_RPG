import { supabase } from '../../conta/cliente.js'

// Os dados de EXEMPLO (Partes 37 e 38) valem só no npm run dev, em dois casos: o banco ainda não tem o SQL (a função não
// existe) ou não há sessão de verdade (a equipe "de mentira" do painel DEV, "Virar equipe (só a tela)": o banco
// recusaria tudo). No jogo publicado, nunca.
export async function semSessaoNoDev() {
  if (!import.meta.env.DEV) return false
  if (!supabase) return true
  try {
    return !(await supabase.auth.getSession())?.data?.session
  } catch {
    return true
  }
}
