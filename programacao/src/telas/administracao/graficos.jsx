// Os gráficos do Painel da Administração (Parte 37), desenhados à mão em SVG (sem biblioteca). As cores vêm de
// variáveis do CSS (administracao.css: --grafico-1 a --grafico-4, uma paleta testada para daltonismo, com os tons do
// claro e do escuro), e todo texto usa a cor do texto, nunca a da série. Passando o mouse (ou o dedo) num ponto ou numa
// barra, o valor aparece (o <title> do SVG). Cada gráfico tem uma frase curta dizendo o que ele mostra.
import { useId } from 'react'

const numero = (n) => (Number.isFinite(n) ? n.toLocaleString('pt-BR') : '—')

// Um gráfico com o título e a frase do que ele quer dizer
// Parte 51: a frase em destaque diz o que o gráfico mostra agora ("A maioria cai em ..."); a explicação, como ler
export function Cartao({ titulo, explicacao, frase = null, children, vazio = false, textoVazio = 'Sem dados ainda.', detalhe = null }) {
  return (
    <section className="painel-grafico">
      <h3>{titulo}</h3>
      {frase && !vazio && <p className="painel-frase">{frase}</p>}
      <p className="painel-explicacao">{explicacao}</p>
      {vazio ? <p className="painel-vazio">{textoVazio}</p> : children}
      {detalhe && !vazio && (
        <div className="painel-detalhe" role="status">
          {detalhe}
        </div>
      )}
    </section>
  )
}

