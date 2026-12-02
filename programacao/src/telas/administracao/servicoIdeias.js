import { supabase } from '../../conta/cliente.js'
import { semSessaoNoDev } from './exemploNoDev.js'
import { servicoAdm } from './servicoAdm.js'

// O Banco de Ideias da equipe (Parte 38, SQL 010). Como o servicoAdm, nunca lança erro: devolve { ok, dados } ou
// { ok: false, mensagem }. Sem o 010 no banco:
// - no npm run dev, as ideias ficam neste navegador (localStorage), como EXEMPLO, para dar para usar e testar antes do
//   SQL rodar (o roteiro testar:ideias usa isto); a tela mostra a faixa "EXEMPLO";
// - no site, a tela avisa "Falta rodar o SQL 010".
export const tiposDeIdeia = [
  { id: 'chefe', nome: 'Chefe' },
  { id: 'mob', nome: 'Mob' },
  { id: 'npc', nome: 'NPC' },
  { id: 'item', nome: 'Item' },
  { id: 'equipamento', nome: 'Equipamento' },
  { id: 'personagem', nome: 'Personagem' },
  { id: 'bioma', nome: 'Bioma' },
  { id: 'som', nome: 'Som' },
  { id: 'mecanica', nome: 'Mecânica' },
  { id: 'outro', nome: 'Outro' },
]
export const estadosDaIdeia = [
  { id: 'ideia', nome: 'Ideia' },
  { id: 'esboco', nome: 'Esboço' },
  { id: 'producao', nome: 'Em produção' },
  { id: 'prontaParaAprovar', nome: 'Pronto para aprovar' },
  { id: 'aprovada', nome: 'Aprovada' },
  { id: 'arquivada', nome: 'Arquivada' },
]
// As bases para começar um desenho (Parte 38.3): os arquivos ficam em public/bases-do-atelie/ (cópias de
// documentacao/bases-do-atelie/); trocar uma base é só trocar o arquivo
export const basesDoAtelie = [
  { id: 'humanoide', nome: 'Humanoide (a base do Pablo)', arquivo: 'base-humanoide.atelie.json' },
  { id: 'urso', nome: 'Urso (quadrúpede)', arquivo: 'base-urso.atelie.json' },
  { id: 'javali', nome: 'Javali (quadrúpede)', arquivo: 'base-javali.atelie.json' },
  { id: 'cervo', nome: 'Cervo (quadrúpede)', arquivo: 'base-cervo.atelie.json' },
  { id: 'lobo', nome: 'Lobo (quadrúpede)', arquivo: 'base-lobo.atelie.json' },
  { id: 'slime', nome: 'Amorfo (slime)', arquivo: 'base-slime.atelie.json' },
  { id: 'branco', nome: 'Em branco (32 × 32)', arquivo: 'base-branco.atelie.json' },
]
export const limiteDoArquivo = 2 * 1024 * 1024 // sons e imagens de referência: até 2 MB
// "Mandar para criações": o tipo da criação de cada tipo de ideia (os outros não viram criação sozinhos)
export const tipoDaCriacao = { mob: 'mob', chefe: 'mob', npc: 'personagem', personagem: 'personagem', item: 'item', equipamento: 'equipamento', som: 'som' }

const faltaFuncao = (erro) => /does not exist|Could not find the function|PGRST202/i.test(`${erro?.message} ${erro?.code}`)
const motivos = { titulo: 'O título tem pelo menos 3 letras.', naoAchou: 'Não achei essa ideia.', soODono: 'Só o dono aprova, arquiva ou apaga a ideia dos outros.' }

async function rpc(funcao, parametros) {
  if (!supabase) return { ok: false, falta: true, mensagem: 'Sem o Supabase configurado.' }
  try {
    const { data, error } = await supabase.rpc(funcao, parametros)
    if (error) return { ok: false, falta: faltaFuncao(error), mensagem: faltaFuncao(error) ? 'Falta rodar o SQL 010 (supabase/010_banco_de_ideias.sql).' : error.message }
    if (data && typeof data === 'object' && !Array.isArray(data) && data.ok === false) return { ok: false, mensagem: motivos[data.motivo] ?? data.motivo }
    return { ok: true, dados: data }
  } catch (erro) {
    return { ok: false, mensagem: String(erro?.message ?? erro) }
  }
}

