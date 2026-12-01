import { useEffect, useRef, useState } from 'react'
import { basesDoAtelie, servicoIdeias } from '../administracao/servicoIdeias.js'

// O ATELIÊ EM TELA INTEIRA (Parte 43; era a página própria da Parte 38.1): a rota "/dev/atelie" (sem ideia) ou
// "/dev/atelie/<ideia>". A guarda da área da equipe (AreaDaEquipe.jsx) já conferiu no banco quem pode abrir.
// Fica montado enquanto se está nas páginas da equipe (escondido nas outras), então o desenho aberto continua aberto ao
// ir para a Administração e voltar. Mexeu no desenho e não salvou na ideia: sair das páginas da equipe pergunta antes.
// O Ateliê é um programa pronto (public/atelie/), que não fala com o banco. O caminho é:
// 1. escolher a base e baixar o arquivo dela;
// 2. no Ateliê, "Abrir arquivo do computador…" e desenhar;
// 3. "Salvar cópia no computador" (o .atelie.json);
// 4. aqui, "Salvar o desenho na ideia" com esse arquivo (a imagem PNG sai dele sozinha).
export default function AtelieDaEquipe({ visivel, idDaIdeia, exemplo, ir, aoMudarSujo }) {
  const [ideia, setIdeia] = useState({ carregada: null, titulo: null, erro: null, desenhos: 0 })
  const [base, setBase] = useState('humanoide')
  const [nome, setNome] = useState('')
  const [mensagem, setMensagem] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const moldura = useRef(null)

  // a ideia do endereço (o título e o nome do próximo esboço)
  useEffect(() => {
    if (!idDaIdeia) return undefined
    let vivo = true
    servicoIdeias.abrir(idDaIdeia).then((r) => {
      if (!vivo) return
      if (!r.ok) return setIdeia({ carregada: idDaIdeia, titulo: null, erro: r.mensagem, desenhos: 0 })
      setIdeia({ carregada: idDaIdeia, titulo: r.dados.ideia.titulo, erro: null, desenhos: r.dados.desenhos.length })
      setNome(`${r.dados.ideia.titulo} · esboço ${r.dados.desenhos.length + 1}`)
    })
    return () => {
      vivo = false
    }
  }, [idDaIdeia])
  const titulo = idDaIdeia && ideia.carregada === idDaIdeia ? ideia.titulo : null

  // mexeu no desenho (o Ateliê é do mesmo site: dá para ouvir o clique e a tecla lá dentro): marca "não salvo"
  const ligarOuvidos = () => {
    const doc = moldura.current?.contentDocument
    if (!doc) return
    const mexeu = () => aoMudarSujo(true)
    doc.addEventListener('pointerup', mexeu)
    doc.addEventListener('keydown', mexeu)
  }

  async function salvar(arquivo) {
    setOcupado(true)
    setMensagem(null)
    try {
      const { atelie, png } = await lerDesenho(arquivo)
      const r = await servicoIdeias.salvarDesenho(idDaIdeia, { nome: nome.trim() || arquivo.name, base, atelie, png })
      if (r.ok) aoMudarSujo(false)
      setMensagem(r.ok ? { bom: true, texto: `Desenho "${nome.trim() || arquivo.name}" salvo na ideia.` } : { bom: false, texto: r.mensagem })
    } catch (erro) {
      setMensagem({ bom: false, texto: String(erro?.message ?? erro) })
    }
    setOcupado(false)
  }

  const escolhida = basesDoAtelie.find((b) => b.id === base)
  return (
    <div className="atelie-pagina" hidden={!visivel} aria-hidden={!visivel}>
      <header className="atelie-barra">
        <button type="button" className="atelie-botao" onClick={() => ir(idDaIdeia ? `/dev/ideias/${idDaIdeia}` : '/dev')}>
          ← Voltar para a Administração
        </button>
        <button type="button" className="atelie-botao" onClick={() => ir('/')}>
          Voltar ao jogo
        </button>
        <strong>Ateliê{titulo ? ` · ${titulo}` : idDaIdeia ? '' : ' · sem ideia'}</strong>
        {exemplo && <span className="atelie-exemplo">EXEMPLO (dev)</span>}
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
        {idDaIdeia ? (
          <>
            <input type="text" aria-label="Nome do desenho" value={nome} maxLength={80} onChange={(e) => setNome(e.target.value)} />
            <label className={`atelie-botao atelie-salvar${ocupado ? ' desligado' : ''}`}>
              {ocupado ? 'Salvando...' : 'Salvar o desenho na ideia'}
              <input
                type="file"
                accept=".json,application/json,image/png"
                hidden
                disabled={ocupado}
                data-campo="desenho-da-ideia"
                onChange={(e) => {
                  const arquivo = e.target.files?.[0]
                  if (arquivo) salvar(arquivo)
                  e.target.value = ''
                }}
              />
            </label>
          </>
        ) : (
          <span className="atelie-passos">Para salvar o desenho numa ideia, abra a ideia na aba Ideias e clique em "Abrir no Ateliê".</span>
        )}
        {mensagem && (
          <span className={mensagem.bom ? 'atelie-bom' : 'atelie-erro'} role="status">
            {mensagem.texto}
          </span>
        )}
        {ideia.erro && <span className="atelie-erro">{ideia.erro}</span>}
      </header>
      <p className="atelie-passos atelie-passos-linha">No Ateliê: "Abrir arquivo do computador…" → a base baixada → desenhe → "Salvar cópia no computador" → "Salvar o desenho na ideia".</p>
      <iframe ref={moldura} className="atelie-moldura" src="/atelie/index.html" title="Ateliê Pixel RPG" onLoad={ligarOuvidos} />
    </div>
  )
}

// O desenho salvo pelo Ateliê (.atelie.json: as camadas visíveis do 1º quadro) ou um PNG: devolve o projeto e a imagem PNG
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