// Uma ou mais linhas no tempo, com o mesmo eixo (nunca dois eixos). series: [{ nome, cor, valores: [n...] }];
// rotulos: o nome de cada ponto (o dia). Com uma série só, sem legenda (o título já diz).
// Parte 51: aoEscolher(indice) deixa clicar num dia (o detalhe aparece embaixo do gráfico)
export function GraficoDeLinhas({ rotulos, series, unidade = '', aoEscolher = null, escolhido = null }) {
  const id = useId()
  const L = 600
  const A = 180
  const margem = { esq: 40, dir: 10, cima: 10, baixo: 26 }
  const maior = Math.max(1, ...series.flatMap((s) => s.valores))
  const passo = (L - margem.esq - margem.dir) / Math.max(1, rotulos.length - 1)
  const x = (i) => margem.esq + i * passo
  const y = (v) => A - margem.baixo - (v / maior) * (A - margem.cima - margem.baixo)
  const marcas = [0, Math.round(maior / 2), maior]
  const cadaQuantos = Math.max(1, Math.ceil(rotulos.length / 8))
  // os rótulos do eixo: um a cada tantos, e o último sempre (no lugar do anterior, se ficar perto demais dele)
  const mostrar = new Set(rotulos.map((_, i) => i).filter((i) => i % cadaQuantos === 0))
  if (rotulos.length > 1) {
    const ultimoMostrado = Math.max(...mostrar)
    if (rotulos.length - 1 - ultimoMostrado < cadaQuantos * 0.6) mostrar.delete(ultimoMostrado)
    mostrar.add(rotulos.length - 1)
  }
  return (
    <div className="painel-svg">
      {series.length > 1 && <Legenda itens={series} />}
      <svg viewBox={`0 0 ${L} ${A}`} role="img" aria-labelledby={`${id}-t`}>
        <title id={`${id}-t`}>{series.map((s) => `${s.nome}: ${s.valores.map(numero).join(', ')}`).join('; ')}</title>
        {marcas.map((m) => (
          <g key={m}>
            <line x1={margem.esq} x2={L - margem.dir} y1={y(m)} y2={y(m)} className="painel-grade" />
            <text x={margem.esq - 6} y={y(m) + 4} className="painel-eixo" textAnchor="end">
              {numero(m)}
            </text>
          </g>
        ))}
        {rotulos.map((r, i) =>
          mostrar.has(i) ? (
            <text key={r} x={x(i)} y={A - 8} className="painel-eixo" textAnchor={i === 0 ? 'start' : i === rotulos.length - 1 ? 'end' : 'middle'}>
              {r}
            </text>
          ) : null,
        )}
        {series.map((s) => (
          <g key={s.nome}>
            <polyline points={s.valores.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke={s.cor} strokeWidth="2" strokeLinejoin="round" />
            {s.valores.map((v, i) => (
              <g key={i}>
                {/* a área de passar o mouse é maior que o ponto */}
                <circle cx={x(i)} cy={y(v)} r="9" fill="transparent" className={aoEscolher ? 'painel-clicavel' : undefined} onClick={aoEscolher ? () => aoEscolher(i) : undefined} data-ponto={aoEscolher ? i : undefined}>
                  <title>{`${rotulos[i]} · ${s.nome}: ${numero(v)}${unidade}${aoEscolher ? ' (clique para ver o dia)' : ''}`}</title>
                </circle>
                <circle cx={x(i)} cy={y(v)} r={escolhido === i ? 6 : rotulos.length > 40 ? 0 : 3} fill={s.cor} pointerEvents="none" />
              </g>
            ))}
          </g>
        ))}
      </svg>
    </div>
  )
}

// Barras deitadas (uma cor só), com o nome e o valor escritos ao lado. itens: [{ nome, valor }], da maior para a menor
// Parte 51: aoEscolher(item) deixa clicar numa barra (o detalhe aparece embaixo do gráfico)
export function BarrasDeitadas({ itens, cor = 'var(--grafico-1)', unidade = '', porcentoDe = null, aoEscolher = null, escolhido = null }) {
  const maior = Math.max(1, ...itens.map((i) => i.valor))
  return (
    <ul className="painel-barras">
      {itens.map((item) => (
        <li
          key={item.nome}
          title={`${item.nome}: ${numero(item.valor)}${unidade}${aoEscolher ? ' (clique para ver mais)' : ''}`}
          className={`${aoEscolher ? 'painel-clicavel' : ''}${escolhido === item.nome ? ' painel-escolhido' : ''}`}
          onClick={aoEscolher ? () => aoEscolher(item) : undefined}
          onKeyDown={aoEscolher ? (evento) => (evento.key === 'Enter' || evento.key === ' ') && aoEscolher(item) : undefined}
          role={aoEscolher ? 'button' : undefined}
          tabIndex={aoEscolher ? 0 : undefined}
          data-barra={item.nome}
        >
          <span className="painel-barra-nome">{item.nome}</span>
          <span className="painel-barra-trilho">
            <span className="painel-barra-cheia" style={{ width: `${Math.max(1.5, (100 * item.valor) / maior)}%`, background: cor }} />
          </span>
          <span className="painel-barra-valor">
            {numero(item.valor)}
            {unidade}
            {porcentoDe ? ` (${Math.round((100 * item.valor) / Math.max(1, porcentoDe))}%)` : ''}
          </span>
        </li>
      ))}
    </ul>
  )
}

// Uma barra só dividida em partes (o resultado das partidas), com a legenda e o número de cada parte
export function BarraDividida({ partes }) {
  const total = partes.reduce((s, p) => s + p.valor, 0)
  return (
    <div className="painel-dividida">
      <div className="painel-dividida-barra" role="img" aria-label={partes.map((p) => `${p.nome}: ${p.valor}`).join(', ')}>
        {partes
          .filter((p) => p.valor > 0)
          .map((p) => (
            <span key={p.nome} style={{ flexGrow: p.valor, background: p.cor }} title={`${p.nome}: ${numero(p.valor)} (${Math.round((100 * p.valor) / Math.max(1, total))}%)`} />
          ))}
      </div>
      <Legenda itens={partes.map((p) => ({ ...p, extra: `${numero(p.valor)} · ${Math.round((100 * p.valor) / Math.max(1, total))}%` }))} />
    </div>
  )
}

function Legenda({ itens }) {
  return (
    <ul className="painel-legenda">
      {itens.map((i) => (
        <li key={i.nome}>
          <span className="painel-legenda-cor" style={{ background: i.cor }} />
          {i.nome}
          {i.extra ? <span className="painel-legenda-extra"> {i.extra}</span> : null}
        </li>
      ))}
    </ul>
  )
}