// ---------- O modo EXEMPLO (só no npm run dev, sem o 010): tudo neste navegador ----------
const CHAVE = 'jogo-rpg:ideias-de-exemplo'
const ler = () => {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) ?? 'null') ?? { proximo: 1, ideias: [] }
  } catch {
    return { proximo: 1, ideias: [] }
  }
}
const gravar = (banco) => {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(banco))
  } catch {
    // (sem espaço no navegador: o exemplo continua só na memória desta visita)
  }
}
const quemNoExemplo = 'Você (exemplo)'
const agora = () => new Date().toISOString()
function anotar(ideia, oQue) {
  ideia.historico.unshift({ quando: agora(), quem: quemNoExemplo, oQue })
  ideia.atualizada_em = agora()
}
const local = {
  listar({ tipo, autor, estado } = {}) {
    const lista = ler()
      .ideias.filter((i) => (!tipo || i.tipo === tipo) && (!estado || i.estado === estado) && (!autor || i.autor_apelido.toLowerCase() === autor.toLowerCase()))
      .sort((a, b) => b.atualizada_em.localeCompare(a.atualizada_em))
      .map((i) => ({ id: i.id, tipo: i.tipo, titulo: i.titulo, estado: i.estado, autor: i.autor_apelido, tituloDoAutor: null, atualizadaEm: i.atualizada_em, miniatura: i.desenhos[0]?.png ?? null, comentarios: i.comentarios.length }))
    return { ok: true, dados: lista }
  },
  abrir(id) {
    const i = ler().ideias.find((x) => x.id === id)
    if (!i) return { ok: false, mensagem: motivos.naoAchou }
    const { desenhos, arquivos, comentarios, historico, ...ideia } = i
    return { ok: true, dados: { ideia, desenhos, arquivos, comentarios, historico } }
  },
  salvar(id, dados) {
    if ((dados.titulo ?? '').trim().length < 3) return { ok: false, mensagem: motivos.titulo }
    const banco = ler()
    let ideia = banco.ideias.find((x) => x.id === id)
    if (!ideia) {
      ideia = { id: banco.proximo++, estado: 'ideia', autor_apelido: quemNoExemplo, criada_em: agora(), desenhos: [], arquivos: [], comentarios: [], historico: [], criacao: null }
      banco.ideias.push(ideia)
      anotar(ideia, 'criou a ideia')
    } else anotar(ideia, 'mudou a descrição ou os ataques')
    Object.assign(ideia, { tipo: dados.tipo, titulo: dados.titulo.trim(), descricao: dados.descricao ?? '', ataques: dados.ataques ?? [] })
    gravar(banco)
    return { ok: true, dados: { id: ideia.id } }
  },
  mudar(id, mudanca) {
    const banco = ler()
    const ideia = banco.ideias.find((x) => x.id === id)
    if (!ideia) return { ok: false, mensagem: motivos.naoAchou }
    mudanca(ideia)
    gravar(banco)
    return { ok: true }
  },
}

// O modo EXEMPLO liga sozinho no npm run dev quando o banco não tem o 010 ou não há sessão de verdade (exemploNoDev.js)
let exemplo = false
async function tentar(funcao, parametros, noExemplo) {
  if (!exemplo && (await semSessaoNoDev())) exemplo = true
  if (exemplo) return { ...noExemplo(), exemplo: true }
  const r = await rpc(funcao, parametros)
  if (r.falta && import.meta.env.DEV) {
    exemplo = true
    return { ...noExemplo(), exemplo: true }
  }
  return r.falta ? { ...r, faltaSql: true } : r
}

