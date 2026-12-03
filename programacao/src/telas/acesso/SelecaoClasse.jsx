import { useState } from 'react'
import { contratos } from '../../dados/balanceamento.js'
import Area from '../../componentes/Area.jsx'
import Botao from '../../componentes/Botao.jsx'
import Icone from '../../componentes/Icone.jsx'
import Pentagono from '../../componentes/Pentagono.jsx'
import Tela from '../../componentes/Tela.jsx'
import { retratoDaClasse } from '../../dados/arte.js'
import { classes, corDaClasseCss } from '../../dados/classes.js'
import { posicoes } from '../../dados/posicoes.js'
import { useJogo } from '../../estado/contexto.js'

const pos = posicoes.selecaoClasse
// Escala do pentágono: o maior atributo inicial, arredondado para cima de 5 em 5 (assim as classes se comparam)
const escala = Math.ceil(Math.max(...classes.flatMap((classe) => Object.values(classe.atributosIniciais))) / 5) * 5

// A classe escolhida é gratuita, permanente e vira o primeiro Líder (RF07). Clicar numa classe mostra a descrição e o
// pentágono dos atributos iniciais (TASK-071); "Escolher" confirma, porque a escolha não se desfaz.
export default function SelecaoClasse() {
  const { acoes } = useJogo()
  const [vendo, setVendo] = useState(classes[0].id)
  const classe = classes.find((c) => c.id === vendo)

  return (
    <Tela>
      <Area em={pos.instrucao}>Escolha sua classe inicial (gratuita, para sempre e o seu primeiro Líder)</Area>
      {classes.map((c) => (
        <Botao key={c.id} em={pos[c.id]} selecionado={c.id === vendo} onClick={() => setVendo(c.id)}>
          {c.nome}
        </Botao>
      ))}
      <Area em={pos.detalhe} className="detalhe-da-classe">
        <Pentagono valores={classe.atributosIniciais} maximo={escala} cor={corDaClasseCss(classe.id)} />
        <div className="texto-da-classe">
          <Icone nome={retratoDaClasse(classe.id)} tamanho="5em" className="retrato-da-classe" />
          <h2>{classe.nome}</h2>
          <p className="papel-da-classe">{classe.papel}</p>
          <p>{classe.descricao}</p>
          {/* Parte 55: quem começa com o Sacerdote ganha o protetor (contrato temporário de graça) */}
          {classe.id === 'sacerdote' && (
            <p className="nota aviso-do-protetor">
              O Sacerdote não ataca. Por ser tão valioso, a Igreja e a Guilda mandam um protetor (um Guerreiro) para as suas primeiras {contratos.protetor.partidas} aventuras.
            </p>
          )}
        </div>
      </Area>
      <Botao em={pos.escolher} onClick={() => acoes.escolherClasseInicial(classe.id)}>
        Escolher {classe.nome}
      </Botao>
    </Tela>
  )
}
