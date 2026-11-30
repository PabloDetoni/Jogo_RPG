import { useEffect, useState } from 'react'
import { supabase } from '../../conta/cliente.js'
import { basesDoAtelie, servicoIdeias } from './servicoIdeias.js'
import '../../estilo/paginaDoAtelie.css'

// O Ateliê em página própria (Parte 38.1): abre pelo botão "Abrir no Ateliê" de uma ideia, numa aba nova, em
// /?atelie=<id da ideia>. Não monta o jogo (a regra de uma aba só do jogo continua valendo): confere a sessão e o papel
// da conta (meu_papel, do 006); quem não é da equipe volta para a Tela inicial, como qualquer endereço. A segurança de
// verdade é do banco (cada função confere a equipe). No npm run dev, sem o SQL 010, vale o modo EXEMPLO (as ideias deste
// navegador) também sem conta, para testar.
// O Ateliê é um programa pronto (public/atelie/): ele não fala com o banco. O caminho é: escolher a base e baixar o
// arquivo dela → no Ateliê, "Abrir arquivo do computador…" → desenhar → "Salvar cópia no computador" (o .atelie.json) →
// aqui, "Salvar o desenho na ideia" com esse arquivo (a imagem PNG sai dele sozinha).
export default function PaginaDoAtelie({ idDaIdeia }) {
  const [situacao, setSituacao] = useState({ pronta: false })
  const [base, setBase] = useState('humanoide')
  const [nome, setNome] = useState('')
  const [mensagem, setMensagem] = useState(null)
  const [ocupado, setOcupado] = useState(false)

  useEffect(() => {
    let vivo = true
    async function conferir() {
      let papel = null
      try {
        const { data } = (await supabase?.auth.getSession()) ?? {}
        if (data?.session) papel = (await supabase.rpc('meu_papel')).data?.papel ?? null
      } catch {
        papel = null
      }
      const ideia = await servicoIdeias.abrir(idDaIdeia)
      const exemploDoDev = import.meta.env.DEV && ideia.exemplo
      if (!vivo) return
      if (!papel && !exemploDoDev) {
        window.location.replace('/')
        return
      }
      setSituacao({ pronta: true, ideia: ideia.ok ? ideia.dados.ideia : null, erro: ideia.ok ? null : ideia.mensagem, exemplo: Boolean(ideia.exemplo) })
      if (ideia.ok) setNome(`${ideia.dados.ideia.titulo} · esboço ${ideia.dados.desenhos.length + 1}`)
    }
    conferir()
    return () => {
      vivo = false
    }
  }, [idDaIdeia])

  async function salvar(arquivo) {
    setOcupado(true)
    setMensagem(null)
    try {
      const { atelie, png } = await lerDesenho(arquivo)
      const r = await servicoIdeias.salvarDesenho(idDaIdeia, { nome: nome.trim() || arquivo.name, base, atelie, png })
      setMensagem(r.ok ? { bom: true, texto: `Desenho "${nome.trim() || arquivo.name}" salvo na ideia. Pode fechar esta aba ou continuar desenhando.` } : { bom: false, texto: r.mensagem })
    } catch (erro) {
      setMensagem({ bom: false, texto: String(erro?.message ?? erro) })
    }
    setOcupado(false)
  }

  if (!situacao.pronta) return <p className="atelie-pagina-carregando">Abrindo o Ateliê...</p>
  const escolhida = basesDoAtelie.find((b) => b.id === base)
  return (
    <div className="atelie-pagina">
      <header className="atelie-barra">
        <strong>Ateliê · {situacao.ideia?.titulo ?? 'ideia não encontrada'}</strong>
        {situacao.exemplo && <span className="atelie-exemplo">EXEMPLO (dev)</span>}
        <label>
          Base{' '}
          <select value={base} onChange={(e) => setBase(e.target.value)}>
            {basesDoAtelie.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nome}
              </option>
            ))}
          </select>
        </label>
        <a className="atelie-botao" href={`/bases-do-atelie/${escolhida.arquivo}`} download={escolhida.arquivo}>
          Baixar a base
        </a>
        <span className="atelie-passos">No Ateliê: "Abrir arquivo do computador…" → a base → desenhe → "Salvar cópia no computador" → salve aqui:</span>
        <input type="text" aria-label="Nome do desenho" value={nome} maxLength={80} onChange={(e) => setNome(e.target.value)} />
        <label className={`atelie-botao atelie-salvar${ocupado || !situacao.ideia ? ' desligado' : ''}`}>
          {ocupado ? 'Salvando...' : 'Salvar o desenho na ideia'}
          <input
            type="file"
            accept=".json,application/json,image/png"
            hidden
            disabled={ocupado || !situacao.ideia}
            data-campo="desenho-da-ideia"
            onChange={(e) => {
              const arquivo = e.target.files?.[0]
              if (arquivo) salvar(arquivo)
              e.target.value = ''
            }}
          />
        </label>
        {mensagem && (
          <span className={mensagem.bom ? 'atelie-bom' : 'atelie-erro'} role="status">
            {mensagem.texto}
          </span>
        )}
        {situacao.erro && <span className="atelie-erro">{situacao.erro}</span>}
      </header>
      <iframe className="atelie-moldura" src="/atelie/index.html" title="Ateliê Pixel RPG" />
    </div>
  )
}

// O desenho salvo pelo Ateliê (.atelie.json: a 1ª camada do 1º quadro) ou um PNG: devolve o projeto e a imagem PNG
async function lerDesenho(arquivo) {
  if (arquivo.type === 'image/png' || arquivo.name.endsWith('.png')) {
    const png = await new Promise((resolver) => {
      const leitor = new FileReader()
      leitor.onload = () => resolver(leitor.result)
      leitor.readAsDataURL(arquivo)
    })
    return { atelie: null, png }
  }
  const projeto = JSON.parse(await arquivo.text())
  const doc = projeto?.document
  if (!doc?.frames?.[0] || !doc.layers?.[0]) throw new Error('Esse arquivo não parece um projeto do Ateliê (.atelie.json).')
  const { width, height } = doc
  const tela = document.createElement('canvas')
  tela.width = width
  tela.height = height
  const g = tela.getContext('2d')
  // as camadas visíveis do 1º quadro, de baixo para cima
  for (const camada of doc.layers) {
    if (camada.visible === false) continue
    const cel = doc.frames[0].cels?.[camada.id]
    if (!cel) continue
    const bytes = Uint8ClampedArray.from(atob(cel), (c) => c.charCodeAt(0))
    if (bytes.length !== width * height * 4) continue
    const camadaNaTela = document.createElement('canvas')
    camadaNaTela.width = width
    camadaNaTela.height = height
    camadaNaTela.getContext('2d').putImageData(new ImageData(bytes, width, height), 0, 0)
    g.drawImage(camadaNaTela, 0, 0)
  }
  return { atelie: projeto, png: tela.toDataURL('image/png') }
}