export const servicoIdeias = {
  emExemplo: () => exemplo,
  listar: (filtro = {}) => tentar('adm_ideias', { p_tipo: filtro.tipo || null, p_autor: filtro.autor || null, p_estado: filtro.estado || null }, () => local.listar(filtro)),
  abrir: (id) => tentar('adm_ideia', { p_id: id }, () => local.abrir(id)),
  salvar: (id, dados) =>
    tentar('adm_ideia_salvar', { p_id: id ?? null, p_dados: dados }, () => local.salvar(id, dados)).then((r) => (r.ok && !r.exemplo ? { ...r, dados: { id: r.dados.id } } : r)),
  mudarEstado: (id, estado) =>
    tentar('adm_ideia_estado', { p_id: id, p_estado: estado }, () =>
      local.mudar(id, (i) => {
        anotar(i, `mudou o estado: ${i.estado} → ${estado}`)
        i.estado = estado
      }),
    ),
  comentar: (id, texto) =>
    tentar('adm_ideia_comentar', { p_id: id, p_texto: texto }, () =>
      local.mudar(id, (i) => {
        i.comentarios.push({ id: Date.now(), texto: texto.trim(), autor: quemNoExemplo, em: agora(), titulo: null })
        anotar(i, 'comentou')
      }),
    ),
  salvarDesenho: (id, { nome, base, atelie, png }) =>
    tentar('adm_ideia_desenho', { p_id: id, p_nome: nome, p_base: base ?? null, p_atelie: atelie ?? null, p_png: png ?? null }, () =>
      local.mudar(id, (i) => {
        i.desenhos.unshift({ id: Date.now(), nome, base: base ?? null, png: png ?? null, atelie: atelie ?? null, por: quemNoExemplo, em: agora() })
        if (i.estado === 'ideia') i.estado = 'esboco'
        anotar(i, `salvou o desenho "${nome}"`)
      }),
    ),
  // Um som ou uma imagem de referência: vai para o armazenamento (pasta ideias/<id>) e fica ligado à ideia. No exemplo,
  // fica no navegador (como endereço de dados), sem o armazenamento.
  async mandarArquivo(id, arquivo, tipo) {
    if (arquivo.size > limiteDoArquivo) return { ok: false, mensagem: `O arquivo passa de 2 MB (${Math.round(arquivo.size / 1024)} KB).` }
    if (exemplo) {
      const url = await new Promise((resolver) => {
        const leitor = new FileReader()
        leitor.onload = () => resolver(leitor.result)
        leitor.readAsDataURL(arquivo)
      })
      return {
        ...local.mudar(id, (i) => {
          i.arquivos.unshift({ id: Date.now(), tipo, caminho: null, url, nome: arquivo.name, tamanho: arquivo.size, por: quemNoExemplo, em: agora() })
          anotar(i, `mandou ${tipo === 'som' ? 'o som' : 'a imagem'} "${arquivo.name}"`)
        }),
        exemplo: true,
      }
    }
    const enviado = await servicoAdm.enviarArquivo(arquivo, `ideias/${id}`)
    if (!enviado.ok) return enviado
    return rpc('adm_ideia_arquivo', { p_id: id, p_tipo: tipo, p_caminho: enviado.caminho, p_nome: arquivo.name, p_tamanho: arquivo.size })
  },
  urlDoArquivo: (a) => a.url ?? servicoAdm.urlDoArquivo(a.caminho),
  ligarCriacao: (id, criacao) =>
    tentar('adm_ideia_criacao', { p_id: id, p_criacao: criacao }, () =>
      local.mudar(id, (i) => {
        i.criacao = criacao
        anotar(i, `mandou para as criações (nº ${criacao})`)
      }),
    ),
  apagar: (id) =>
    tentar('adm_ideia_apagar', { p_id: id }, () => {
      const banco = ler()
      banco.ideias = banco.ideias.filter((x) => x.id !== id)
      gravar(banco)
      return { ok: true }
    }),
}
